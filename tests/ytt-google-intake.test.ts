import test from "node:test";
import assert from "node:assert/strict";
import { createHmac, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../integrations/ytt-google/Code.gs", import.meta.url), "utf8");
const acceptanceSource = readFileSync(new URL("../integrations/ytt-google/Acceptance.gs", import.meta.url), "utf8");
const tuitionReminderSource = readFileSync(new URL("../integrations/ytt-google/TuitionReminder.gs", import.meta.url), "utf8");
const secret = "test-only-signing-secret-not-a-real-secret";
const payload = () => ({
  schemaVersion: 1, event: "ytt.application.submitted", submissionId: "0fba9216-5d57-4e25-baa7-a716e0d41ade",
  submittedAt: new Date().toISOString(), training: { id: "ytt-200-spring-2027" },
  application: { fullName: "=SAMPLE()", preferredName: "Sample", email: "sample@example.com", phone: "902-555-0100", applicationConsent: true, marketingConsent: false, background: "Sample weekly practice", supportNotes: "Private sample note" },
  readableAnswers: { attendance: "Available", immersion: "Community", support: "Discuss privately", focus: "Undecided", outcomes: "Philosophy", callTopics: "Curriculum" },
});
function signed(data = payload()) {
  const message = JSON.stringify(data);
  return { postData: { contents: JSON.stringify({ message, signature: createHmac("sha256", secret).update(message).digest("hex") }) } };
}

// Inspect the MIME delivered to the provider, including Unicode headers/bodies.
function decodeMail(raw: string) {
  const mime = Buffer.from(raw, "base64url").toString("utf8");
  const header = (name: string) => mime.match(new RegExp(`^${name}: (.*)$`, "mi"))?.[1].trim() || "";
  const decodeHeader = (value: string) => value.replace(/=\?UTF-8\?B\?([^?]+)\?=/gi, (_, encoded) => Buffer.from(encoded, "base64").toString("utf8"));
  const body = (type: string) => {
    const start = mime.indexOf(`Content-Type: ${type};`);
    if (start < 0) return "";
    const encoded = mime.slice(mime.indexOf("\r\n\r\n", start) + 4).split(/\r\n--/)[0].trim();
    return Buffer.from(encoded, "base64").toString("utf8");
  };
  return { from: decodeHeader(header("From")), to: header("To"), cc: header("Cc"), replyTo: header("Reply-To"), subject: decodeHeader(header("Subject")), name: decodeHeader(header("From")).split(" <")[0], body: body("text/plain"), htmlBody: body("text/html") };
}
function setup(overrides: Record<string, string> = {}) {
  const properties: Record<string, string> = { YTT_SIGNING_SECRET: secret, YTT_SPREADSHEET_ID: "synthetic", YTT_CALENDLY_URL: "https://calendly.com/example/program-consultation", ...overrides };
  const messages: Record<string, string>[] = [];
  const state = { locked: false, lockAvailable: true, failFlush: false, failSend: false, quota: 100, failAfterSend: false, spreadsheetReads: 0, aliasVerified: true, aliasChecks: 0, onFlush: () => {} };
  const rows: unknown[][] = [];
  const sheet = {
    getDataRange: () => ({ getValues: () => structuredClone(rows) }),
    getRange: (row: number, column: number, count = 1, width = 1) => ({
      getValues: () => rows.slice(row - 1, row - 1 + count).map(values => values.slice(column - 1, column - 1 + width)),
      setValue: (value: unknown) => { rows[row - 1][column - 1] = value; },
      setValues: (values: unknown[][]) => {
        values.forEach((cells, rowOffset) => cells.forEach((value, colOffset) => {
          rows[row - 1 + rowOffset][column - 1 + colOffset] = value;
        }));
      },
    }),
    appendRow: (row: unknown[]) => rows.push([...row]),
    getLastRow: () => rows.length,
    setFrozenRows: () => {},
    getParent: () => ({ getUrl: () => "https://docs.google.com/spreadsheets/d/synthetic/edit" }),
    getSheetId: () => 1,
  };
  const context = vm.createContext({
    Date, JSON, Number, console: { log: () => {} },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (key: string) => properties[key] || null }) },
    ContentService: { MimeType: { JSON: "application/json" }, createTextOutput: (text: string) => ({ text, setMimeType() { return this; } }) },
    Utilities: {
      getUuid: randomUUID,
      base64Encode: (text: string) => Buffer.from(text, "utf8").toString("base64"),
      base64EncodeWebSafe: (text: string) => Buffer.from(text, "utf8").toString("base64url"),
      Charset: { UTF_8: "utf8" },
      computeHmacSha256Signature: (message: string, key: string) => [...createHmac("sha256", key).update(message).digest()],
      formatDate: (date: Date, timeZone: string, pattern: string) => {
        assert.equal(pattern, "yyyy-MM-dd");
        const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
        const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
        return [values.year, values.month, values.day].join("-");
      },
    },
    LockService: { getScriptLock: () => ({ tryLock: () => { if (state.lockAvailable) state.locked = true; return state.lockAvailable; }, hasLock: () => state.locked, releaseLock: () => { state.locked = false; } }) },
    SpreadsheetApp: {
      openById: () => { state.spreadsheetReads++; return { getSheetByName: () => sheet }; },
      flush: () => {
        if (state.failFlush || state.failAfterSend && messages.length > 0) throw new Error("simulated flush failure");
        state.onFlush();
      },
    },
    Gmail: {
      Users: {
        Settings: { SendAs: { list: () => { state.aliasChecks++; return { sendAs: [{ sendAsEmail: "info@shantihotyoga.ca", verificationStatus: state.aliasVerified ? "accepted" : "pending" }] }; } } },
        Messages: { send: ({ raw }: { raw: string }, user: string) => {
          assert.equal(user, "me");
          if (state.failSend) throw new Error("ambiguous send failure");
          const message = decodeMail(raw);
          messages.push(message); state.quota -= message.to.split(",").length;
          return { id: "provider-message-id" };
        } },
      },
    },
    MailApp: {
      getRemainingDailyQuota: () => state.quota,
      sendEmail: () => { throw new Error("must not silently send from the primary account"); },
    },
  });
  vm.runInContext(source, context);
  vm.runInContext(acceptanceSource, context);
  vm.runInContext(tuitionReminderSource, context);
  rows.push([...context.YTT_HEADERS]);
  return { context, properties, messages, rows, state, post: (request = signed()) => JSON.parse(context.doPost(request).text) };
}
test("Google draft is fully inactive by default", () => {
  const env = setup();
  assert.equal(env.post().code, "disabled");
  assert.equal(env.context.processPendingApplications().disabled, true);
  assert.equal(env.context.processPendingYttTuitionReminders().disabled, true);
  assert.equal(env.state.spreadsheetReads, 0);
  assert.equal(env.messages.length, 0);
});

