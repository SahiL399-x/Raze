"use client";

import Link from "next/link";
import { cx } from "@/lib/util";
import type { ExchangeState, Condition } from "@/lib/types";

/* ---------------- Buttons ---------------- */
export function Button({
  children,
  onClick,
  href,
  variant = "primary",
  size = "md",
  className,
  disabled,
  type = "button",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
  variant?: "primary" | "ghost" | "outline";
  size?: "sm" | "md" | "lg";
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit";
}) {
  const base = cx(
    "inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-tight transition-all duration-300 select-none",
    size === "sm" && "px-4 py-1.5 text-sm",
    size === "md" && "px-6 py-2.5 text-[0.95rem]",
    size === "lg" && "px-8 py-3.5 text-base",
    variant === "primary" && "bg-whiskey text-[#f6f0d8] !text-[#f6f0d8] font-semibold hover:brightness-110 hover:-translate-y-0.5 shadow-[0_10px_25px_-8px_rgba(176,42,41,0.45)]",
    variant === "outline" && "border border-[color:var(--color-line-strong)] bg-white/70 text-champagne font-medium hover:border-whiskey hover:text-whiskey",
    variant === "ghost" && "text-champagne/80 font-medium hover:text-whiskey",
    disabled && "opacity-40 pointer-events-none",
    className,
  );
  if (href)
    return (
      <Link href={href} className={base}>
        {children}
      </Link>
    );
  return (
    <button type={type} onClick={onClick} className={base} disabled={disabled}>
      {children}
    </button>
  );
}

/* ---------------- Stamp label ---------------- */
export function Stamp({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cx("stamp", className)}>{children}</span>;
}

/* ---------------- Stars ---------------- */
export function Stars({ value, size = 13 }: { value: number; size?: number }) {
  const full = Math.round(value);
  return (
    <span className="inline-flex items-center gap-[2px] align-middle" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden>
          <path
            d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.8 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z"
            fill={i <= full ? "var(--color-whiskey)" : "transparent"}
            stroke="var(--color-whiskey)"
            strokeWidth="1.2"
            opacity={i <= full ? 1 : 0.4}
          />
        </svg>
      ))}
    </span>
  );
}

/* ---------------- Avatar monogram ---------------- */
export function Avatar({ initials, size = 40, className }: { initials: string; size?: number; className?: string }) {
  return (
    <span
      className={cx(
        "inline-grid place-items-center rounded-full border border-[color:var(--color-line-strong)] bg-coffee-2 font-mono font-bold text-whiskey",
        className,
      )}
      style={{ width: size, height: size, fontSize: size * 0.36, letterSpacing: "0.02em" }}
    >
      {initials}
    </span>
  );
}

/* ---------------- Condition pill ---------------- */
const CONDITION_STYLE: Record<Condition, string> = {
  Excellent: "text-[#113047] border-[#113047]/30 bg-[#113047]/8 font-medium",
  Good: "text-[#6d120b] border-[#6d120b]/30 bg-[#6d120b]/8 font-medium",
  Fair: "text-[#b02a29] border-[#b02a29]/30 bg-[#b02a29]/8 font-medium",
};
export function ConditionPill({ condition }: { condition: Condition }) {
  return (
    <span className={cx("rounded-full border px-2.5 py-0.5 text-xs", CONDITION_STYLE[condition])}>
      {condition}
    </span>
  );
}

/* ---------------- Lifecycle state badge ---------------- */
export function stateColor(state: ExchangeState, overdue = false): "custody" | "overdue" | "settled" | "neutral" {
  if (overdue || state === "ReturnDue") return "overdue";
  if (state === "Handover" || state === "Borrowed") return "custody";
  if (state === "Settlement" || state === "Rated") return "settled";
  return "neutral";
}
const STATE_LABEL: Record<ExchangeState, string> = {
  Requested: "Requested",
  Accepted: "Accepted",
  Handover: "At handover",
  Borrowed: "In custody",
  ReturnDue: "Return due",
  Returned: "Returned",
  Inspection: "In inspection",
  Settlement: "Settled",
  Rated: "Rated",
};
export function StateBadge({ state, overdue = false }: { state: ExchangeState; overdue?: boolean }) {
  const c = stateColor(state, overdue);
  const map = {
    custody: "text-whiskey border-whiskey/45 bg-whiskey/10 font-medium",
    overdue: "text-[#b02a29] border-[#b02a29]/45 bg-[#b02a29]/10 font-medium",
    settled: "text-champagne border-champagne/40 bg-champagne/10 font-medium",
    neutral: "text-champagne/70 border-[color:var(--color-line-strong)] bg-champagne/5",
  }[c];
  return (
    <span className={cx("inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs", map)}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: "currentColor" }} />
      {overdue && state !== "ReturnDue" ? "Overdue" : STATE_LABEL[state]}
    </span>
  );
}

/* ---------------- Trust meter ---------------- */
export function TrustMeter({ score }: { score: number }) {
  const color = score >= 85 ? "var(--color-champagne)" : score >= 65 ? "var(--color-whiskey)" : "var(--color-honey)";
  return (
    <div className="w-full">
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-champagne/10">
        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${score}%`, background: color }} />
      </div>
    </div>
  );
}

/* ---------------- Section reveal wrapper ---------------- */
export function Reveal({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <div className={cx("io", className)} style={{ transitionDelay: `${delay}ms` }} data-io>
      {children}
    </div>
  );
}
