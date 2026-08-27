"use client";

import Link from "next/link";
import type { User } from "@/lib/types";
import { Avatar, Stars, TrustMeter, Stamp } from "@/components/ui";

export default function TrustCard({ user, compact = false }: { user: User; compact?: boolean }) {
  return (
    <div className="tag-card p-5">
      <span className="tag-hole -left-1.5 top-6" />
      <div className="flex items-center gap-3">
        <Avatar initials={user.avatar} size={compact ? 44 : 54} />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Link href={`/profile/${user.id}`} data-cursor className="font-serif-face text-lg text-champagne hover:text-whiskey">
              {user.name}
            </Link>
            {user.verified && (
              <span className="inline-flex items-center gap-1 rounded-full border border-settled/40 bg-settled/10 px-2 py-0.5 text-[0.6rem] text-settled">
                <svg width="9" height="9" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Verified
              </span>
            )}
          </div>
          <p className="text-xs text-champagne/50">
            {user.department} · {user.year}
          </p>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-champagne/60">
            <Stars value={user.rating} size={11} />
            <span className="tnum">{user.rating.toFixed(1)}</span>
            <span className="text-champagne/35">({user.ratingCount})</span>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between">
          <Stamp>Trust score</Stamp>
          <span className="tnum text-sm text-champagne">{user.trustScore}/100</span>
        </div>
        <TrustMeter score={user.trustScore} />
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
        <Stat label="Exchanges" value={user.successfulExchanges} tone="neutral" />
        <Stat label="Late returns" value={user.lateReturns} tone={user.lateReturns > 1 ? "warn" : "neutral"} />
        <Stat label="Disputes" value={user.disputes} tone={user.disputes > 0 ? "bad" : "good"} />
      </div>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: number; tone: "neutral" | "good" | "warn" | "bad" }) {
  const color =
    tone === "bad" ? "text-overdue" : tone === "warn" ? "text-whiskey" : tone === "good" ? "text-settled" : "text-champagne";
  return (
    <div className="rounded-lg border border-[color:var(--color-line)] bg-balsamico/40 py-2">
      <p className={`tnum text-lg ${color}`}>{value}</p>
      <p className="text-[0.62rem] text-champagne/40">{label}</p>
    </div>
  );
}