const reminderNow = new Date("2027-02-24T16:00:00Z");
function reminderSetup() {
  const env = setup({ YTT_INTAKE_ENABLED: "true", YTT_TEST_MODE: "false" });
  env.rows[0].push(...env.context.YTT_ACCEPTANCE_HEADERS, ...env.context.YTT_TUITION_HEADERS);
  const add = (fields: [number, unknown][] = [], app = { ...payload().application, email: `sample${env.rows.length}@example.com` }) => {
    assert.equal(env.post(signed({ ...payload(), submissionId: randomUUID(), application: app })).stored, true);
    const row = env.rows.at(-1)!;
    Object.assign(row, {
      10: "Accepted", 11: "Sent", 12: "2027-02-01T14:00:00Z",
      13: "Balance due", 14: "Early bird — $2,200", 15: "2027-02-24",
    });
    fields.forEach(([column, value]) => { row[column] = value; });
    return row;
  };
  return { ...env, add, run: (now = reminderNow) => env.context.yttProcessTuitionReminders_(now) };
}

test("tuition reminders require explicit activation and run on the chosen Halifax date", () => {
  const env = reminderSetup();
  const row = env.add();
  assert.equal(env.run().disabled, true);
  env.properties.YTT_TUITION_REMINDERS_ENABLED = "true";
  assert.equal(env.run(new Date("2027-02-24T02:00:00Z")).outsideSendDate, true);
  assert.equal(env.run(new Date("2027-02-25T16:00:00Z")).outsideSendDate, true);
  env.properties.YTT_TUITION_REMINDER_DATE = "2027-02-25";
  assert.equal(env.run().outsideSendDate, true);
  assert.equal(env.run(new Date("2027-02-25T16:00:00Z")).sent, 0);
  row[15] = "2027-02-25";
  assert.equal(env.run(new Date("2027-02-25T16:00:00Z")).sent, 1);
});

