var YTT_ACCEPTANCE_HEADERS = ['Decision', 'Acceptance email', 'Acceptance sent at'];
// This is the same Mindbody item used by the YTT page and confirmed for Spring 2027.
var YTT_DEPOSIT_URL = 'https://cart.mindbodyonline.com/sites/1889/cart/add_service?mbo_item_id=1383';

// Schedule only at launch, after setting the independent acceptance email flag.
function processPendingYttAcceptances() {
  var properties = yttProperties_();
  if (properties.getProperty('YTT_ACCEPTANCE_EMAILS_ENABLED') !== 'true' ||
      properties.getProperty('YTT_TEST_MODE') !== 'false') return { disabled: true };
  return yttProcessAcceptances_(false);
}

// Manual preview uses the same worker, with consent and delivery limited to the
// existing TEST identity. This function never enables or installs anything.
function sendYttAcceptanceTest() {
  var properties = yttProperties_();
  if (properties.getProperty('YTT_TEST_MODE') !== 'true' ||
      properties.getProperty('YTT_INTAKE_ENABLED') !== 'false' ||
      properties.getProperty('YTT_EMAILS_ENABLED') !== 'false' ||
      properties.getProperty('YTT_ACCEPTANCE_EMAILS_ENABLED') === 'true') {
    throw new Error('Acceptance test requires test mode and all automatic sending off');
  }
  var result = yttProcessAcceptances_(true);
  console.log(JSON.stringify(result));
  return result;
}

function yttProcessAcceptances_(testMode) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return { busy: true };
  try {
    var sheet = yttSheet_();
    var rows = sheet.getDataRange().getValues();
    if (JSON.stringify(rows[0].slice(10, 13)) !== JSON.stringify(YTT_ACCEPTANCE_HEADERS)) {
      throw new Error('acceptance_headers_mismatch');
    }

    var candidates = [];
    var seen = Object.create(null);
    rows.slice(1).forEach(function (row, i) {
      if (!row[0]) return;
      seen[row[0]] = (seen[row[0]] || 0) + 1;
      if (row[10] !== 'Accepted' || row[11] || row[12]) return;
      var payload;
      try { payload = JSON.parse(row[5]); } catch (_error) { return; }
      var app = payload && payload.application;
      var launchTest = !testMode && yttIsLaunchTest_(payload);
      if (!app || app.applicationConsent !== true || payload.submissionId !== row[0] ||
          !payload.training || payload.training.id !== 'ytt-200-spring-2027' ||
          typeof app.email !== 'string' || !/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(app.email) ||
          (Boolean(yttIsTestApplication_(app)) !== testMode && !launchTest)) return;
      candidates.push({ row: i + 2, id: row[0], application: app, launchTest: launchTest });
    });

    candidates = candidates.filter(function (candidate) { return seen[candidate.id] === 1; });
    if (testMode && candidates.length !== 1) {
      throw new Error('Select Accepted on exactly one unsent Taylor test application');
    }
    var result = { sent: 0, needsReview: 0 };
    if (!candidates.length) return result;
    var from = yttVerifiedSender_();
    for (var i = 0; i < Math.min(20, candidates.length); i++) {
      var candidate = candidates[i];
      if (MailApp.getRemainingDailyQuota() < (candidate.launchTest ? 4 : 1)) break;
      // A staff change or sort between the initial read and send can invalidate
      // the row. Check its identity and current decision before sending.
      var current = sheet.getRange(candidate.row, 1, 1, 13).getValues()[0];
      if (current[0] !== candidate.id || current[10] !== 'Accepted' || current[11] || current[12]) continue;
      var status = yttSendAcceptance_(sheet, candidate, from, testMode);
      result[status]++;
    }
    return result;
  } finally {
    lock.releaseLock();
  }
}

function yttSendAcceptance_(sheet, candidate, from, testMode) {
  var message = yttAcceptanceMessage_(candidate.application, testMode || candidate.launchTest);
  if (candidate.launchTest) yttLaunchTestCopies_(message, candidate.application.email);
  var mime = yttRawEmail_(message, from);
  var delivery = sheet.getRange(candidate.row, 12);
  delivery.setValue('Sending');
  SpreadsheetApp.flush();
  try {
    var receipt = Gmail.Users.Messages.send({ raw: mime }, 'me');
    if (!receipt || !receipt.id) throw new Error('email_receipt_missing');
    sheet.getRange(candidate.row, 12, 1, 2).setValues([['Sent', new Date().toISOString()]]);
    SpreadsheetApp.flush();
    return 'sent';
  } catch (_error) {
    // A send may have reached Gmail before a failure. Review it manually so a
    // subsequent pass never sends a duplicate.
    delivery.setValue('Needs review');
    SpreadsheetApp.flush();
    return 'needsReview';
  }
}

function yttAcceptanceMessage_(app, testMode) {
  var firstName = (app.preferredName || app.fullName || '').trim().split(/\s+/)[0];
  var greeting = firstName ? 'Hi ' + firstName + ',' : 'Hi there,';
  var welcome = 'I’m happy to let you know you’ve been accepted to Shanti’s Spring 2027 200-Hour Yoga Teacher Training! I’m looking forward to getting to know you and beginning this journey together.';
  var questions = 'If you have any questions along the way, just reply to this email. I’m happy to help.';
  var notice = 'CONTROLLED WORKFLOW TEST — no payment is requested.';
  return {
    name: 'Uriel',
    to: app.email,
    replyTo: testMode ? 'taylor@shantihotyoga.ca' : 'ujmacgillivary@gmail.com',
    subject: (testMode ? '[TEST] ' : '') + 'You’re accepted to Shanti’s 200-Hour Yoga Teacher Training',
    body: (testMode ? notice + '\n\n' : '') + greeting + '\n\n' + welcome +
      '\n\nTo reserve your spot, please pay your $1,000 deposit:\n' + YTT_DEPOSIT_URL +
      '\n\n' + questions + '\n\nWarmly,\nUriel',
    htmlBody: '<div style="font-family:Arial,Helvetica,sans-serif;line-height:1.7;color:#292524;max-width:600px">' +
      (testMode ? '<p><strong>' + notice + '</strong></p>' : '') +
      '<p>' + yttEscapeHtml_(greeting) + '</p><p>' + welcome + '</p>' +
      '<p>To reserve your spot, please pay your $1,000 deposit.</p>' +
      '<p><a href="' + yttEscapeHtml_(YTT_DEPOSIT_URL) + '" style="display:inline-block;padding:12px 24px;background:#617638;color:white;text-decoration:none;border-radius:6px">Pay your deposit</a></p>' +
      '<p>' + questions + '</p><p>Warmly,<br>Uriel</p></div>'
  };
}
