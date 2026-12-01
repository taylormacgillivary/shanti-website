import { NextRequest, NextResponse } from "next/server";
import { processYttSubmission } from "@/lib/ytt-application-workflow";

export const runtime = "nodejs";
const MAX_BYTES = 24_000;

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  // Next dev normalizes request.url to localhost even when the browser uses
  // 127.0.0.1. The HTTP Host header preserves the actual requested authority.
  const expectedOrigin = `${new URL(request.url).protocol}//${request.headers.get("host") || new URL(request.url).host}`;
  if (!origin || origin !== expectedOrigin) {
    return NextResponse.json({ success: false, message: "Please submit the form from our website." }, { status: 403 });
  }
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return NextResponse.json({ success: false }, { status: 415 });
  }
  // Bound the streamed body as well as Content-Length (which can be absent).
  const reader = request.body?.getReader();
  if (!reader) return NextResponse.json({ success: false }, { status: 400 });
  let size = 0;
  const chunks: Uint8Array[] = [];
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BYTES) {
        await reader.cancel();
        return NextResponse.json({ success: false, message: "Please shorten your answers and try again." }, { status: 413 });
      }
      chunks.push(value);
    }
    const input = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    const result = await processYttSubmission(input);
    return NextResponse.json(result.body, { status: result.status, headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ success: false, message: "Unable to read your application. Please try again." }, { status: 400 });
  }
}
