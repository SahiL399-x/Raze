"use client";

import Image from "next/image";
import type { Exchange, Resource, ExchangeState } from "@/lib/types";
import { clockLabel, cx } from "@/lib/util";

const ORDER: (ExchangeState | "Available")[] = [
  "Available",
  "Requested",
  "Accepted",
  "Handover",
  "Borrowed",
  "ReturnDue",
  "Returned",
  "Inspection",
  "Settlement",
  "Rated",
];

// The 10 custody nodes collapse into 4 user-facing steps.
const MACRO_STEPS: { n: number; label: string }[] = [
  { n: 1, label: "Request" },
  { n: 2, label: "Approve & Hand over" },
  { n: 3, label: "Return" },
  { n: 4, label: "Settle & Rate" },
];

// Single source of truth: maps an ExchangeState to the active step number (1–4),
// i.e. the step whose action is currently pending. 5 means all four steps are
// complete (terminal "Rated" state). Used by both the macro strip here and the
// action panel in the exchange detail page so their step labels always agree.
export function activeStepOf(state: ExchangeState): number {
  switch (state) {
    case "Requested":
    case "Accepted":
      return 2;
    case "Handover":
    case "Borrowed":
    case "ReturnDue":
      return 3;
    case "Returned":
    case "Inspection":
    case "Settlement":
      return 4;
    case "Rated":
    default:
      return 5;
  }
}

const LABELS: Record<string, string> = {
  Available: "Available",
  Requested: "Requested",
  Accepted: "Accepted",
  Handover: "Handover",
  Borrowed: "In custody",
  ReturnDue: "Return due",
  Returned: "Returned",
  Inspection: "Inspection",
  Settlement: "Settlement",
  Rated: "Rated",
};

interface NodeData {
  key: string;
  label: string;
  at: number | null;
  status: "done" | "current" | "todo";
  tone: "custody" | "overdue" | "settled" | "base";
  thumb?: { swatch: string; image?: string; caption: string } | null;
}