test("tuition reminders send once with the verified checkout and skip paid or unverified balances", () => {
  const env = reminderSetup();
  env.properties.YTT_TUITION_REMINDERS_ENABLED = "true";
  const early = env.add();
  const regular = env.add([[14, "Regular — $2,600"]]);
  const skipped = [
    env.add([[13, "Paid"]]),
    env.add([[13, ""]]),
    env.add([[15, "2027-02-23"]]),
    env.add([[14, "https://example.com/unverified"]]),
    env.add([[10, "Under review"]]),
    env.add([[11, ""]]),
    env.add([], { ...payload().application, fullName: "TEST — Taylor", email: "macgillivary.taylor@gmail.com" }),
    env.add([], { ...payload().application, email: "duplicate@example.com" }),
    env.add([[13, "Paid"]], { ...payload().application, email: "duplicate@example.com" }),
  ];
  assert.equal(env.run().sent, 2);
  assert.equal(env.run().sent, 0);
  assert.equal(env.messages.length, 2);
  assert.equal(env.messages[0].from, "Uriel <info@shantihotyoga.ca>");
  assert.equal(env.messages[0].replyTo, "ujmacgillivary@gmail.com");
  assert.match(env.messages[0].htmlBody, /mbo_item_id=1384/);
  assert.match(env.messages[1].htmlBody, /mbo_item_id=1633/);
  assert.match(env.messages[0].body, /due March 3, 2027/);
  assert.doesNotMatch(env.messages[0].body, /Private sample note/);
  assert.equal(early[16], "Sent");
  assert.equal(regular[16], "Sent");
  assert.ok(skipped.every(row => !row[16] && !row[17]));
});

test("tuition reminders recheck a payment before sending and hold ambiguous failures", () => {
  const env = reminderSetup();
  env.properties.YTT_TUITION_REMINDERS_ENABLED = "true";
  const row = env.add();
  env.state.onFlush = () => { if (row[16] === "Sending") row[13] = "Paid"; };
  assert.equal(env.run().sent, 0);
  assert.equal(env.messages.length, 0);
  const uncertain = env.add();
  env.state.failSend = true;
  assert.equal(env.run().needsReview, 1);
  assert.equal(uncertain[16], "Needs review");
  env.state.failSend = false;
  assert.equal(env.run().sent, 0);
});

test("acceptance sends once to a marked applicant regardless of marketing opt-in", () => {
  const env = setup({ YTT_INTAKE_ENABLED: "true", YTT_TEST_MODE: "false" });
  env.rows[0].push(...env.context.YTT_ACCEPTANCE_HEADERS);
  assert.equal(env.post().stored, true);
  env.rows[1][10] = "Accepted";
  assert.equal(env.context.processPendingYttAcceptances().disabled, true);
  env.properties.YTT_ACCEPTANCE_EMAILS_ENABLED = "true";
  assert.equal(env.context.processPendingYttAcceptances().sent, 1);
  assert.equal(env.context.processPendingYttAcceptances().sent, 0);
  assert.equal(env.messages.length, 1);
  const [message] = env.messages;
  assert.equal(message.to, "sample@example.com");
  assert.equal(message.from, "Uriel <info@shantihotyoga.ca>");
  assert.equal(message.replyTo, "ujmacgillivary@gmail.com");
  assert.match(message.htmlBody, /Pay your deposit/);
  assert.match(message.htmlBody, /mbo_item_id=1383/);
  assert.doesNotMatch(message.body, /Private sample note/);
  assert.equal(env.rows[1][11], "Sent");
  assert.ok(Number.isFinite(Date.parse(String(env.rows[1][12]))));
});

