"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { inr } from "@/lib/util";

/**
 * Mobile "pay" screen — opened by scanning the QR shown in the laptop
 * wallet modal. Self-contained mock UPI screen: no auth, no store
 * access (the phone is a separate browser/session). Posts to the
 * in-memory relay at /api/pay so the laptop's poller can pick it up.
 */
function PayScreen() {
  const params = useSearchParams();
  const id = params.get("id") ?? "";
  const amt = Number(params.get("amt") ?? "0");
  const u = params.get("u") ?? "";
  const n = params.get("n") ?? "";

  const [status, setStatus] = useState<"idle" | "paying" | "paid" | "error">("idle");

  const validAmount = Number.isFinite(amt) && amt > 0;
  const canPay = !!id && !!u && validAmount && (status === "idle" || status === "error");

  async function pay() {
    setStatus("paying");
    try {
      const res = await fetch("/api/pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, amount: amt, userId: u }),
      });
      const data: unknown = await res.json();
      const ok =
        res.ok &&
        typeof data === "object" &&
        data !== null &&
        (data as Record<string, unknown>).ok === true;
      setStatus(ok ? "paid" : "error");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="min-h-screen bg-[var(--color-balsamico)] px-5 py-10">
      <div className="mx-auto max-w-sm">
        <div className="text-center">
          <p className="stamp">Campus Circular</p>
          <p className="mt-1 text-xs text-champagne/60">Mock UPI payment</p>
        </div>

        <div className="mt-6 rounded-3xl border border-[color:var(--color-line-strong)] bg-white p-6 shadow-2xl">
          {!id || !u || !validAmount ? (
            <div className="text-center">
              <p className="font-serif-face text-lg text-champagne font-medium">Invalid payment link</p>
              <p className="mt-2 text-sm text-champagne/60">
                Open the QR from the wallet on your laptop to try again.
              </p>
            </div>
          ) : status === "paid" ? (
            <div className="text-center">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-whiskey/10 text-whiskey">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                  <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <p className="mt-4 font-serif-face text-xl text-champagne font-medium">Payment successful</p>
              <p className="mt-2 text-sm text-champagne/70">
                Return to your laptop — your wallet is being credited.
              </p>
            </div>
          ) : (
            <>
              <div className="text-center">
                <p className="text-sm text-champagne/60">Pay</p>
                <p className="mt-1 font-serif-face text-4xl text-champagne font-medium tnum">{inr(amt)}</p>
              </div>

              <div className="mt-6 rounded-xl border border-[color:var(--color-line)] bg-coffee-2 p-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-champagne/60">Paying to</span>
                  <span className="font-medium text-champagne">campuscircular@upi</span>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-champagne/60">Note</span>
                  <span className="text-right text-champagne">
                    Top up {n ? `${n}'s` : "your"} campus wallet
                  </span>
                </div>
              </div>

              {status === "error" && (
                <p className="mt-4 text-center text-sm text-whiskey">
                  Payment didn&apos;t go through. Please try again.
                </p>
              )}

              <button
                onClick={pay}
                disabled={!canPay}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-whiskey px-8 py-3.5 text-base font-semibold text-[#f6f0d8] !text-[#f6f0d8] transition-all duration-300 hover:brightness-110 disabled:opacity-40 disabled:pointer-events-none"
              >
                {status === "paying" ? "Processing…" : `Pay ${inr(amt)}`}
              </button>
            </>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-champagne/40">
          This is a simulated payment for demo purposes only.
        </p>
      </div>
    </div>
  );
}

export default function PayPage() {
  return (
    <Suspense fallback={null}>
      <PayScreen />
    </Suspense>
  );
}
