var YTT_TUITION_HEADERS = ['Tuition balance', 'Balance checkout', 'Balance checked on', 'Tuition reminder', 'Reminder sent at'];
var YTT_TUITION_SEND_DATE = '2027-02-24';
var YTT_TUITION_CHECKOUTS = {
  'Early bird — $2,200': 'https://cart.mindbodyonline.com/sites/1889/cart/add_service?mbo_item_id=1384',
  'Regular — $2,600': 'https://cart.mindbodyonline.com/sites/1889/cart/add_service?mbo_item_id=1633'
};

// Schedule only at launch. With either flag missing, this worker is disabled.
function processPendingYttTuitionReminders() {
  return yttProcessTuitionReminders_(new Date());
}

function yttProcessTuitionReminders_(now) {
  var properties = yttProperties_();
  if (properties.getProperty('YTT_TUITION_REMINDERS_ENABLED') !== 'true' ||
      properties.getProperty('YTT_TEST_MODE') !== 'false') return { disabled: true };
  var today = Utilities.formatDate(now, 'America/Halifax', 'yyyy-MM-dd');
  var date = properties.getProperty('YTT_TUITION_REMINDER_DATE');
  if (date === null) date = YTT_TUITION_SEND_DATE;
  // A missed run never sends on a later date unless the operator reschedules it.
  if (today !== date) return { outsideSendDate: true };

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return { busy: true };
  try {
    var sheet = yttSheet_();
    var rows = sheet.getDataRange().getValues();
    var headers = YTT_HEADERS.concat(YTT_ACCEPTANCE_HEADERS, YTT_TUITION_HEADERS);
    if (JSON.stringify(rows[0].slice(0, headers.length)) !== JSON.stringify(headers)) {
      throw new Error('tuition_reminder_headers_mismatch');
    }

    var seen = Object.create(null);
    var acceptedByEmail = Object.create(null);
    rows.slice(1).forEach(function (row) {
      if (row[0]) seen[row[0]] = (seen[row[0]] || 0) + 1;
      if (row[0] && row[10] === 'Accepted' && row[3]) {
        var email = String(row[3]).toLowerCase();
        acceptedByEmail[email] = (acceptedByEmail[email] || 0) + 1;
      }
    });

    var result = { sent: 0, needsReview: 0 };
    var from;
    for (var i = 1; i < rows.length && result.sent + result.needsReview < 20; i++) {
      var row = rows[i];
      var initialApp = yttTuitionReminderRecipient_(row, today);
      if (seen[row[0]] !== 1 || !initialApp || acceptedByEmail[initialApp.email.toLowerCase()] !== 1) continue;
      if (MailApp.getRemainingDailyQuota() < 1) break;

      // Staff can update the balance while the batch is running.
      var range = sheet.getRange(i + 1, 1, 1, headers.length);
      var current = range.getValues()[0];
      if (current[0] !== row[0]) continue;
      var app = yttTuitionReminderRecipient_(current, today);
      if (!app || app.email !== initialApp.email) continue;

      from = from || yttVerifiedSender_();
      var checkout = current[14];
      var mime = yttRawEmail_(yttTuitionReminderMessage_(app, YTT_TUITION_CHECKOUTS[checkout]), from);
      var delivery = sheet.getRange(i + 1, 17, 1, 2);
      delivery.setValues([['Sending', '']]);
      SpreadsheetApp.flush();

      // Recheck the balance after reserving this send. Ambiguous outcomes stay
      // held for staff review, including an intervening row move or balance edit.
      var reserved = range.getValues()[0];
      if (reserved[0] !== current[0] || reserved[16] !== 'Sending' || reserved[17]) {
        throw new Error('tuition_reminder_row_moved');
      }
      reserved[16] = '';
      if (!yttTuitionReminderRecipient_(reserved, today) ||
          reserved[5] !== current[5] || reserved[14] !== checkout) {
        delivery.setValues([['', '']]);
        continue;
      }

      var status;
      try {
        var receipt = Gmail.Users.Messages.send({ raw: mime }, 'me');
        if (!receipt || !receipt.id) throw new Error('email_receipt_missing');
        status = ['Sent', new Date().toISOString()];
      } catch (_error) {
        status = ['Needs review', ''];
      }
      var finalRow = range.getValues()[0];
      if (finalRow[0] !== current[0] || finalRow[16] !== 'Sending') {
        throw new Error('tuition_reminder_row_moved');
      }
      delivery.setValues([status]);
      SpreadsheetApp.flush();
      result[status[0] === 'Sent' ? 'sent' : 'needsReview']++;
    }
    return result;
  } finally {
    lock.releaseLock();
  }
}

function yttTuitionReminderRecipient_(row, today) {
  if (row[10] !== 'Accepted' || row[11] !== 'Sent' ||
      row[13] !== 'Balance due' || row[15] !== today ||
      !Object.prototype.hasOwnProperty.call(YTT_TUITION_CHECKOUTS, row[14]) ||
      row[16] || row[17]) return null;

  var payload;
  try { payload = JSON.parse(row[5]); } catch (_error) { return null; }
  var app = payload && payload.application;
  if (!app || app.applicationConsent !== true || payload.submissionId !== row[0] ||
      !payload.training || payload.training.id !== 'ytt-200-spring-2027' ||
      typeof app.email !== 'string' || app.email !== row[3] ||
      !/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(app.email) ||
      yttIsTestApplication_(app)) return null;
  return app;
}

function yttTuitionReminderMessage_(app, url) {
  var firstName = (app.preferredName || app.fullName || '').trim().split(/\s+/)[0];
  var greeting = firstName ? 'Hi ' + firstName + ',' : 'Hi there,';
  var intro = 'I’m looking forward to welcoming you to Shanti’s 200-Hour Yoga Teacher Training on April 2!';
  var balance = 'I’m reaching out with a quick reminder that your tuition balance is due March 3, 2027. You can pay the remainder using the link below.';
  var questions = 'If you’ve just made a payment or have any questions, please reply to this email and I’ll be happy to help.';
  return {
    name: 'Uriel',
    to: app.email,
    replyTo: 'ujmacgillivary@gmail.com',
    subject: 'A reminder about your Shanti YTT tuition balance',
    body: greeting + '\n\n' + intro + '\n\n' + balance +
      '\n\nPay remaining tuition: ' + url + '\n\n' + questions + '\n\nWarmly,\nUriel',
    htmlBody: '<div style="font-family:Arial,Helvetica,sans-serif;line-height:1.7;color:#292524;max-width:600px">' +
      '<p>' + yttEscapeHtml_(greeting) + '</p><p>' + intro + '</p><p>' + balance + '</p>' +
      '<p><a href="' + yttEscapeHtml_(url) + '" style="display:inline-block;padding:12px 24px;background:#617638;color:white;text-decoration:none;border-radius:6px">Pay remaining tuition</a></p>' +
      '<p>' + questions + '</p><p>Warmly,<br>Uriel</p></div>'
  };
}
// End of tuition reminder draft.