test("production launch verification copies staff and Taylor for one designated synthetic row", () => {
  const sample = payload();
  sample.application.fullName = "TEST — YTT launch verification";
  sample.application.email = "macgillivary.taylor@gmail.com";
  const env = setup({
    YTT_INTAKE_ENABLED: "true", YTT_EMAILS_ENABLED: "true", YTT_TEST_MODE: "false",
    YTT_ACCEPTANCE_EMAILS_ENABLED: "true", YTT_LAUNCH_TEST_ID: sample.submissionId,
  });
  env.rows[0].push(...env.context.YTT_ACCEPTANCE_HEADERS);
  assert.equal(env.post(signed(sample)).stored, true);
  env.context.processPendingApplications();
  assert.equal(env.context.processPendingYttAcceptances().sent, 0);
  env.rows[1][10] = "Accepted";
  assert.equal(env.context.processPendingYttAcceptances().sent, 1);
  assert.equal(env.messages.length, 3);
  const staff = "ujmacgillivary@gmail.com,stephanie@shantihotyoga.ca";
  assert.equal(env.messages[0].to, staff);
  assert.ok(env.messages.slice(1).every(message => message.to === sample.application.email + "," + staff));
  assert.ok(env.messages.every(message => message.cc === "taylor@shantihotyoga.ca" && message.subject.startsWith("[TEST] ")));
  delete env.properties.YTT_LAUNCH_TEST_ID;
  const real = { ...payload(), submissionId: randomUUID() };
  assert.equal(env.post(signed(real)).stored, true);
  env.context.processPendingApplications();
  env.rows[2][10] = "Accepted";
  assert.equal(env.context.processPendingYttAcceptances().sent, 1);
  assert.ok(env.messages.slice(3).every(message => !message.cc && !message.subject.startsWith("[TEST] ")));
});

test("manual acceptance test sends only to the Taylor test row with all automatic sending off", () => {
  const env = setup({ YTT_INTAKE_ENABLED: "true", YTT_EMAILS_ENABLED: "false", YTT_TEST_MODE: "false" });
  env.rows[0].push(...env.context.YTT_ACCEPTANCE_HEADERS);
  assert.equal(env.post().stored, true);
  const sample = payload();
  sample.submissionId = randomUUID();
  sample.application.fullName = "TEST — Taylor";
  sample.application.email = "macgillivary.taylor@gmail.com";
  assert.equal(env.post(signed(sample)).stored, true);
  env.rows[1][10] = env.rows[2][10] = "Accepted";
  env.properties.YTT_INTAKE_ENABLED = "false";
  env.properties.YTT_TEST_MODE = "true";
  assert.equal(env.context.sendYttAcceptanceTest().sent, 1);
  assert.equal(env.messages.length, 1);
  assert.equal(env.messages[0].to, "macgillivary.taylor@gmail.com");
  assert.match(env.messages[0].subject, /^\[TEST\]/);
  assert.match(env.messages[0].body, /no payment is requested/);
  assert.equal(env.rows[1][11], undefined);
});

