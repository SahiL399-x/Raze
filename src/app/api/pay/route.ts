import { NextRequest, NextResponse } from "next/server";

/**
 * In-memory relay for the cross-device demo payment flow.
 *
 * The laptop wallet opens a QR that points the phone at /pay?id=...
 * The phone POSTs here when the user taps "Pay". The laptop polls
 * GET here to find out when that id has been paid.
 *
 * This is intentionally ephemeral (module-level Map, per dev-server
 * process) — no DB, no persistence across restarts. Fine for a demo.
 */

type Pending = { amount: number; userId: string; status: "pending" | "paid" };

const pending = new Map<string, Pending>();

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }

  if (
    typeof body !== "object" ||
    body === null ||
    typeof (body as Record<string, unknown>).id !== "string" ||
    typeof (body as Record<string, unknown>).amount !== "number" ||
    typeof (body as Record<string, unknown>).userId !== "string"
  ) {
    return NextResponse.json({ ok: false }, { status: 200 });
  }

  const { id, amount, userId } = body as { id: string; amount: number; userId: string };
  if (!id || !(amount > 0) || !userId) {
    return NextResponse.json({ ok: false }, { status: 200 });
  }

  pending.set(id, { amount, userId, status: "paid" });
  return NextResponse.json({ ok: true });
}

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ status: "unknown", amount: 0 });
  }
  const entry = pending.get(id);
  return NextResponse.json({ status: entry?.status ?? "unknown", amount: entry?.amount ?? 0 });
}
