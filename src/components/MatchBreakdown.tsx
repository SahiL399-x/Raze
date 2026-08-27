"use client";

import type { ScoredResource } from "@/lib/intent";
import { cx } from "@/lib/util";

const FACTOR_LABEL: Record<string, string> = {
  suitability: "Suitability",
  availability: "Availability",
  distance: "Distance",
  trust: "Trust",
  condition: "Condition",
  cost: "Cost",
};

export function ScoreRing({ score, size = 46 }: { score: number; size?: number }) {
  const r = (size - 6) / 2;
  const c = 2 * Math.PI * r;
  const color = score >= 75 ? "var(--color-champagne)" : score >= 55 ? "var(--color-whiskey)" : "var(--color-honey)";
  return (
    <span className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--color-line-strong)" strokeWidth="3" fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - score / 100)}
          style={{ transition: "stroke-dashoffset 0.9s var(--ease-expo)" }}
        />
      </svg>
      <span className="tnum absolute text-xs font-bold" style={{ color }}>
        {score}
      </span>
    </span>
  );
}

/** Transparent "why this match" — the six weighted factors as mini meters. */
export default function MatchBreakdown({ scored, compact = false }: { scored: ScoredResource; compact?: boolean }) {
  return (
    <div className={cx("grid gap-x-4 gap-y-2", compact ? "grid-cols-2" : "grid-cols-3")}>
      {scored.parts.map((p) => (
        <div key={p.key} className="min-w-0">
          <div className="flex items-center justify-between text-[0.68rem] font-medium text-champagne/70">
            <span>{FACTOR_LABEL[p.key]}</span>
          </div>
          <div className="mt-0.5 h-1 w-full overflow-hidden rounded-full bg-champagne/15">
            <div
              className="h-full rounded-full bg-whiskey transition-all duration-700"
              style={{ width: `${Math.round(p.value * 100)}%` }}
            />
          </div>
          <p className="mt-1 truncate text-[0.7rem] font-medium text-champagne/80" title={p.label}>
            {p.label}
          </p>
        </div>
      ))}
    </div>
  );
}
