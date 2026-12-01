/**
 * DRAFT. No triggers are installed by this source.
 * Intake and email processing require separate explicit flags, both off by default.
 * Run only in the intended Shanti Google account after review/authorization.
 */
var YTT_HEADERS = ['submission_id', 'received_at', 'full_name', 'email', 'application_summary', 'payload_json', 'staff_email', 'applicant_email', 'last_error', 'updated_at'];

function yttResult_(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}

function yttProperties_() {
  return PropertiesService.getScriptProperties();
}

// Controlled tests are limited to Taylor's own inboxes. Test mode never processes
// production rows, even if those rows are already queued in the same ledger.
function yttIsTestApplication_(app) {
  return app && app.email === 'macgillivary.taylor@gmail.com' &&
    typeof app.fullName === 'string' && /^TEST(?:[ :—-]|$)/.test(app.fullName);
}

function yttIsLaunchTest_(payload) {
  return payload && yttIsTestApplication_(payload.application) &&
    yttProperties_().getProperty('YTT_LAUNCH_TEST_ID') === payload.submissionId;
}

function yttLaunchTestCopies_(message, applicantEmail) {
  message.to = (applicantEmail ? applicantEmail + ',' : '') + 'ujmacgillivary@gmail.com,stephanie@shantihotyoga.ca';
  message.cc = 'taylor@shantihotyoga.ca';
  return message;
}

function checkWorkflowReadiness() {
  var properties = yttProperties_();
  var sheet = yttSheet_();
  var result = {
    ledgerReady: true,
    applicationCount: Math.max(0, sheet.getLastRow() - 1),
    remainingEmailRecipients: MailApp.getRemainingDailyQuota(),
    intakeEnabled: properties.getProperty('YTT_INTAKE_ENABLED') === 'true',
    emailsEnabled: properties.getProperty('YTT_EMAILS_ENABLED') === 'true',
    testMode: properties.getProperty('YTT_TEST_MODE') === 'true',
    signingConfigured: (properties.getProperty('YTT_SIGNING_SECRET') || '').length >= 32,
    delivery: yttDeliverySummary_(sheet.getDataRange().getValues())
  };
  console.log(JSON.stringify(result));
  return result;
}

// Read-only operations check. Logs counts only, never application answers.
function yttDeliverySummary_(rows) {
  var summary = { staff: {}, applicant: {}, oldestPendingAt: null, needsReview: false };
  for (var i = 1; i < rows.length; i++) {
    ['staff', 'applicant'].forEach(function (kind, index) {
      var status = String(rows[i][6 + index] || 'unknown');
      summary[kind][status] = (summary[kind][status] || 0) + 1;
      if (status === 'review' || status === 'sending') summary.needsReview = true;
      if (status === 'pending' && (!summary.oldestPendingAt || String(rows[i][1]) < summary.oldestPendingAt)) summary.oldestPendingAt = String(rows[i][1]);
    });
  }
  return summary;
}

// Uses the Gmail API's send/settings scopes, not full mailbox read/delete access.
// The alias must belong to the EXECUTING account's verified Send mail as list.
// This never adds an alias or silently falls back to the primary address.
function checkSenderReadiness() {
  var result = { from: 'info@shantihotyoga.ca', verified: yttVerifiedSender_() === 'info@shantihotyoga.ca' };
  console.log(JSON.stringify(result));
  return result;
}

function yttVerifiedSender_() {
  var from = 'info@shantihotyoga.ca';
  if (typeof Gmail === 'undefined') throw new Error('gmail_alias_service_not_configured');
  var aliases = Gmail.Users.Settings.SendAs.list('me').sendAs || [];
  if (!aliases.some(function (alias) { return alias.sendAsEmail === from && alias.verificationStatus === 'accepted'; })) {
    throw new Error('info_sender_not_verified_for_executing_account');
  }
  return from;
}

function yttBase64_(text) {
  return Utilities.base64Encode(String(text), Utilities.Charset.UTF_8);
}

function yttHeader_(text) {
  if (/[\r\n]/.test(String(text))) throw new Error('invalid_email_header');
  return String(text);
}

