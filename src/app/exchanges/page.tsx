"use client";

import { useState } from "react";
import { useStore } from "@/store/useStore";
import ExchangeRow from "@/components/ExchangeRow";
import { Stamp } from "@/components/ui";
import { cx } from "@/lib/util";

const TABS = [
  { key: "all", label: "All" },
  { key: "borrowing", label: "I'm borrowing" },
  { key: "lending", label: "I'm lending" },
] as const;

const ACTIVE = new Set(["Requested", "Accepted", "Handover", "Borrowed", "ReturnDue", "Returned", "Inspection"]);

export default function ExchangesPage() {
  const exchanges = useStore((s) => s.exchanges);
  const currentUserId = useStore((s) => s.currentUserId);
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("all");

  let list = exchanges;
  if (tab === "borrowing") list = exchanges.filter((e) => e.borrowerId === currentUserId);
  if (tab === "lending") list = exchanges.filter((e) => e.ownerId === currentUserId);

  const active = list.filter((e) => ACTIVE.has(e.state));
  const past = list.filter((e) => !ACTIVE.has(e.state));

  return (
    <div className="mx-auto max-w-[1000px] px-5 py-10 lg:px-8">
      <Stamp>Custody ledger</Stamp>
      <h1 className="mt-2 font-display text-5xl leading-none text-champagne md:text-6xl">Your exchanges</h1>
      <p className="mt-3 max-w-lg text-champagne/55">
        Every borrow, tracked from request to rating. Advance the demo clock in the header to trigger overdue returns.
      </p>

      <div className="mt-6 flex items-center gap-1.5">
        {TABS.map((t) => (
          <button
            key={t.key}
            data-cursor
            onClick={() => setTab(t.key)}
            className={cx(
              "rounded-full border px-4 py-1.5 text-sm transition-colors",
              tab === t.key ? "border-whiskey bg-whiskey/10 text-whiskey" : "border-[color:var(--color-line)] text-champagne/55 hover:text-champagne",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-8 space-y-8">
        <div>
          <p className="mb-3 text-xs uppercase tracking-widest text-champagne/40">Active · {active.length}</p>
          <div className="space-y-3">
            {active.length ? (
              active.map((e, i) => <ExchangeRow key={e.id} exchange={e} index={i} />)
            ) : (
              <p className="rounded-2xl border border-dashed border-[color:var(--color-line)] p-10 text-center text-sm text-champagne/40">
                No active exchanges. Browse the shelves to borrow something.
              </p>
            )}
          </div>
        </div>

        {past.length > 0 && (
          <div>
            <p className="mb-3 text-xs uppercase tracking-widest text-champagne/40">Past · {past.length}</p>
            <div className="space-y-3">
              {past.map((e, i) => <ExchangeRow key={e.id} exchange={e} index={i} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
