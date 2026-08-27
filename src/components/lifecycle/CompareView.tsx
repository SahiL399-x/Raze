"use client";

import type { ConditionRecord } from "@/lib/types";
import { cx } from "@/lib/util";

function Panel({ label, rec, other }: { label: string; rec: ConditionRecord | null; other: ConditionRecord | null }) {
  return (
    <div className="flex-1">
      <div className="mb-2 flex items-center justify-between">
        <p className="stamp">{label}</p>
        {rec && <span className="tnum text-xs text-champagne/50">{rec.rating}/5</span>}
      </div>
      {rec ? (
        <>
          <div className="relative h-40 w-full overflow-hidden rounded-xl border border-[color:var(--color-line-strong)]" style={{ background: rec.photoSwatch }}>
            <span className="absolute inset-0 grid place-items-center text-[0.65rem] uppercase tracking-widest text-champagne/40">
              {label} photo
            </span>
          </div>
          <ul className="mt-3 space-y-1.5">
            {Object.entries(rec.checklist).map(([k, ok]) => {
              const changed = other && other[k as keyof typeof other] === undefined ? false : other && (other.checklist as Record<string, boolean>)[k] !== ok;
              return (
                <li key={k} className={cx("flex items-center gap-2 text-xs", ok ? "text-champagne/70" : "text-overdue")}>
                  {ok ? (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" className="text-settled"><path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  ) : (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg>
                  )}
                  <span className={cx(changed && "font-semibold")}>{k}</span>
                  {changed && <span className="ml-auto rounded bg-overdue/15 px-1.5 text-[0.6rem] text-overdue">changed</span>}
                </li>
              );
            })}
          </ul>
          {rec.notes && <p className="mt-3 rounded-lg border border-[color:var(--color-line)] bg-balsamico/40 p-2.5 text-xs italic text-champagne/60">“{rec.notes}”</p>}
        </>
      ) : (
        <div className="grid h-40 place-items-center rounded-xl border border-dashed border-[color:var(--color-line)] text-xs text-champagne/35">
          Not recorded yet
        </div>
      )}
    </div>
  );
}

export default function CompareView({
  before,
  after,
}: {
  before: ConditionRecord | null;
  after: ConditionRecord | null;
}) {
  return (
    <div className="flex flex-col gap-6 sm:flex-row">
      <Panel label="Before" rec={before} other={after} />
      <div className="hidden w-px shrink-0 bg-[color:var(--color-line-strong)] sm:block" />
      <Panel label="After" rec={after} other={before} />
    </div>
  );
}