function yttRawEmail_(message, from) {
  var headers = [
    'From: =?UTF-8?B?' + yttBase64_(yttHeader_(message.name)) + '?= <' + yttHeader_(from) + '>',
    'To: ' + yttHeader_(message.to),
    'Reply-To: ' + yttHeader_(message.replyTo),
    'Subject: =?UTF-8?B?' + yttBase64_(yttHeader_(message.subject)) + '?=',
    'MIME-Version: 1.0'
  ];
  if (message.cc) headers.push('Cc: ' + yttHeader_(message.cc));
  function part(type, content) {
    return 'Content-Type: ' + type + '; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n' + (yttBase64_(content).match(/.{1,76}/g) || ['']).join('\r\n');
  }
  var mime;
  if (message.htmlBody) {
    var boundary = 'ytt_' + Utilities.getUuid();
    headers.push('Content-Type: multipart/alternative; boundary="' + boundary + '"');
    mime = headers.join('\r\n') + '\r\n\r\n--' + boundary + '\r\n' + part('text/plain', message.body) + '\r\n--' + boundary + '\r\n' + part('text/html', message.htmlBody) + '\r\n--' + boundary + '--\r\n';
  } else {
    mime = headers.join('\r\n') + '\r\n' + part('text/plain', message.body);
  }
  return Utilities.base64EncodeWebSafe(mime, Utilities.Charset.UTF_8);
}

function yttHex_(bytes) {
  return bytes.map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
}

function yttEqual_(left, right) {
  if (typeof left !== 'string' || typeof right !== 'string' || left.length !== right.length) return false;
  var mismatch = 0;
  for (var i = 0; i < left.length; i++) mismatch |= left.charCodeAt(i) ^ right.charCodeAt(i);
  return mismatch === 0;
}

function yttSheet_() {
  var id = yttProperties_().getProperty('YTT_SPREADSHEET_ID');
  if (!id) throw new Error('ledger_not_configured');
  var sheet = SpreadsheetApp.openById(id).getSheetByName('Applications');
  if (!sheet || JSON.stringify(sheet.getRange(1, 1, 1, YTT_HEADERS.length).getValues()[0]) !== JSON.stringify(YTT_HEADERS)) throw new Error('ledger_headers_mismatch');
  return sheet;
}

// Optional draft-only initializer: makes a header row in an already-created,
// private spreadsheet. It never deploys, shares, enables flags or sends mail.
function initializeDraftLedger() {
  var id = yttProperties_().getProperty('YTT_SPREADSHEET_ID');
  if (!id) throw new Error('Set YTT_SPREADSHEET_ID first.');
  var book = SpreadsheetApp.openById(id);
  var sheet = book.getSheetByName('Applications') || book.insertSheet('Applications');
  if (sheet.getLastRow() > 0) throw new Error('Ledger already has content; review rather than overwrite.');
  sheet.appendRow(YTT_HEADERS);
  sheet.setFrozenRows(1);
  SpreadsheetApp.flush();
}

function yttCell_(text) {
  // Untrusted values must not turn into formulas when written to a Sheet.
  return /^[=+\-@\t\r]/.test(String(text)) ? "'" + text : String(text);
}

function yttSummary_(payload) {
  var a = payload.application;
  var result = 'Applicant: ' + a.fullName + '\nPreferred name: ' + (a.preferredName || '') + '\nEmail: ' + a.email + '\nPhone: ' + a.phone;
  var headings = { attendance: 'Schedule', immersion: 'Immersion interests', support: 'Support', focus: 'Primary focus', outcomes: 'Core outcomes', callTopics: 'Optional training questions' };
  Object.keys(headings).forEach(function (key) {
    result += '\n\n' + headings[key] + ':\n' + (payload.readableAnswers[key] || 'None provided');
    if (a[key + 'Other']) result += '\nOther: ' + a[key + 'Other'];
  });
  return result + '\n\nYoga background:\n' + a.background + '\n\nOptional support notes:\n' + (a.supportNotes || '') + '\n\nMarketing opt-in: ' + (a.marketingConsent ? 'Yes' : 'No');
}