test("acceptance skips unaccepted or duplicate records and holds an uncertain send for review", () => {
  const env = setup({ YTT_INTAKE_ENABLED: "true", YTT_TEST_MODE: "false", YTT_ACCEPTANCE_EMAILS_ENABLED: "true" });
  env.rows[0].push(...env.context.YTT_ACCEPTANCE_HEADERS);
  assert.equal(env.post().stored, true);
  assert.equal(env.context.processPendingYttAcceptances().sent, 0);
  env.rows[1][10] = "Accepted";
  env.rows.push([...env.rows[1]]);
  assert.equal(env.context.processPendingYttAcceptances().sent, 0);
  env.rows.pop();
  env.state.failSend = true;
  assert.equal(env.context.processPendingYttAcceptances().needsReview, 1);
  assert.equal(env.rows[1][11], "Needs review");
  env.state.failSend = false;
  assert.equal(env.context.processPendingYttAcceptances().sent, 0);
  assert.equal(env.messages.length, 0);
});
test("intake stores and flushes a readable record before acknowledging, without sending", () => {
  const env = setup({ YTT_INTAKE_ENABLED: "true" });
  const receipt = env.post();
  assert.equal(receipt.stored, true);
  assert.equal(env.rows.length, 2);
  assert.equal(env.rows[1][2], "'=SAMPLE()");
  assert.match(String(env.rows[1][4]), /Yoga background/);
  assert.equal(env.rows[1][6], "pending");
  assert.equal(env.messages.length, 0);
  assert.equal(env.state.locked, false);
});
test("invalid signature and stale requests cannot read or write the ledger", () => {
  const env = setup({ YTT_INTAKE_ENABLED: "true" });
  const request = signed();
  const envelope = JSON.parse(request.postData.contents);
  envelope.signature = "0".repeat(64);
  assert.equal(env.post({ postData: { contents: JSON.stringify(envelope) } }).code, "unauthorized");
  assert.equal(env.post(signed({ ...payload(), submittedAt: new Date(Date.now() - 600000).toISOString() })).code, "invalid_application");
  assert.equal(env.state.spreadsheetReads, 0);
});
test("retries deduplicate by submission ID and conflicting edits are rejected", () => {
  const env = setup({ YTT_INTAKE_ENABLED: "true" });
  assert.equal(env.post().stored, true);
  assert.equal(env.post().duplicate, true);
  assert.equal(env.rows.length, 2);
  const next = payload(); next.application.background = "Changed sample practice";
  assert.equal(env.post(signed(next)).code, "id_conflict");
});
test("busy ledger, quota cap, and failed flush never claim successful storage", () => {
  const env = setup({ YTT_INTAKE_ENABLED: "true", YTT_MAX_APPLICATIONS_PER_DAY: "1" });
  env.state.lockAvailable = false;
  assert.equal(env.post().code, "busy");
  env.state.lockAvailable = true;
  env.state.failFlush = true;
  assert.equal(env.post().code, "storage_unavailable");
  env.state.failFlush = false;
  const next = payload(); next.submissionId = "1fba9216-5d57-4e25-baa7-a716e0d41ade";
  assert.equal(env.post(signed(next)).code, "daily_capacity");
});
test("mail processing sends staff and applicant only once, with no support details in emails", () => {
  const env = setup({ YTT_INTAKE_ENABLED: "true", YTT_EMAILS_ENABLED: "true" });
  env.post();
  env.context.processPendingApplications();
  assert.equal(env.messages.length, 2);
  assert.equal(env.messages[0].to, "ujmacgillivary@gmail.com,stephanie@shantihotyoga.ca");
  assert.equal(env.messages[1].to, "sample@example.com");
  assert.match(env.messages[1].subject, /received your Shanti/);
  assert.match(env.messages[1].body, /entirely optional/);
  assert.match(env.messages[1].body, /ujmacgillivary@gmail.com/);
  assert.match(env.messages[1].htmlBody, /href="mailto:ujmacgillivary@gmail.com"/);
  assert.equal(env.messages[1].replyTo, "ujmacgillivary@gmail.com");
  assert.match(env.messages[1].body, /one-on-one, 30-minute call with me/);
  assert.match(env.messages[1].body, /https:\/\/calendly.com\/example\/program-consultation/);
  assert.match(env.messages[1].htmlBody, /href="https:\/\/calendly.com\/example\/program-consultation"/);
  assert.match(env.messages[1].htmlBody, /Book an optional call with Uriel/);
  assert.equal(env.messages.some(message => message.body.includes("Private sample note")), false);
  assert.equal(env.rows[1][6], "sent");
  assert.equal(env.rows[1][7], "sent");
  env.context.processPendingApplications();
  assert.equal(env.messages.length, 2);
});
test("exhausted email quota preserves pending mail for a later run", () => {
  const env = setup({ YTT_INTAKE_ENABLED: "true", YTT_EMAILS_ENABLED: "true" });
  env.post(); env.state.quota = 0;
  env.context.processPendingApplications();
  assert.equal(env.messages.length, 0);
  assert.equal(env.rows[1][6], "pending");
  env.state.quota = 100;
  env.context.processPendingApplications();
  assert.equal(env.messages.length, 2);
});
test("ambiguous mail failures are flagged for review and are never automatically resent", () => {
  const env = setup({ YTT_INTAKE_ENABLED: "true", YTT_EMAILS_ENABLED: "true" });
  env.post(); env.state.failSend = true;
  env.context.processPendingApplications();
  assert.equal(env.rows[1][6], "review");
  assert.equal(env.rows[1][7], "review");
  env.state.failSend = false;
  env.context.processPendingApplications();
  assert.equal(env.messages.length, 0);
});
test("post-send storage failure leaves an ambiguous state that is not resent", () => {
  const env = setup({ YTT_INTAKE_ENABLED: "true", YTT_EMAILS_ENABLED: "true" });
  env.post(); env.state.failAfterSend = true;
  assert.throws(() => env.context.processPendingApplications());
  assert.equal(env.messages.length, 1);
  env.state.failAfterSend = false;
  env.context.processPendingApplications();
  assert.equal(env.messages.length, 2); // Only the still-pending applicant message.
});

