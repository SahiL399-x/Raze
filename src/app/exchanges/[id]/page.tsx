"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useStore } from "@/store/useStore";
import { clockLabel, inr, cx } from "@/lib/util";
import type { ConditionRecord, Exchange, Resource } from "@/lib/types";
import { computeSettlement } from "@/lib/settlement";
import { Button, Stamp, Avatar, StateBadge } from "@/components/ui";
import LifecycleTracker, { activeStepOf } from "@/components/lifecycle/LifecycleTracker";
import ConditionForm from "@/components/lifecycle/ConditionForm";
import CompareView from "@/components/lifecycle/CompareView";
import SettlementReceipt from "@/components/lifecycle/SettlementReceipt";
import DisputePanel from "@/components/lifecycle/DisputePanel";
import RatePanel from "@/components/lifecycle/RatePanel";
import AiDamageAssessment from "@/components/lifecycle/AiDamageAssessment";
import Modal from "@/components/Modal";
import { useRequireAuth } from "@/lib/useRequireAuth";

// The user-facing action (one per party turn) derived from the 9-state machine.
type Step = {
  step: number; // 1..4
  actorId: string;
  actorRole: "borrower" | "lender";
  label: string;
  kind: "before" | "after" | "settleRate" | "rate";
  // the verb phrase used in the other party's waiting panel, e.g. "approve & hand over"
  waitingVerb: string;
};

function deriveStep(exchange: Exchange): Step | null {
  const { state, ownerId, borrowerId } = exchange;
  switch (state) {
    case "Requested":
      return { step: 2, actorId: ownerId, actorRole: "lender", label: "Approve & hand over", kind: "before", waitingVerb: "approve & hand over" };
    case "Accepted":
      return { step: 2, actorId: ownerId, actorRole: "lender", label: "Hand over", kind: "before", waitingVerb: "hand over the item" };
    case "Borrowed":
    case "ReturnDue":
      return { step: 3, actorId: borrowerId, actorRole: "borrower", label: "Return item", kind: "after", waitingVerb: "return the item" };
    case "Returned":
    case "Inspection":
      return { step: 4, actorId: ownerId, actorRole: "lender", label: "Settle & rate", kind: "settleRate", waitingVerb: "settle & rate" };
    case "Settlement":
      return { step: 4, actorId: ownerId, actorRole: "lender", label: "Rate & close", kind: "rate", waitingVerb: "rate & close" };
    default:
      return null; // Rated → complete
  }
}