export default function LifecycleTracker({
  exchange,
  resource,
  overdue,
  onOpenCompare,
}: {
  exchange: Exchange;
  resource: Resource;
  overdue: boolean;
  onOpenCompare?: () => void;
}) {
  const currentIndex = ORDER.indexOf(exchange.state);
  const activeStep = activeStepOf(exchange.state);
  const timeAt = (k: string) => exchange.timeline.find((t) => t.state === k)?.at ?? null;

  const nodes: NodeData[] = ORDER.map((key, i) => {
    const status: NodeData["status"] = i < currentIndex ? "done" : i === currentIndex ? "current" : "todo";
    let tone: NodeData["tone"] = "base";
    if ((key === "Borrowed" || key === "ReturnDue") && overdue) tone = "overdue";
    else if (key === "Handover" || key === "Borrowed") tone = "custody";
    else if (key === "Settlement" || key === "Rated") tone = "settled";

    let thumb: NodeData["thumb"] = null;
    if (key === "Handover" && exchange.conditionBefore)
      thumb = { swatch: exchange.conditionBefore.photoSwatch, image: resource.image || undefined, caption: "Before" };
    if (key === "Returned" && exchange.conditionAfter)
      thumb = { swatch: exchange.conditionAfter.photoSwatch, image: resource.image || undefined, caption: "After" };

    return { key, label: LABELS[key], at: key === "Available" ? exchange.timeline[0]?.at ?? null : timeAt(key), status, tone, thumb };
  });

  const toneColor = (tone: NodeData["tone"]) =>
    tone === "overdue" ? "#b02a29" : tone === "settled" ? "#113047" : tone === "custody" ? "#b02a29" : "#b02a29";

  return (
    <div className="tag-card overflow-hidden p-6">
      <div className="mb-4 flex items-center justify-between">
        <p className="stamp">Custody timeline</p>
        {(exchange.conditionBefore || exchange.conditionAfter) && onOpenCompare && (
          <button onClick={onOpenCompare} className="text-xs font-semibold text-whiskey hover:underline">
            Compare condition →
          </button>
        )}
      </div>

      {/* ---------- 4-step macro strip ---------- */}
      <div className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {MACRO_STEPS.map((st) => {
          const state = st.n < activeStep ? "done" : st.n === activeStep ? "active" : "todo";
          return (
            <div
              key={st.n}
              className={cx(
                "rounded-lg border px-3 py-2 transition-colors",
                state === "active"
                  ? "border-whiskey bg-whiskey/8"
                  : state === "done"
                    ? "border-[color:var(--color-line-strong)] bg-coffee-2"
                    : "border-[color:var(--color-line)] bg-transparent",
              )}
            >
              <div className="flex items-center gap-2">
                <span
                  className={cx(
                    "tnum grid h-5 w-5 shrink-0 place-items-center rounded-full text-[0.62rem] font-bold",
                    state === "active"
                      ? "bg-whiskey text-[#f6f0d8]"
                      : state === "done"
                        ? "bg-champagne text-[#f6f0d8]"
                        : "border border-[color:var(--color-line-strong)] text-champagne/45",
                  )}
                >
                  {st.n}
                </span>
                <span
                  className={cx(
                    "truncate text-[0.7rem] font-semibold uppercase tracking-wide leading-tight",
                    state === "active"
                      ? "text-whiskey"
                      : state === "done"
                        ? "text-champagne"
                        : "text-champagne/45",
                  )}
                >
                  {st.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* ---------- horizontal (md+) ---------- */}
      <div className="hidden overflow-x-auto pb-2 md:block">
        <div className="flex min-w-[880px] items-start">
          {nodes.map((n, i) => (
            <div key={n.key} className="flex flex-1 flex-col items-center">
              {/* thumb hanging above handover/return */}
              <div className="mb-2 h-14">
                {n.thumb && (
                  <button
                    onClick={onOpenCompare}
                    className="group relative block h-14 w-12 -rotate-3 overflow-hidden rounded-md border border-[color:var(--color-line-strong)] bg-coffee-2 transition-transform hover:-translate-y-1 hover:rotate-0"
                    title={`${n.thumb.caption} condition photo`}
                  >
                    {n.thumb.image ? (
                      <Image src={n.thumb.image} alt="" fill sizes="48px" className="object-contain p-1" />
                    ) : (
                      <span className="absolute inset-0" style={{ background: n.thumb.swatch }} />
                    )}
                    <span className="absolute inset-x-0 bottom-0 bg-white/90 text-center text-[0.5rem] font-bold uppercase tracking-wider text-champagne">
                      {n.thumb.caption}
                    </span>
                  </button>
                )}
              </div>

              {/* connector + node */}
              <div className="relative flex w-full items-center justify-center">
                {i > 0 && (
                  <span
                    className="absolute right-1/2 top-1/2 h-[2px] w-full -translate-y-1/2"
                    style={{ background: nodes[i].status === "todo" ? "var(--color-line)" : toneColor(nodes[i - 1].tone) }}
                  />
                )}
                <NodeDot n={n} color={toneColor(n.tone)} />
              </div>

              {/* label */}
              <p
                className={cx(
                  "mt-2 text-center text-xs font-medium leading-tight",
                  n.status === "current" ? "text-whiskey font-bold" : n.status === "done" ? "text-champagne font-semibold" : "text-champagne/50",
                )}
              >
                {n.label}
              </p>
              {n.at && <p className="tnum text-[0.65rem] text-champagne/60 font-medium">{clockLabel(n.at)}</p>}
            </div>
          ))}
        </div>
      </div>

      {/* ---------- vertical (sm) ---------- */}
      <div className="space-y-4 md:hidden">
        {nodes.map((n, i) => (
          <div key={n.key} className="flex items-start gap-3">
            <div className="relative flex flex-col items-center">
              <NodeDot n={n} color={toneColor(n.tone)} small />
              {i < nodes.length - 1 && (
                <span
                  className="mt-1 h-8 w-[2px]"
                  style={{ background: nodes[i + 1].status === "todo" ? "var(--color-line)" : toneColor(n.tone) }}
                />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between">
                <p className={cx("text-sm", n.status === "current" ? "text-whiskey font-bold" : n.status === "done" ? "text-champagne font-semibold" : "text-champagne/50")}>
                  {n.label}
                </p>
                {n.thumb && (
                  <button onClick={onOpenCompare} className="text-xs font-medium text-whiskey underline">
                    {n.thumb.caption} photo
                  </button>
                )}
              </div>
              {n.at && <p className="tnum text-[0.65rem] text-champagne/60 font-medium">{clockLabel(n.at)}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function NodeDot({ n, color, small = false }: { n: NodeData; color: string; small?: boolean }) {
  const size = small ? 22 : 30;
  if (n.status === "todo") {
    return (
      <span
        className="relative z-10 grid place-items-center rounded-full border-2 bg-coffee-2"
        style={{ width: size, height: size, borderColor: "var(--color-line-strong)" }}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-champagne/35" />
      </span>
    );
  }
  if (n.status === "current") {
    return (
      <span className="relative z-10 grid place-items-center rounded-full" style={{ width: size, height: size }}>
        <span className="absolute inset-0 animate-ping rounded-full opacity-40" style={{ background: color }} />
        <span className="relative grid h-full w-full place-items-center rounded-full border-2 bg-coffee-2" style={{ borderColor: color }}>
          <span className="rounded-full" style={{ width: size * 0.42, height: size * 0.42, background: color }} />
        </span>
      </span>
    );
  }
  return (
    <span className="relative z-10 grid place-items-center rounded-full" style={{ width: size, height: size, background: color }}>
      <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24" fill="none">
        <path d="M5 13l4 4L19 7" stroke="#f6f0d8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}
