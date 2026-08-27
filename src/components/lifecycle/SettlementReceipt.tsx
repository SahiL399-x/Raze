"use client";

import type { Exchange, Settlement } from "@/lib/types";
import { inr } from "@/lib/util";
import { Stamp } from "@/components/ui";

export default function SettlementReceipt({ exchange, settlement }: { exchange: Exchange; settlement: Settlement }) {
  return (
    <div className="tag-card overflow-hidden p-6">
      <div className="flex items-center justify-between">
        <Stamp>Settlement receipt</Stamp>
        <span className="tnum text-[0.65rem] font-medium text-champagne/60">#{exchange.id.toUpperCase()}</span>
      </div>

      <div className="mt-4 space-y-2.5">
        <Line label="Borrowing charge" value={exchange.charges.borrowingCharge} muted />
        <Line label="Platform fee" value={exchange.charges.platformFee} muted />
        <div className="my-2 border-t border-dashed border-[color:var(--color-line)]" />
        <Line label="Security deposit held" value={exchange.charges.deposit} muted />
        <Line
          label={`Late fee · ${settlement.lateHours} h overdue`}
          value={settlement.lateFee}
          tone={settlement.lateFee > 0 ? "bad" : "good"}
          sign={settlement.lateFee > 0 ? "−" : ""}
        />
        <Line
          label="Damage deduction"
          value={settlement.damageDeduction}
          tone={settlement.damageDeduction > 0 ? "bad" : "good"}
          sign={settlement.damageDeduction > 0 ? "−" : ""}
        />
        <div className="my-2 border-t border-dashed border-[color:var(--color-line)]" />
        <Line label="Deposit refunded to borrower" value={settlement.depositRefunded} tone="good" sign="+" strong />
      </div>

      <div className="mt-4 flex items-center justify-between rounded-xl border border-champagne/30 bg-champagne/8 p-4">
        <div>
          <p className="text-sm font-semibold text-champagne">Net to owner</p>
          <p className="text-[0.72rem] text-champagne/65">charge + late fee + recovered damage</p>
        </div>
        <p className="tnum text-2xl font-bold text-champagne">{inr(settlement.netToOwner)}</p>
      </div>
    </div>
  );
}

function Line({
  label,
  value,
  tone = "neutral",
  sign = "",
  muted = false,
  strong = false,
}: {
  label: string;
  value: number;
  tone?: "neutral" | "good" | "bad";
  sign?: string;
  muted?: boolean;
  strong?: boolean;
}) {
  const color = tone === "bad" ? "text-whiskey font-bold" : tone === "good" ? "text-champagne font-bold" : "text-champagne font-medium";
  return (
    <div className="flex items-center justify-between">
      <span className={muted ? "text-sm text-champagne/70" : "text-sm font-medium text-champagne"}>{label}</span>
      <span className={`tnum text-sm ${color} ${strong ? "font-bold text-base" : ""}`}>
        {sign}
        {inr(value)}
      </span>
    </div>
  );
}
