import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { NextRequest } from "next/server";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { YttTrainingApplication } from "../src/components/ytt-training-application";
import { yttApplicationSchema } from "../src/lib/ytt-application-schema";
import { getYttWorkflowConfig, processYttSubmission } from "../src/lib/ytt-application-workflow";
import { POST } from "../src/app/api/ytt-application/route";

const application = {
  fullName: "Sample Applicant", preferredName: "Sample", email: "SAMPLE@example.com", phone: "902-555-0100",
  attendance: "conflict", immersion: ["community"], immersionOther: "",
  background: "I practice yoga weekly and would like to deepen my understanding.", support: ["private"], supportNotes: "",
  focus: "undecided", focusOther: "", outcomes: ["confidence", "philosophy"], outcomesOther: "",
  callTopics: ["curriculum", "tuition"], callTopicsOther: "", applicationConsent: true, marketingConsent: false, website: "",
};
const input = { submissionId: "0fba9216-5d57-4e25-baa7-a716e0d41ade", application };
const live = {
  NODE_ENV: "production", VERCEL_ENV: "production", YTT_APPLICATION_MODE: "live",
  YTT_GOOGLE_INTAKE_URL: "https://script.google.com/macros/s/example-deployment/exec",
  YTT_GOOGLE_SIGNING_SECRET: "test-only-signing-secret-not-a-real-secret",
};
const forbiddenFetch: typeof fetch = async () => { throw new Error("Unexpected outbound request"); };

test("server-rendered form cannot submit personal details in a URL before hydration", () => {
  const html = renderToStaticMarkup(createElement(YttTrainingApplication, { mode: "preview" }));
  const form = html.match(/<form\b[^>]*>/)?.[0] || "";
  const submit = [...html.matchAll(/<button\b[^>]*>/g)].find(match => match[0].includes('type="submit"'))?.[0] || "";
  assert.match(form, /method="post"/);
  assert.match(form, /action="\/api\/ytt-application"/);
  assert.match(html, /<fieldset disabled=""/);
  assert.match(submit, /disabled=""/);
  assert.match(html, /<noscript>/);
});

