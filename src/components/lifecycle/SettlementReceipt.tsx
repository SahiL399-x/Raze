"use client";

import type { Exchange, Settlement } from "@/lib/types";
import { inr } from "@/lib/util";
import { Stamp } from "@/components/ui";

export default function SettlementReceipt({ exchange, settlement }: { exchange: Exchange; settlement: Settlement }) {
  return (
    <div className="tag-card overflow-hidden p-6">
      <div className="flex items-center justify-between">
        <Stamp>Settlement receipt</Stamp>
        <span className="tnum text-[0.65rem] text-champagne/40">#{exchange.id.toUpperCase()}</span>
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

      <div className="mt-4 flex items-center justify-between rounded-xl border border-settled/30 bg-settled/5 p-4">
        <div>
          <p className="text-sm text-champagne">Net to owner</p>
          <p className="text-[0.7rem] text-champagne/45">charge + late fee + recovered damage</p>
        </div>
        <p className="tnum text-2xl text-settled">{inr(settlement.netToOwner)}</p>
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
  const color = tone === "bad" ? "text-overdue" : tone === "good" ? "text-settled" : "text-champagne";
  return (
    <div className="flex items-center justify-between">
      <span className={muted ? "text-sm text-champagne/50" : "text-sm text-champagne/80"}>{label}</span>
      <span className={`tnum text-sm ${color} ${strong ? "font-bold" : ""}`}>
        {sign}
        {inr(value)}
      </span>
    </div>
  );
}
