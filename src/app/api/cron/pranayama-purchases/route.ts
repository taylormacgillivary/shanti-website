import { NextResponse } from "next/server";
import { getTrackingConfig, PRANAYAMA_COURSE, PurchaseTracker, safeFailure, secureEqual } from "@/lib/mfr-purchase-tracking";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || !secureEqual(request.headers.get("authorization") || "", `Bearer ${secret}`)) {
    return new Response(null, { status: 401 });
  }
  if (process.env.PRANAYAMA_PURCHASE_TRACKING_ENABLED !== "true") {
    return new Response(null, { status: 204 });
  }
  try {
    const summary = await new PurchaseTracker(getTrackingConfig(process.env, PRANAYAMA_COURSE)).reconcile();
    console.info("pranayama_purchase_reconciliation", summary);
    return NextResponse.json(summary, { status: summary.failed ? 503 : 200 });
  } catch (error) {
    console.error("pranayama_purchase_reconciliation_failed", safeFailure(error));
    return NextResponse.json({ error: "Purchase reconciliation could not complete" }, { status: 503 });
  }
}