function doPost(e) {
  var properties = yttProperties_();
  if (properties.getProperty('YTT_INTAKE_ENABLED') !== 'true') return yttResult_({ success: false, code: 'disabled' });
  var lock;
  try {
    var raw = e && e.postData && e.postData.contents;
    if (!raw || raw.length > 40000) return yttResult_({ success: false, code: 'invalid_request' });
    var envelope = JSON.parse(raw);
    var secret = properties.getProperty('YTT_SIGNING_SECRET');
    if (!secret || secret.length < 32 || typeof envelope.message !== 'string' || !/^[0-9a-f]{64}$/.test(envelope.signature)) return yttResult_({ success: false, code: 'unauthorized' });
    var signature = yttHex_(Utilities.computeHmacSha256Signature(envelope.message, secret, Utilities.Charset.UTF_8));
    if (!yttEqual_(signature, envelope.signature)) return yttResult_({ success: false, code: 'unauthorized' });
    var payload = JSON.parse(envelope.message);
    var age = Date.now() - Date.parse(payload.submittedAt);
    var app = payload.application;
    if (!Number.isFinite(age) || Math.abs(age) > 300000 || payload.schemaVersion !== 1 || payload.event !== 'ytt.application.submitted' ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(payload.submissionId || '') ||
        !payload.training || payload.training.id !== 'ytt-200-spring-2027' || !app || app.applicationConsent !== true ||
        typeof app.email !== 'string' || !/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(app.email) || !payload.readableAnswers) {
      return yttResult_({ success: false, code: 'invalid_application' });
    }
    if (properties.getProperty('YTT_TEST_MODE') === 'true' && !yttIsTestApplication_(app)) {
      return yttResult_({ success: false, code: 'test_only' });
    }
    // The signing website does the full questionnaire validation. This endpoint
    // accepts only that signed source, not arbitrary browser submissions.
    lock = LockService.getScriptLock();
    if (!lock.tryLock(1000)) return yttResult_({ success: false, code: 'busy' });
    var sheet = yttSheet_();
    var rows = sheet.getDataRange().getValues();
    var today = new Date().toISOString().slice(0, 10);
    var todayCount = 0;
    for (var i = 1; i < rows.length; i++) {
      if (rows[i][0] === payload.submissionId) {
        var previous = JSON.parse(rows[i][5]);
        if (JSON.stringify(previous.application) !== JSON.stringify(app)) return yttResult_({ success: false, code: 'id_conflict' });
        return yttResult_({ success: true, submissionId: payload.submissionId, stored: true, duplicate: true });
      }
      if (String(rows[i][1]).slice(0, 10) === today) todayCount++;
    }
    // Bounds workload and protects consumer-account mail quota. Configure only
    // after checking the actual owner's quota and expected intake volume.
    var maxDaily = Number(properties.getProperty('YTT_MAX_APPLICATIONS_PER_DAY') || '25');
    if (!Number.isInteger(maxDaily) || maxDaily < 1 || todayCount >= maxDaily) return yttResult_({ success: false, code: 'daily_capacity' });
    var now = new Date().toISOString();
    sheet.appendRow([payload.submissionId, now, yttCell_(app.fullName), yttCell_(app.email), yttSummary_(payload), envelope.message, 'pending', 'pending', '', now]);
    SpreadsheetApp.flush();
    // No email is sent by intake. This is the durable handoff boundary.
    return yttResult_({ success: true, submissionId: payload.submissionId, stored: true });
  } catch (_error) {
    return yttResult_({ success: false, code: 'storage_unavailable' });
  } finally {
    if (lock && lock.hasLock()) lock.releaseLock();
  }
}

