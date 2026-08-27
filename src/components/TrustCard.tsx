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
            <Link href={`/profile/${user.id}`} className="font-serif-face text-lg text-champagne hover:text-whiskey transition-colors">
              {user.name}
            </Link>
            {user.verified && (
              <span className="inline-flex items-center gap-1 rounded-full border border-champagne/30 bg-champagne/8 px-2 py-0.5 text-[0.6rem] font-medium text-champagne">
                <svg width="9" height="9" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Verified
              </span>
            )}
          </div>
          <p className="text-xs text-champagne/70">
            {user.department} · {user.year}
          </p>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-champagne/75">
            <Stars value={user.rating} size={11} />
            <span className="tnum font-medium">{user.rating.toFixed(1)}</span>
            <span className="text-champagne/50">({user.ratingCount})</span>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between">
          <Stamp>Trust score</Stamp>
          <span className="tnum text-sm font-medium text-champagne">{user.trustScore}/100</span>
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
    tone === "bad" ? "text-whiskey font-bold" : tone === "warn" ? "text-honey font-bold" : tone === "good" ? "text-champagne font-bold" : "text-champagne font-bold";
  return (
    <div className="rounded-lg border border-[color:var(--color-line)] bg-coffee-2/70 py-2">
      <p className={`tnum text-lg ${color}`}>{value}</p>
      <p className="text-[0.68rem] font-medium text-champagne/60">{label}</p>
    </div>
  );
}
