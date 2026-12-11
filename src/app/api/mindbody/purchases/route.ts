import { NextResponse } from "next/server";
import {
  getTrackingConfig, MFR_COURSE, PRANAYAMA_COURSE, PurchaseTracker, receiptFromWebhook, safeFailure, validWebhookSignature,
} from "@/lib/mfr-purchase-tracking";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

// Mindbody checks HEAD when a subscription is created. This performs no writes.
export function HEAD() { return new Response(null, { status: 200 }); }

export async function POST(request: Request) {
  const courses = [
    ...(process.env.MFR_PURCHASE_TRACKING_ENABLED === "true" ? [MFR_COURSE] : []),
    ...(process.env.PRANAYAMA_PURCHASE_TRACKING_ENABLED === "true" ? [PRANAYAMA_COURSE] : []),
  ];
  if (!courses.length || !process.env.MINDBODY_WEBHOOK_SIGNATURE_KEY) {
    return NextResponse.json({ error: "Purchase tracking is not configured" }, { status: 503 });
  }
  if (Number(request.headers.get("content-length")) > 131_072) return new Response(null, { status: 413 });
  const raw = await request.text();
  if (Buffer.byteLength(raw, "utf8") > 131_072) return new Response(null, { status: 413 });
  if (!validWebhookSignature(raw, request.headers.get("x-mindbody-signature"), process.env.MINDBODY_WEBHOOK_SIGNATURE_KEY)) {
    return new Response(null, { status: 401 });
  }
  let payload: unknown;
  try { payload = JSON.parse(raw); } catch { return new Response(null, { status: 400 }); }
  const runs = await Promise.allSettled(courses.map(async course => {
    const config = getTrackingConfig(process.env, course);
    const receipt = receiptFromWebhook(payload, config);
    if (!receipt) return null;
    // Mindbody retries non-2xx responses. Tag writes are idempotent; daily reconciliation
    // also catches receipts whose delivery/retry period was missed.
    const summary = await new PurchaseTracker(config, fetch, { timeoutMs: 8_000 }).syncReceipts([receipt]);
    console.info(`${course.key}_purchase_webhook`, { saleId: receipt.id, ...summary });
    return summary;
  }));
  const summaries = runs.flatMap((run, index) => {
    if (run.status === "fulfilled") return run.value ? [run.value] : [];
    console.error(`${courses[index].key}_purchase_webhook_failed`, safeFailure(run.reason));
    return [];
  });
  if (runs.some(run => run.status === "rejected")) {
    return NextResponse.json({ error: "Purchase sync could not complete" }, { status: 503 });
  }
  if (!summaries.length) return new Response(null, { status: 204 });
  return NextResponse.json(summaries.length === 1 ? summaries[0] : summaries, {
    status: summaries.some(summary => summary.failed) ? 503 : 200,
  });
}
