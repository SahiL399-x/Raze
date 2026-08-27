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
      <div className="mb-5 flex items-center justify-between">
        <p className="stamp">Custody timeline</p>
        {(exchange.conditionBefore || exchange.conditionAfter) && onOpenCompare && (
          <button onClick={onOpenCompare} className="text-xs font-semibold text-whiskey hover:underline">
            Compare condition →
          </button>
        )}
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