function testPayload() {
  const next = payload();
  next.application.fullName = "TEST — Taylor YTT workflow";
  next.application.email = "macgillivary.taylor@gmail.com";
  return next;
}
test("controlled test intake rejects other applicants before touching the ledger", () => {
  const env = setup({ YTT_TEST_MODE: "true", YTT_INTAKE_ENABLED: "true" });
  assert.equal(env.post().code, "test_only");
  assert.equal(env.state.spreadsheetReads, 0);
  const wrongName = testPayload(); wrongName.application.fullName = "Taylor";
  assert.equal(env.post(signed(wrongName)).code, "test_only");
  assert.equal(env.post(signed(testPayload())).stored, true);
});
test("controlled mail goes only to Taylor, skips production rows, and cannot later leak to staff", () => {
  const env = setup({ YTT_INTAKE_ENABLED: "true", YTT_EMAILS_ENABLED: "true" });
  env.post(); // Production row must remain untouched in test mode.
  env.properties.YTT_TEST_MODE = "true";
  const sample = testPayload(); sample.submissionId = "2fba9216-5d57-4e25-baa7-a716e0d41ade";
  env.post(signed(sample));
  env.context.processPendingApplications();
  assert.deepEqual(env.messages.map(message => message.to), ["taylor@shantihotyoga.ca", "macgillivary.taylor@gmail.com"]);
  assert.ok(env.messages.every(message => message.subject.startsWith("[TEST] ")));
  assert.equal(env.rows[1][6], "pending");
  env.rows[2][6] = "pending";
  env.rows[2][7] = "pending";
  env.properties.YTT_TEST_MODE = "false";
  env.context.processPendingApplications();
  assert.equal(env.messages.length, 4); // Only the original production row sends.
  assert.equal(env.rows[2][6], "pending");
});

test("applicant names are escaped in HTML acknowledgement", () => {
  const env = setup({ YTT_INTAKE_ENABLED: "true", YTT_EMAILS_ENABLED: "true" });
  const data = payload(); data.application.preferredName = '<a href="https://untrusted.example">Sample</a>';
  env.post(signed(data)); env.context.processPendingApplications();
  assert.match(env.messages[1].htmlBody, /&lt;a href=&quot;/);
  assert.doesNotMatch(env.messages[1].htmlBody, /<a href="https:\/\/untrusted/);
});

test("worker rejects a missing or untrusted booking link before attempting delivery", () => {
  for (const url of ["", "https://calendly.com.evil.example/a/b", "https://calendly.com/a/b?redirect=elsewhere"]) {
    const env = setup({ YTT_INTAKE_ENABLED: "true", YTT_EMAILS_ENABLED: "true", YTT_CALENDLY_URL: url });
    env.post();
    assert.throws(() => env.context.processPendingApplications(), /verified booking URL/);
    assert.equal(env.messages.length, 0);
    assert.equal(env.rows[1][7], "pending");
  }
});


test("alias sends use info From and preserve Uriel voice, Unicode, and reply routing", () => {
  const env = setup({ YTT_INTAKE_ENABLED: "true", YTT_EMAILS_ENABLED: "true" });
  const data = payload(); data.application.preferredName = "Zoë";
  env.post(signed(data)); env.context.processPendingApplications();
  assert.equal(env.state.aliasChecks, 1);
  assert.equal(env.messages[0].from, "Shanti Yoga Studios <info@shantihotyoga.ca>");
  assert.equal(env.messages[1].from, "Uriel <info@shantihotyoga.ca>");
  assert.equal(env.messages[1].replyTo, "ujmacgillivary@gmail.com");
  assert.match(env.messages[1].body, /Hi Zoë,/);
  assert.match(env.messages[1].body, /I’ve received/);
  assert.match(env.messages[1].body, /Warmly,\nUriel$/);
});

test("unverified or missing alias service stops before touching delivery statuses", () => {
  for (const missingService of [false, true]) {
    const env = setup({ YTT_INTAKE_ENABLED: "true", YTT_EMAILS_ENABLED: "true" });
    env.post();
    if (missingService) env.context.Gmail = undefined;
    else env.state.aliasVerified = false;
    assert.throws(() => env.context.processPendingApplications(), /sender_not_verified|service_not_configured/);
    assert.equal(env.messages.length, 0);
    assert.equal(env.rows[1][6], "pending");
    assert.equal(env.rows[1][7], "pending");
  }
});

test("readiness reports delivery counts without answers and never sends", () => {
  const env = setup({ YTT_INTAKE_ENABLED: "true" });
  env.post(); env.rows[1][6] = "review";
  const summary = env.context.checkWorkflowReadiness().delivery;
  assert.equal(summary.needsReview, true);
  assert.equal(summary.staff.review, 1);
  assert.equal(summary.applicant.pending, 1);
  assert.equal(env.messages.length, 0);
  assert.equal(JSON.stringify(summary).includes("Private sample note"), false);
});