test("validates and normalizes contact details without requiring marketing consent", () => {
  const data = yttApplicationSchema.parse(application);
  assert.equal(data.email, "sample@example.com");
  assert.equal(data.marketingConsent, false);
});
test("training questions are optional while Other still requires details", () => {
  assert.ok(yttApplicationSchema.safeParse({ ...application, callTopics: [] }).success);
  const { callTopics, ...withoutQuestions } = application;
  assert.deepEqual(yttApplicationSchema.parse(withoutQuestions).callTopics, []);
  assert.equal(yttApplicationSchema.safeParse({ ...application, callTopics: ["other"], callTopicsOther: "" }).success, false);
});
test("Calendly settings cannot add booking to the website receipt", async () => {
  const result = await processYttSubmission(input, {
    env: { ...live, YTT_CALENDLY_URL: "https://calendly.com/old/consultation" },
    fetch: async () => Response.json({ success: true, stored: true, submissionId: input.submissionId }),
  });
  assert.equal(result.status, 200);
  assert.equal("bookingUrl" in result.body, false);
});
test("accepts a scheduling conflict and private support conversation", () => assert.ok(yttApplicationSchema.safeParse(application).success));
for (const [label, patch] of [
  ["invalid email", { email: "invalid" }],
  ["invalid phone", { phone: "abcdefg" }],
  ["unrecognized option", { focus: "unrecognized" }],
  ["missing selection", { immersion: [] }],
  ["more than two outcomes", { outcomes: ["confidence", "anatomy", "business"] }],
  ["other without details", { focus: "other", focusOther: " " }],
  ["contradictory support", { support: ["none", "modifications"] }],
  ["private mixed with health", { support: ["private", "health"] }],
  ["all mixed with options", { immersion: ["all", "momentum"] }],
  ["duplicate choices", { outcomes: ["confidence", "confidence"] }],
  ["missing application consent", { applicationConsent: false }],
  ["oversized text", { supportNotes: "a".repeat(2001) }],
  ["honeypot", { website: "https://spam.example" }],
] as const) {
  test(`rejects ${label}`, () => assert.equal(yttApplicationSchema.safeParse({ ...application, ...patch }).success, false));
}
test("local development and hosted preview never contact vendors even with live credentials", async () => {
  for (const env of [{ ...live, NODE_ENV: "development" }, { ...live, VERCEL_ENV: "preview" }]) {
    assert.equal(getYttWorkflowConfig(env).mode, "preview");
    const result = await processYttSubmission(input, { env, fetch: forbiddenFetch });
    assert.equal(result.status, 200);
    assert.equal(result.body.preview, true);
    assert.equal("bookingUrl" in result.body, false);
  }
});
test("production fails closed without explicit enablement and complete configuration", async () => {
  for (const env of [
    { NODE_ENV: "production" }, { ...live, YTT_APPLICATION_MODE: "" },
    { ...live, YTT_GOOGLE_INTAKE_URL: "" },
    { ...live, YTT_GOOGLE_INTAKE_URL: "http://script.google.com/macros/s/example/exec" },
    { ...live, YTT_GOOGLE_INTAKE_URL: "https://user:pass@script.google.com/macros/s/example/exec" },
    { ...live, YTT_GOOGLE_SIGNING_SECRET: "short" },
  ]) {
    assert.equal(getYttWorkflowConfig(env).mode, "disabled");
    assert.equal((await processYttSubmission(input, { env, fetch: forbiddenFetch })).status, 503);
  }
});
test("validated live handoff includes readable answers and keeps support data out of Mailchimp mapping", async () => {
  let calls = 0;
  const mock: typeof fetch = async (url, options) => {
    calls++;
    assert.equal(url, live.YTT_GOOGLE_INTAKE_URL);
    assert.equal(options?.redirect, "manual");
    const envelope = JSON.parse(String(options?.body));
    assert.equal(envelope.signature, createHmac("sha256", live.YTT_GOOGLE_SIGNING_SECRET).update(envelope.message).digest("hex"));
    const payload = JSON.parse(envelope.message);
    assert.equal(payload.submissionId, input.submissionId);
    assert.equal(payload.submittedAt, "2026-10-22T12:00:00.000Z");
    assert.match(payload.readableAnswers.support, /privately/);
    assert.equal(payload.mailchimp.email, "sample@example.com");
    assert.equal(payload.mailchimp.marketingConsent, false);
    assert.equal(payload.mailchimp.supportNotes, undefined);
    assert.equal(payload.application.website, undefined);
    assert.equal(payload.bookingUrl, undefined);
    return Response.json({ success: true, stored: true, submissionId: input.submissionId });
  };
  const result = await processYttSubmission(input, { env: live, fetch: mock, now: () => new Date("2026-10-22T12:00:00Z") });
  assert.equal(calls, 1);
  assert.equal(result.status, 200);
  assert.equal(result.body.preview, false);
  assert.equal("bookingUrl" in result.body, false);
});
test("follows only the Google ContentService redirect, without resending applicant data", async () => {
  let calls = 0;
  const mock: typeof fetch = async (url, options) => {
    calls++;
    if (calls === 1) return new Response(null, { status: 302, headers: { location: "https://script.googleusercontent.com/macros/echo?result=test" } });
    assert.equal(url, "https://script.googleusercontent.com/macros/echo?result=test");
    assert.equal(options?.method, "GET");
    assert.equal(options?.body, undefined);
    assert.equal(options?.headers, undefined);
    return Response.json({ success: true, stored: true, submissionId: input.submissionId });
  };
  assert.equal((await processYttSubmission(input, { env: live, fetch: mock })).status, 200);
  assert.equal(calls, 2);
});
test("HTTP 200 without a matching stored receipt is not accepted", async () => {
  for (const body of [{}, { success: true }, { success: true, stored: true, submissionId: "wrong" }, { success: false, code: "disabled" }]) {
    const result = await processYttSubmission(input, { env: live, fetch: async () => Response.json(body) });
    assert.equal(result.status, 502);
    assert.equal("bookingUrl" in result.body, false);
  }
});
test("edited retry after an already stored application explains the conflict without creating a fresh submission", async () => {
  let calls = 0;
  const result = await processYttSubmission(input, { env: live, fetch: async () => {
    calls++;
    return Response.json({ success: false, code: "id_conflict" });
  } });
  assert.equal(result.status, 409);
  assert.equal(result.body.success, false);
  assert.match(result.body.message || "", /earlier version.*already received/);
  assert.match(result.body.message || "", /edited answers are still here/);
  assert.equal("bookingUrl" in result.body, false);
  assert.equal(calls, 1);
});
test("unexpected redirects are rejected before any second request", async () => {
  let calls = 0;
  const result = await processYttSubmission(input, { env: live, fetch: async () => {
    calls++;
    return new Response(null, { status: 302, headers: { location: "https://accounts.google.com/login" } });
  } });
  assert.equal(result.status, 502);
  assert.equal(calls, 1);
});
test("provider error and ambiguous network failure do not claim receipt or redirect", async () => {
  for (const mock of [async () => new Response("", { status: 500 }), async () => { throw new Error("timeout"); }]) {
    const result = await processYttSubmission(input, { env: live, fetch: mock });
    assert.equal(result.status, 502);
    assert.equal(result.body.success, false);
    assert.equal("bookingUrl" in result.body, false);
  }
});
test("invalid input is rejected before contacting the webhook", async () => {
  const result = await processYttSubmission({ ...input, application: { ...application, email: "bad" } }, { env: live, fetch: forbiddenFetch });
  assert.equal(result.status, 400);
});

function request(body: string, headers: Record<string, string> = {}) {
  return new NextRequest("http://localhost:3012/api/ytt-application", { method: "POST", headers: { origin: "http://localhost:3012", "content-type": "application/json", ...headers }, body });
}
test("API rejects cross-origin and missing-origin submissions", async () => {
  for (const origin of ["https://elsewhere.example", ""]) assert.equal((await POST(request(JSON.stringify(input), { origin }))).status, 403);
});
test("API uses the actual Host when Next normalizes a loopback request URL", async () => {
  const body = JSON.stringify({});
  const valid = request(body, { host: "127.0.0.1:3012", origin: "http://127.0.0.1:3012" });
  assert.equal((await POST(valid)).status, 400); // Accepted origin; invalid application.
  const invalid = request(body, { host: "127.0.0.1:3012", origin: "http://localhost:3012" });
  assert.equal((await POST(invalid)).status, 403);
});
test("API rejects non-JSON, malformed and oversized bodies", async () => {
  assert.equal((await POST(request("{}", { "content-type": "text/plain" }))).status, 415);
  assert.equal((await POST(request("invalid"))).status, 400);
  assert.equal((await POST(request("a".repeat(24_001)))).status, 413);
});