function yttEscapeHtml_(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function yttSend_(sheet, rowNumber, statusColumn, message, recipientCount, from) {
  if (MailApp.getRemainingDailyQuota() < recipientCount) return false;
  var raw = yttRawEmail_(message, from);
  // Persist the ambiguous state BEFORE talking to the mail provider. A crash or
  // unknown result must be reviewed, rather than automatically sending twice.
  sheet.getRange(rowNumber, statusColumn).setValue('sending');
  SpreadsheetApp.flush();
  try {
    var receipt = Gmail.Users.Messages.send({ raw: raw }, 'me');
    if (!receipt || !receipt.id) throw new Error('email_receipt_missing');
    sheet.getRange(rowNumber, statusColumn).setValue('sent');
    sheet.getRange(rowNumber, 10).setValue(new Date().toISOString());
    SpreadsheetApp.flush();
    return true;
  } catch (_error) {
    sheet.getRange(rowNumber, statusColumn).setValue('review');
    sheet.getRange(rowNumber, 9).setValue('email_result_unknown');
    SpreadsheetApp.flush();
    return false;
  }
}

// Install no trigger until launch is approved. A future time-driven trigger can
// call this function. Merely saving this project does not run it.
function processPendingApplications() {
  var properties = yttProperties_();
  if (properties.getProperty('YTT_EMAILS_ENABLED') !== 'true') return { disabled: true };
  var testMode = properties.getProperty('YTT_TEST_MODE') === 'true';
  var bookingUrl = properties.getProperty('YTT_CALENDLY_URL') || '';
  if (!/^https:\/\/calendly\.com\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+\/?$/.test(bookingUrl)) throw new Error('Set the verified booking URL first.');
  // Check once, before reading queued rows or marking any message as sending.
  var from = yttVerifiedSender_();
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return { busy: true };
  try {
    var sheet = yttSheet_();
    var rows = sheet.getDataRange().getValues();
    var processed = 0;
    var started = Date.now();
    for (var i = 1; i < rows.length && processed < 20 && Date.now() - started < 240000; i++) {
      if (rows[i][6] !== 'pending' && rows[i][7] !== 'pending') continue;
      var payload = JSON.parse(rows[i][5]);
      if (testMode && !yttIsTestApplication_(payload.application)) continue;
      var launchTest = !testMode && yttIsLaunchTest_(payload);
      // Never send an old controlled test to production staff after launch.
      if (!testMode && yttIsTestApplication_(payload.application) && !launchTest) continue;
      var subjectPrefix = testMode || launchTest ? '[TEST] ' : '';
      var testNotice = testMode || launchTest ? 'CONTROLLED WORKFLOW TEST — sample data only. No application is being requested.\n\n' : '';
      var name = payload.application.preferredName || payload.application.fullName;
      if (rows[i][6] === 'pending') {
        var recordUrl = sheet.getParent().getUrl() + '#gid=' + sheet.getSheetId() + '&range=A' + (i + 1) + ':J' + (i + 1);
        var staffMail = {
          to: testMode ? 'taylor@shantihotyoga.ca' : 'ujmacgillivary@gmail.com,stephanie@shantihotyoga.ca',
          replyTo: payload.application.email,
          name: 'Shanti Yoga Studios',
          subject: subjectPrefix + 'New Spring 2027 YTT application',
          body: testNotice + 'A new 200-hour YTT application is ready to review.\n\nReference: ' + payload.submissionId + '\nApplication record: ' + recordUrl + '\n\nThis application is not a confirmed place or payment. Support details are available only in the restricted record.'
        };
        if (launchTest) yttLaunchTestCopies_(staffMail);
        yttSend_(sheet, i + 1, 7, staffMail, launchTest ? 3 : testMode ? 1 : 2, from);
      }
      if (rows[i][7] === 'pending') {
        var applicationMail = {
          to: payload.application.email,
          replyTo: testMode ? 'taylor@shantihotyoga.ca' : 'ujmacgillivary@gmail.com',
          name: 'Uriel',
          subject: subjectPrefix + 'I’ve received your Shanti 200-hour training application',
          body: testNotice + 'Hi ' + name + ',\n\nThanks, I’ve received your application for Shanti’s Spring 2027 200-Hour Yoga Teacher Training.\n\nIf you’d like to talk through the program or ask any questions, you’re welcome to book a one-on-one, 30-minute call with me:\n' + bookingUrl + '\n\nYou can also email me directly at ujmacgillivary@gmail.com\n\nConnecting with me is entirely optional. Applying does not reserve a place or require payment.\n\nWarmly,\nUriel',
          htmlBody: '<div style="font-family:Arial,Helvetica,sans-serif;line-height:1.7;color:#292524;max-width:600px">' +
            (testNotice ? '<p><strong>' + yttEscapeHtml_(testNotice) + '</strong></p>' : '') +
            '<p>Hi ' + yttEscapeHtml_(name) + ',</p><p>Thanks, I’ve received your application for Shanti’s Spring 2027 200-Hour Yoga Teacher Training.</p>' +
            '<p>If you’d like to talk through the program or ask any questions, you’re welcome to book a one-on-one, 30-minute call with me.</p>' +
            '<p><a href="' + yttEscapeHtml_(bookingUrl) + '" style="display:inline-block;padding:12px 24px;background:#617638;color:white;text-decoration:none;border-radius:6px">Book an optional call with Uriel</a></p>' +
            '<p>You can also email me directly:</p>' +
            '<p><a href="mailto:ujmacgillivary@gmail.com" style="display:inline-block;padding:12px 24px;background:#617638;color:white;text-decoration:none;border-radius:6px">Email Uriel</a></p>' +
            '<p>Connecting with me is entirely optional. Applying does not reserve a place or require payment.</p><p>Warmly,<br>Uriel</p></div>'
        };
        if (launchTest) yttLaunchTestCopies_(applicationMail, payload.application.email);
        yttSend_(sheet, i + 1, 8, applicationMail, launchTest ? 4 : 1, from);
      }
      processed++;
    }
    return { processed: processed };
  } finally {
    lock.releaseLock();
  }
}
