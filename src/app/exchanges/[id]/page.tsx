"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { useStore } from "@/store/useStore";
import { clockLabel, inr, cx } from "@/lib/util";
import type { ConditionRecord } from "@/lib/types";
import { Button, Stamp, Avatar, StateBadge } from "@/components/ui";
import LifecycleTracker from "@/components/lifecycle/LifecycleTracker";
import ConditionForm from "@/components/lifecycle/ConditionForm";
import CompareView from "@/components/lifecycle/CompareView";
import SettlementReceipt from "@/components/lifecycle/SettlementReceipt";
import DisputePanel from "@/components/lifecycle/DisputePanel";
import RatePanel from "@/components/lifecycle/RatePanel";
import AiDamageAssessment from "@/components/lifecycle/AiDamageAssessment";
import Modal from "@/components/Modal";

export default function ExchangeDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const exchange = useStore((s) => s.exchanges.find((e) => e.id === id));
  const getResource = useStore((s) => s.getResource);
  const getUser = useStore((s) => s.getUser);
  const now = useStore((s) => s.now());
  const role = useStore((s) => s.role);
  const acceptExchange = useStore((s) => s.acceptExchange);
  const handover = useStore((s) => s.handover);
  const returnResource = useStore((s) => s.returnResource);
  const inspect = useStore((s) => s.inspect);
  const settle = useStore((s) => s.settle);

  const [form, setForm] = useState<"before" | "after" | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);

  if (!exchange) {
    return (
      <div className="mx-auto max-w-lg px-5 py-32 text-center">
        <p className="font-display text-4xl text-champagne">Exchange not found</p>
        <Button href="/exchanges" className="mt-6">All exchanges</Button>
      </div>
    );
  }

  const resource = getResource(exchange.resourceId)!;
  const owner = getUser(exchange.ownerId)!;
  const borrower = getUser(exchange.borrowerId)!;
  const overdue = (exchange.state === "Borrowed" || exchange.state === "ReturnDue") && now > exchange.duration.to;
  const hasAfter = !!exchange.conditionAfter;

  function submitCondition(rec: ConditionRecord) {
    if (form === "before") handover(exchange!.id, rec);
    if (form === "after") returnResource(exchange!.id, rec);
    setForm(null);
  }

  // ---- role-aware next action ----
  const s = exchange.state;
  let action: { label: string; actor: string; run?: () => void; opens?: "before" | "after" } | null = null;
  if (s === "Requested") action = { label: "Accept request", actor: "owner", run: () => acceptExchange(exchange.id) };
  else if (s === "Accepted") action = { label: "Hand over", actor: "owner", opens: "before" };
  else if (s === "Borrowed" || s === "ReturnDue") action = { label: "Confirm return", actor: "borrower", opens: "after" };
  else if (s === "Returned") action = { label: "Inspect return", actor: "owner", run: () => inspect(exchange.id) };
  else if (s === "Inspection") action = { label: "Compute settlement", actor: "owner", run: () => settle(exchange.id) };

  const roleMatchesActor = action ? role === action.actor : false;

  return (
    <div className="mx-auto max-w-[1100px] px-5 py-8 lg:px-8">
      <a href="/exchanges" className="text-xs text-champagne/70 hover:text-whiskey font-medium transition-colors">← All exchanges</a>

      {/* header */}
      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <Stamp>Exchange #{exchange.id.toUpperCase()}</Stamp>
          <h1 className="mt-2 font-display text-4xl leading-none text-champagne md:text-5xl">{resource.title}</h1>
          <div className="mt-3 flex items-center gap-3 text-sm text-champagne/75">
            <span className="flex items-center gap-1.5"><Avatar initials={owner.avatar} size={24} /> {owner.name}</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="text-whiskey"><path d="M4 12h16M14 6l6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <span className="flex items-center gap-1.5"><Avatar initials={borrower.avatar} size={24} /> {borrower.name}</span>
          </div>
        </div>
        <div className="text-right">
          <StateBadge state={exchange.state} overdue={overdue} />
          <p className="mt-2 text-xs text-champagne/70">Return by <span className="tnum font-medium text-champagne">{clockLabel(exchange.duration.to)}</span></p>
          {overdue && <p className="tnum mt-0.5 text-xs font-bold text-whiskey">Overdue now</p>}
        </div>
      </div>

      {/* tracker */}
      <div className="mt-8">
        <LifecycleTracker exchange={exchange} resource={resource} overdue={overdue} onOpenCompare={() => setCompareOpen(true)} />
      </div>

      {/* action + summary */}
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
        <div className="space-y-6">
          {/* next action */}
          {action && (
            <div className="tag-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <Stamp>Next step</Stamp>
                  <p className="mt-2 text-lg text-champagne font-medium">
                    {action.label}
                    <span className="ml-2 rounded-full border border-[color:var(--color-line-strong)] bg-coffee-2 px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-wider text-champagne/80">
                      {action.actor} action
                    </span>
                  </p>
                  {!roleMatchesActor && (
                    <p className="mt-1 text-xs text-champagne/70">
                      Switch to the <b className="text-whiskey">{action.actor}</b> role in the header to perform this — or continue anyway.
                    </p>
                  )}
                </div>
                <Button size="lg" onClick={() => (action!.opens ? setForm(action!.opens) : action!.run?.())}>
                  {action.label} →
                </Button>
              </div>
            </div>
          )}
          {s === "Settlement" && <RatePanel exchange={exchange} />}
          {s === "Rated" && (
            <div className="tag-card flex items-center gap-3 p-6 text-settled">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
              <p>Exchange complete — resource returned to circulation.</p>
            </div>
          )}

          {/* condition compare (inline once both exist) */}
          {(exchange.conditionBefore || exchange.conditionAfter) && (
            <div className="tag-card p-6">
              <div className="mb-4 flex items-center justify-between">
                <Stamp>Condition · before vs after</Stamp>
              </div>
              <CompareView before={exchange.conditionBefore} after={exchange.conditionAfter} />
              <AiDamageAssessment exchange={exchange} resource={resource} />
            </div>
          )}

          {/* settlement */}
          {exchange.settlement && <SettlementReceipt exchange={exchange} settlement={exchange.settlement} />}

          {/* dispute */}
          <DisputePanel
            exchange={exchange}
            canRaise={hasAfter && (exchange.state === "Returned" || exchange.state === "Inspection" || exchange.state === "Settlement")}
          />
        </div>

        {/* right — facts + log */}
        <div className="space-y-6">
          <div className="tag-card p-5">
            <Stamp>Transaction</Stamp>
            <div className="mt-3 space-y-2 text-sm">
              <Fact label="Borrowing charge" value={inr(exchange.charges.borrowingCharge)} />
              <Fact label="Platform fee" value={inr(exchange.charges.platformFee)} />
              <Fact label="Deposit" value={inr(exchange.charges.deposit)} />
              <div className="my-1 h-px bg-[color:var(--color-line)]" />
              <Fact label="Paid total" value={inr(exchange.charges.total)} strong />
            </div>
          </div>

          <div className="tag-card p-5">
            <Stamp>Timeline</Stamp>
            <ol className="mt-3 space-y-3">
              {[...exchange.timeline].reverse().map((t, i) => (
                <li key={i} className="relative pl-4">
                  <span className="absolute left-0 top-1.5 h-1.5 w-1.5 rounded-full bg-whiskey" />
                  <p className="text-sm text-champagne/80">{t.note}</p>
                  <p className="tnum text-[0.65rem] text-champagne/35">{clockLabel(t.at)}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      {/* condition capture modal */}
      <Modal open={form !== null} onClose={() => setForm(null)} title={form === "before" ? "Hand over — log condition" : "Confirm return — log condition"}>
        {form && <ConditionForm resource={resource} phase={form} onSubmit={submitCondition} />}
      </Modal>

      {/* compare modal */}
      <Modal open={compareOpen} onClose={() => setCompareOpen(false)} title="Condition — before vs after" wide>
        <CompareView before={exchange.conditionBefore} after={exchange.conditionAfter} />
      </Modal>
    </div>
  );
}

function Fact({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-champagne/55">{label}</span>
      <span className={cx("tnum", strong ? "text-whiskey" : "text-champagne")}>{value}</span>
    </div>
  );
}
