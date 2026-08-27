"use client";

import type { Charges } from "@/lib/types";
import { inr } from "@/lib/util";

/**
 * The transaction equation, with the non-refundable fee visually separated
 * from the refundable deposit:  Borrowing + Platform Fee + Deposit = Total
 */
export default function ChargesBreakdown({
  charges,
  unitLabel,
}: {
  charges: Charges;
  unitLabel?: string;
}) {
  return (
    <div className="rounded-2xl border border-[color:var(--color-line-strong)] bg-coffee-2 p-5">
      <Row label={`Borrowing charge${unitLabel ? ` · ${unitLabel}` : ""}`} value={charges.borrowingCharge} sub="non-refundable" />
      <Row label="Platform fee" value={charges.platformFee} sub="service · non-refundable" />
      <div className="my-3 h-px bg-[color:var(--color-line)]" />
      <Row label="Security deposit" value={charges.deposit} sub="refundable on safe return" tone="deposit" />
      <div className="my-3 h-px bg-[color:var(--color-line-strong)]" />
      <div className="flex items-end justify-between">
        <div>
          <p className="text-sm font-medium text-champagne">You pay now</p>
          <p className="text-[0.72rem] text-champagne/60">deposit returned after inspection</p>
        </div>
        <p className="tnum text-2xl font-bold text-whiskey">{inr(charges.total)}</p>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  sub,
  tone = "fee",
}: {
  label: string;
  value: number;
  sub?: string;
  tone?: "fee" | "deposit";
}) {
  return (
    <div className="flex items-start justify-between py-1.5">
      <div>
        <p className="text-sm font-medium text-champagne">{label}</p>
        {sub && (
          <p className={`text-[0.72rem] ${tone === "deposit" ? "font-semibold text-champagne" : "text-champagne/60"}`}>{sub}</p>
        )}
      </div>
      <p className="tnum text-sm font-semibold text-champagne">{inr(value)}</p>
    </div>
  );
}
