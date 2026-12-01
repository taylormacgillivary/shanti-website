import { yttSubmissionSchema, yttTraining, readableAnswers } from "./ytt-application-schema";
import { createHmac } from "node:crypto";

export type YttApplicationMode = "preview" | "live" | "disabled";
type Environment = Record<string, string | undefined>;

export function getYttWorkflowConfig(env: Environment = process.env) {
  // Local and Vercel preview builds can never dispatch real applications.
  if (env.NODE_ENV !== "production" || env.VERCEL_ENV === "preview") {
    return { mode: "preview" as const, intakeUrl: null, signingSecret: null };
  }
  let intakeUrl: string | null = null;
  const signingSecret = env.YTT_GOOGLE_SIGNING_SECRET && env.YTT_GOOGLE_SIGNING_SECRET.length >= 32 ? env.YTT_GOOGLE_SIGNING_SECRET : null;
  try {
    const hook = new URL(env.YTT_GOOGLE_INTAKE_URL || "");
    if (hook.origin === "https://script.google.com" && !hook.username && !hook.password && /^\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(hook.pathname) && !hook.search && !hook.hash) {
      intakeUrl = hook.href;
    }
  } catch { /* Incomplete configuration keeps the application closed. */ }
  const mode: YttApplicationMode = env.YTT_APPLICATION_MODE === "live" && intakeUrl && signingSecret ? "live" : "disabled";
  return { mode, intakeUrl, signingSecret };
}

export async function processYttSubmission(
  input: unknown,
  dependencies: { env?: Environment; fetch?: typeof fetch; now?: () => Date } = {},
) {
  const parsed = yttSubmissionSchema.safeParse(input);
  if (!parsed.success) {
    return { status: 400, body: { success: false, message: "Please check your answers and try again.", errors: parsed.error.flatten() } };
  }
  const config = getYttWorkflowConfig(dependencies.env);
  if (config.mode === "disabled") {
    return { status: 503, body: { success: false, message: "Online applications are not available yet. Please contact stephanie@shantihotyoga.ca." } };
  }
  if (config.mode === "preview") {
    return { status: 200, body: { success: true, preview: true, submissionId: parsed.data.submissionId } };
  }

  const { application, submissionId } = parsed.data;
  const answers = { ...application, website: undefined };
  const payload = {
    schemaVersion: 1,
    event: "ytt.application.submitted",
    submissionId,
    submittedAt: (dependencies.now?.() ?? new Date()).toISOString(),
    training: yttTraining,
    application: answers,
    readableAnswers: readableAnswers(application),
    // Only these non-sensitive fields may be mapped into Mailchimp.
    mailchimp: {
      email: application.email,
      fullName: application.fullName,
      preferredName: application.preferredName,
      marketingConsent: application.marketingConsent,
      tag: yttTraining.tag,
    },
  };
  try {
    const message = JSON.stringify(payload);
    const signature = createHmac("sha256", config.signingSecret!).update(message).digest("hex");
    const send = dependencies.fetch ?? fetch;
    const signal = AbortSignal.timeout(15_000);
    let response = await send(config.intakeUrl!, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, signature }),
      signal,
      redirect: "manual",
    });
    // Apps Script ContentService returns its result through a Google-hosted
    // redirect. Follow only that result URL, using GET without the application.
    if (response.status === 302 || response.status === 303) {
      const location = new URL(response.headers.get("location") || "");
      if (location.origin !== "https://script.googleusercontent.com" || location.username || location.password) throw new Error("Unexpected intake redirect");
      response = await send(location.href, { method: "GET", signal, redirect: "error" });
    }
    if (!response.ok) throw new Error("Intake did not accept application");
    const receipt = await response.json();
    if (receipt.success === false && receipt.code === "id_conflict") {
      // A timeout may hide a successful write. If the applicant then edits
      // their answers, do not imply that a fresh retry will replace that row.
      return { status: 409, body: { success: false, message: "An earlier version of your application was already received. Please contact stephanie@shantihotyoga.ca to update it. Your edited answers are still here." } };
    }
    if (receipt.success !== true || receipt.submissionId !== submissionId || receipt.stored !== true) throw new Error("Missing durable receipt");
    // Only the recorded application is acknowledged; queued emails run later.
    return { status: 200, body: { success: true, preview: false, submissionId } };
  } catch {
    // Do not log application answers, applicant details, or the secret hook URL.
    console.error("ytt_application_intake_failed", { submissionId });
    return { status: 502, body: { success: false, message: "We couldn't confirm receipt of your application. Your answers are still here; please try again. If this continues, contact stephanie@shantihotyoga.ca." } };
  }
}