export default function ExchangeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const exchange = useStore((s) => s.exchanges.find((e) => e.id === id));
  const getResource = useStore((s) => s.getResource);
  const getUser = useStore((s) => s.getUser);
  const now = useStore((s) => s.now());
  const currentUserId = useStore((s) => s.currentUserId);
  const hydrated = useStore((s) => s.hydrated);
  const approveAndHandover = useStore((s) => s.approveAndHandover);
  const returnResource = useStore((s) => s.returnResource);
  const cancelExchange = useStore((s) => s.cancelExchange);
  const requireAuth = useRequireAuth();

  const [form, setForm] = useState<"before" | "after" | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);

  const isGuest = currentUserId === "";

  // Guests have no seat at this table — bounce to login rather than showing a
  // dead action panel.
  useEffect(() => {
    if (hydrated && isGuest) requireAuth();
  }, [hydrated, isGuest, requireAuth]);

  if (!exchange) {
    return (
      <div className="mx-auto max-w-lg px-5 py-32 text-center">
        <p className="font-display text-4xl text-champagne">Exchange not found</p>
        <p className="mt-2 text-sm text-champagne/60">It may have been cancelled.</p>
        <Button href="/exchanges" className="mt-6">All exchanges</Button>
      </div>
    );
  }

  if (isGuest) return null;

  const resource = getResource(exchange.resourceId)!;
  const owner = getUser(exchange.ownerId)!;
  const borrower = getUser(exchange.borrowerId)!;
  const overdue = (exchange.state === "Borrowed" || exchange.state === "ReturnDue") && now > exchange.duration.to;
  const hasAfter = !!exchange.conditionAfter;

  const step = deriveStep(exchange);
  // Displayed step number comes from the shared single source of truth so the
  // action panel and the macro strip in LifecycleTracker never disagree.
  const displayStep = Math.min(activeStepOf(exchange.state), 4);
  const actor = step ? getUser(step.actorId) : undefined;
  const isParticipant = currentUserId === exchange.ownerId || currentUserId === exchange.borrowerId;
  const isActor = step ? currentUserId === step.actorId : false;
  const canCancel = (exchange.state === "Requested" || exchange.state === "Accepted") && isParticipant;

  function submitCondition(rec: ConditionRecord) {
    if (form === "before") approveAndHandover(exchange!.id, rec);
    if (form === "after") returnResource(exchange!.id, rec);
    setForm(null);
  }

  function startAction() {
    if (!step) return;
    if (isGuest && !requireAuth()) return; // route guests through login first
    if (step.kind === "before") setForm("before");
    else if (step.kind === "after") setForm("after");
    // settleRate / rate render inline panels below — no modal to open
  }

  function handleCancel() {
    if (isGuest && !requireAuth()) return;
    if (!confirmCancel) {
      setConfirmCancel(true);
      return;
    }
    cancelExchange(exchange!.id);
    router.push("/exchanges");
  }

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
          {/* next action — step N of 4, identity-gated */}
          {step && (
            <div className="tag-card p-6">
              <div className="flex items-center justify-between gap-3">
                <Stamp>Step {displayStep} of 4 · {step.actorRole} action</Stamp>
                <span className="tnum text-[0.7rem] font-semibold text-champagne/50">{displayStep}/4</span>
              </div>
              <p className="mt-2 text-lg font-medium text-champagne">{step.label}</p>

              {isActor ? (
                <>
                  {/* actor is the logged-in user — show the real controls */}
                  {step.kind === "settleRate" && (
                    <SettleRatePanel exchange={exchange} resource={resource} now={now} />
                  )}
                  {step.kind === "rate" && <RatePanel exchange={exchange} />}
                  {(step.kind === "before" || step.kind === "after") && (
                    <div className="mt-4">
                      <Button size="lg" onClick={startAction}>{step.label} →</Button>
                    </div>
                  )}
                </>
              ) : isParticipant ? (
                <WaitingPanel actorName={actor?.name ?? "the other party"} verb={step.waitingVerb} />
              ) : (
                <div className="mt-4 rounded-xl border border-[color:var(--color-line-strong)] bg-coffee-2 p-4">
                  <p className="text-sm text-champagne/70">You&rsquo;re not part of this exchange.</p>
                </div>
              )}

              {canCancel && (
                <div className="mt-5 border-t border-[color:var(--color-line)] pt-4">
                  {confirmCancel ? (
                    <div className="flex flex-wrap items-center gap-3">
                      <p className="text-sm text-champagne/70">Cancel this request? Money will be refunded.</p>
                      <Button size="sm" variant="outline" className="!border-[#b02a29]/40 !text-[#b02a29] hover:!border-[#b02a29]" onClick={handleCancel}>
                        Yes, cancel
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setConfirmCancel(false)}>
                        Never mind
                      </Button>
                    </div>
                  ) : (
                    <button
                      onClick={handleCancel}
                      className="text-xs font-medium text-champagne/45 underline-offset-2 transition-colors hover:text-[#b02a29] hover:underline"
                    >
                      Cancel request
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {!step && (
            <div className="tag-card flex items-center gap-3 p-6 text-settled">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
              <p>Exchange complete — all four steps done, resource returned to circulation.</p>
            </div>
          )}

          {/* condition compare (inline once either exists) */}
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
      <Modal open={form !== null} onClose={() => setForm(null)} title={form === "before" ? "Approve & hand over — log condition" : "Return item — log condition"}>
        {form && <ConditionForm resource={resource} phase={form} onSubmit={submitCondition} />}
      </Modal>

      {/* compare modal */}
      <Modal open={compareOpen} onClose={() => setCompareOpen(false)} title="Condition — before vs after" wide>
        <CompareView before={exchange.conditionBefore} after={exchange.conditionAfter} />
      </Modal>
    </div>
  );
}

// Step 4 combined panel: settlement preview + both ratings + one confirm → settleAndRate.
function SettleRatePanel({ exchange, resource, now }: { exchange: Exchange; resource: Resource; now: number }) {
  const graceHours = useStore((s) => s.config.lateFeeGraceHours);
  const settleAndRate = useStore((s) => s.settleAndRate);
  const getUser = useStore((s) => s.getUser);
  const owner = getUser(exchange.ownerId)!;
  const borrower = getUser(exchange.borrowerId)!;
  const [toBorrower, setToBorrower] = useState(5);
  const [toOwner, setToOwner] = useState(5);

  const preview = computeSettlement(exchange, resource, now, graceHours);

  return (
    <div className="mt-4 space-y-5">
      {/* settlement preview */}
      <div className="rounded-xl border border-[color:var(--color-line)] bg-coffee-2 p-4">
        <p className="text-[0.65rem] font-medium uppercase tracking-widest text-champagne/60">Settlement preview</p>
        <div className="mt-3 space-y-2 text-sm">
          <Fact label={`Late fee${preview.lateHours ? ` · ${preview.lateHours}h` : ""}`} value={inr(preview.lateFee)} />
          <Fact label="Damage deduction" value={inr(preview.damageDeduction)} />
          <Fact label="Deposit refunded" value={inr(preview.depositRefunded)} />
          <div className="my-1 h-px bg-[color:var(--color-line)]" />
          <Fact label="Net to owner" value={inr(preview.netToOwner)} strong />
        </div>
      </div>

      {/* ratings */}
      <div className="grid gap-4 sm:grid-cols-2">
        <RateCard label="Borrower" name={borrower.name} avatar={borrower.avatar} value={toBorrower} onChange={setToBorrower} />
        <RateCard label="Owner" name={owner.name} avatar={owner.avatar} value={toOwner} onChange={setToOwner} />
      </div>

      <Button
        className="w-full"
        onClick={() => settleAndRate(exchange.id, { ownerToBorrower: toBorrower, borrowerToOwner: toOwner })}
      >
        Settle &amp; rate → close exchange
      </Button>
    </div>
  );
}

function RateCard({
  label,
  name,
  avatar,
  value,
  onChange,
}: {
  label: string;
  name: string;
  avatar: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="rounded-xl border border-[color:var(--color-line)] bg-coffee-2 p-4">
      <div className="flex items-center gap-2">
        <Avatar initials={avatar} size={34} />
        <div>
          <p className="text-[0.65rem] font-medium uppercase tracking-widest text-champagne/60">{label}</p>
          <p className="text-sm font-semibold text-champagne">{name}</p>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((v) => (
          <button
            key={v}
            onClick={() => onChange(v)}
            className={cx("text-2xl leading-none transition-transform hover:scale-110", v <= value ? "text-whiskey" : "text-champagne/25")}
            aria-label={`${v} star`}
          >
            ★
          </button>
        ))}
      </div>
    </div>
  );
}

// Calm waiting state shown to the non-acting participant while the other
// party's turn is pending in their own tab — no button, just a status.
function WaitingPanel({ actorName, verb }: { actorName: string; verb: string }) {
  return (
    <div className="mt-4 flex items-start gap-3 rounded-xl border border-[color:var(--color-line-strong)] bg-coffee-2 p-4">
      <span className="relative mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center" aria-hidden>
        <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-whiskey/50" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-whiskey" />
      </span>
      <div>
        <p className="text-sm text-champagne/80">
          Waiting for <b className="text-whiskey">{actorName}</b> to {verb}…
        </p>
        <p className="mt-1 text-xs text-champagne/50">You&rsquo;ll be notified when their step is done.</p>
      </div>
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
