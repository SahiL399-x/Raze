"use client";

import { useState } from "react";
import Link from "next/link";
import { useStore } from "@/store/useStore";
import { computeImpact } from "@/lib/impact";
import { inr, clockLabel, cx } from "@/lib/util";
import { Button, Stamp, Avatar, StateBadge } from "@/components/ui";
import CountUp from "@/components/CountUp";

const PASSCODE = "circular";

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  if (!authed) return <AdminLogin onPass={() => setAuthed(true)} />;
  return <AdminDashboard />;
}

function AdminLogin({ onPass }: { onPass: () => void }) {
  const [code, setCode] = useState("");
  const [err, setErr] = useState(false);
  return (
    <div className="mx-auto grid min-h-[70vh] max-w-md place-items-center px-5">
      <div className="tag-card w-full p-8">
        <span className="tag-hole -left-1.5 top-10" />
        <div className="grid h-12 w-12 place-items-center rounded-full border border-whiskey/50 text-whiskey">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><rect x="5" y="11" width="14" height="9" rx="2" stroke="currentColor" strokeWidth="1.6" /><path d="M8 11V8a4 4 0 018 0v3" stroke="currentColor" strokeWidth="1.6" /></svg>
        </div>
        <h1 className="mt-5 font-display text-3xl text-champagne">Circulation Desk</h1>
        <p className="mt-1 text-sm text-champagne/70">Administrator access only.</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (code.trim().toLowerCase() === PASSCODE) onPass();
            else setErr(true);
          }}
          className="mt-6"
        >
          <input
            type="password"
            value={code}
            onChange={(e) => { setCode(e.target.value); setErr(false); }}
            placeholder="Passcode"
            className={cx(
              "w-full rounded-xl border bg-white p-3 text-champagne placeholder:text-champagne/45 focus:outline-none",
              err ? "border-whiskey" : "border-[color:var(--color-line-strong)] focus:border-whiskey",
            )}
          />
          {err && <p className="mt-2 text-xs font-medium text-whiskey">Incorrect passcode.</p>}
          <Button type="submit" size="lg" className="mt-4 w-full">Sign in</Button>
        </form>
        <p className="mt-4 rounded-lg border border-[color:var(--color-line-strong)] bg-coffee-2 p-2.5 text-center text-xs text-champagne/70">
          Demo passcode: <span className="tnum font-semibold text-whiskey">circular</span>
        </p>
      </div>
    </div>
  );
}

const TABS = ["Overview", "Approvals", "Resources", "Exchanges", "Overdue", "Disputes", "Members", "Transactions", "Settings"] as const;

function AdminDashboard() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Overview");
  const users = useStore((s) => s.users);
  const resources = useStore((s) => s.resources);
  const exchanges = useStore((s) => s.exchanges);
  const config = useStore((s) => s.config);
  const now = useStore((s) => s.now());
  const getResource = useStore((s) => s.getResource);
  const getUser = useStore((s) => s.getUser);

  const approveResource = useStore((s) => s.approveResource);
  const rejectResource = useStore((s) => s.rejectResource);
  const flagResource = useStore((s) => s.flagResource);
  const suspendUser = useStore((s) => s.suspendUser);
  const resolveDispute = useStore((s) => s.resolveDispute);
  const updateConfig = useStore((s) => s.updateConfig);

  const im = computeImpact(users, resources, exchanges);
  const pending = resources.filter((r) => r.status === "pending_approval");
  const flagged = resources.filter((r) => r.status === "flagged");
  const overdue = exchanges.filter((e) => (e.state === "Borrowed" || e.state === "ReturnDue") && now > e.duration.to);
  const disputes = exchanges.filter((e) => e.dispute);

  return (
    <div className="mx-auto max-w-[1400px] px-5 py-10 lg:px-8">
      <div className="flex items-center justify-between">
        <div>
          <Stamp>Administrator</Stamp>
          <h1 className="mt-2 font-display text-5xl leading-none text-champagne">Circulation Desk</h1>
        </div>
        <span className="hidden rounded-full border border-settled/40 bg-settled/10 px-3 py-1.5 text-xs text-settled sm:block">Signed in</span>
      </div>

      {/* tabs */}
      <div className="mt-6 flex flex-wrap gap-1.5">
        {TABS.map((t) => {
          const badge =
            t === "Approvals" ? pending.length
            : t === "Resources" ? flagged.length
            : t === "Overdue" ? overdue.length
            : t === "Disputes" ? disputes.filter((d) => d.dispute?.status !== "Resolved").length
            : 0;
          return (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cx(
                "flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm transition-colors",
                tab === t ? "border-whiskey bg-whiskey text-[#f6f0d8] font-medium shadow-sm" : "border-[color:var(--color-line-strong)] bg-white/60 text-champagne/75 hover:text-champagne hover:border-whiskey",
              )}
            >
              {t}
              {badge > 0 && <span className="tnum grid h-4 min-w-4 place-items-center rounded-full bg-honey px-1 text-[0.6rem] text-white">{badge}</span>}
            </button>
          );
        })}
      </div>

      <div className="mt-8">
        {/* ---------- OVERVIEW ---------- */}
        {tab === "Overview" && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Kpi value={im.resourcesShared} label="Listed resources" />
            <Kpi value={exchanges.length} label="Total exchanges" />
            <Kpi value={overdue.length} label="Overdue now" tone={overdue.length ? "overdue" : "neutral"} />
            <Kpi value={disputes.filter((d) => d.dispute?.status !== "Resolved").length} label="Open disputes" tone={disputes.length ? "overdue" : "neutral"} />
            <Kpi value={im.platformFeesCollected} format={inr} label="Platform fees collected" tone="settled" />
            <Kpi value={pending.length} label="Awaiting approval" tone={pending.length ? "custody" : "neutral"} />
            <Kpi value={im.activeMembers} label="Active members" />
            <Kpi value={im.onTimeRate * 100} format={(n) => Math.round(n) + "%"} label="On-time returns" tone="settled" />
          </div>
        )}

        {/* ---------- APPROVALS ---------- */}
        {tab === "Approvals" && (
          <Section title="Resources awaiting approval" empty={pending.length === 0} emptyText="Nothing pending. The shelf is clean.">
            {pending.map((r) => (
              <Row key={r.id}>
                <div className="min-w-0 flex-1">
                  <Link href={`/resource/${r.id}`} className="font-serif-face text-champagne hover:text-whiskey">{r.title}</Link>
                  <p className="text-xs text-champagne/45">{r.category} · {getUser(r.ownerId)?.name} · {r.condition}</p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => approveResource(r.id)}>Approve</Button>
                  <Button size="sm" variant="outline" onClick={() => rejectResource(r.id)}>Reject</Button>
                </div>
              </Row>
            ))}
            {flagged.length > 0 && (
              <>
                <p className="mt-6 mb-2 text-xs uppercase tracking-widest text-champagne/40">Flagged · {flagged.length}</p>
                {flagged.map((r) => (
                  <Row key={r.id}>
                    <div className="min-w-0 flex-1">
                      <span className="font-serif-face text-champagne">{r.title}</span>
                      <p className="text-xs text-overdue">Flagged</p>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => flagResource(r.id, false)}>Clear flag</Button>
                  </Row>
                ))}
              </>
            )}
          </Section>
        )}

        {/* ---------- RESOURCES ---------- */}
        {tab === "Resources" && (
          <Section title={`All resources · ${resources.length}`} empty={resources.length === 0}>
            {resources.map((r) => {
              const owner = getUser(r.ownerId);
              return (
                <Row key={r.id}>
                  <div className="min-w-0 flex-1">
                    <Link href={`/resource/${r.id}`} className="font-serif-face text-champagne hover:text-whiskey">{r.title}</Link>
                    <p className="text-xs text-champagne/45">{r.category} · Owner {owner?.name} · {r.condition}</p>
                  </div>
                  <ResourceStatusBadge status={r.status} />
                  <div className="flex gap-2">
                    {r.status === "pending_approval" && (
                      <>
                        <Button size="sm" onClick={() => approveResource(r.id)}>Approve</Button>
                        <Button size="sm" variant="outline" onClick={() => rejectResource(r.id)}>Reject</Button>
                      </>
                    )}
                    {r.status !== "pending_approval" && (
                      <Button size="sm" variant="outline" onClick={() => flagResource(r.id, r.status !== "flagged")}>
                        {r.status === "flagged" ? "Clear flag" : "Flag"}
                      </Button>
                    )}
                  </div>
                </Row>
              );
            })}
          </Section>
        )}

        {/* ---------- EXCHANGES ---------- */}
        {tab === "Exchanges" && (
          <Section title={`All exchanges · ${exchanges.length}`} empty={exchanges.length === 0}>
            {exchanges.map((e) => {
              const r = getResource(e.resourceId);
              const owner = getUser(e.ownerId);
              const borrower = getUser(e.borrowerId);
              const over = (e.state === "Borrowed" || e.state === "ReturnDue") && now > e.duration.to;
              return (
                <Row key={e.id}>
                  <div className="min-w-0 flex-1">
                    <Link href={`/exchanges/${e.id}`} className="font-serif-face text-champagne hover:text-whiskey">{r?.title}</Link>
                    <p className="text-xs text-champagne/45">
                      Owner {owner?.name} → Borrower {borrower?.name} · <span className="tnum">{inr(e.charges.total)}</span>
                      {e.dispute && <span className="text-overdue"> · disputed</span>}
                    </p>
                  </div>
                  <StateBadge state={e.state} overdue={over} />
                </Row>
              );
            })}
          </Section>
        )}

        {/* ---------- OVERDUE ---------- */}
        {tab === "Overdue" && (
          <Section title="Overdue returns" empty={overdue.length === 0} emptyText="No overdue returns. Advance the demo clock to create one.">
            {overdue.map((e) => {
              const r = getResource(e.resourceId);
              const borrower = getUser(e.borrowerId);
              const hrs = Math.ceil((now - e.duration.to) / 3_600_000);
              return (
                <Row key={e.id}>
                  <div className="min-w-0 flex-1">
                    <Link href={`/exchanges/${e.id}`} className="font-serif-face text-champagne hover:text-whiskey">{r?.title}</Link>
                    <p className="text-xs text-champagne/45">{borrower?.name} · due {clockLabel(e.duration.to)}</p>
                  </div>
                  <span className="tnum rounded-full border border-overdue/45 bg-overdue/10 px-3 py-1 text-xs text-overdue">{hrs}h overdue</span>
                </Row>
              );
            })}
          </Section>
        )}

        {/* ---------- DISPUTES ---------- */}
        {tab === "Disputes" && (
          <Section title="Dispute queue" empty={disputes.length === 0} emptyText="No disputes. Trust is holding.">
            {disputes.map((e) => {
              const r = getResource(e.resourceId);
              return (
                <div key={e.id} className="rounded-2xl border border-[color:var(--color-line)] bg-coffee p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <Link href={`/exchanges/${e.id}`} className="font-serif-face text-champagne hover:text-whiskey">{r?.title}</Link>
                      <p className="mt-1 text-sm text-champagne/70">“{e.dispute!.reason}”</p>
                      <p className="mt-1 text-xs text-champagne/40">Raised by {getUser(e.dispute!.raisedBy)?.name}</p>
                    </div>
                    <span className={cx(
                      "shrink-0 rounded-full border px-3 py-1 text-xs",
                      e.dispute!.status === "Resolved" ? "border-settled/45 bg-settled/10 text-settled" : "border-custody/45 bg-custody/10 text-custody",
                    )}>{e.dispute!.status}</span>
                  </div>
                  {e.dispute!.status !== "Resolved" && (
                    <div className="mt-3 flex gap-2">
                      <Button size="sm" onClick={() => resolveDispute(e.id, "Deposit partially deducted; both parties notified.")}>Resolve — split</Button>
                      <Button size="sm" variant="outline" onClick={() => resolveDispute(e.id, "No fault found; deposit refunded in full.")}>Dismiss</Button>
                    </div>
                  )}
                  {e.dispute!.resolution && <p className="mt-3 text-sm text-settled">→ {e.dispute!.resolution}</p>}
                </div>
              );
            })}
          </Section>
        )}

        {/* ---------- MEMBERS ---------- */}
        {tab === "Members" && (
          <Section title="Members" empty={false}>
            {users.map((u) => (
              <Row key={u.id}>
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <Avatar initials={u.avatar} size={38} />
                  <div className="min-w-0">
                    <Link href={`/profile/${u.id}`} className="text-champagne hover:text-whiskey">{u.name}</Link>
                    <p className="text-xs text-champagne/45">{u.department} · {u.year}</p>
                    <p className="text-xs text-champagne/45">
                      Trust <span className="tnum">{u.trustScore}</span> · Rating <span className="tnum">{u.rating.toFixed(1)}</span> · <span className="tnum">{u.disputes}</span> disputes · <span className="tnum">{u.lateReturns}</span> late · Balance <span className="tnum text-champagne/70">{inr(u.balance)}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {u.suspended && <span className="rounded-full border border-overdue/45 bg-overdue/10 px-2 py-0.5 text-[0.65rem] text-overdue">Suspended</span>}
                  <Button size="sm" variant="outline" onClick={() => suspendUser(u.id, !u.suspended)}>
                    {u.suspended ? "Reinstate" : "Suspend"}
                  </Button>
                </div>
              </Row>
            ))}
          </Section>
        )}

        {/* ---------- TRANSACTIONS ---------- */}
        {tab === "Transactions" && (
          <div>
            <div className="mb-4 grid gap-4 sm:grid-cols-3">
              <Kpi value={exchanges.reduce((s, e) => s + e.charges.total, 0)} format={inr} label="Gross transacted" />
              <Kpi value={im.platformFeesCollected} format={inr} label="Platform fees" tone="settled" />
              <Kpi value={exchanges.reduce((s, e) => s + e.charges.deposit, 0)} format={inr} label="Deposits held" tone="custody" />
            </div>
            <Section title="Transaction ledger" empty={false}>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-sm">
                  <thead>
                    <tr className="border-b border-[color:var(--color-line)] text-left text-xs uppercase tracking-wider text-champagne/40">
                      <th className="py-2 font-normal">Exchange</th>
                      <th className="py-2 font-normal">Charge</th>
                      <th className="py-2 font-normal">Platform fee</th>
                      <th className="py-2 font-normal">Deposit</th>
                      <th className="py-2 font-normal">Total</th>
                      <th className="py-2 font-normal">State</th>
                    </tr>
                  </thead>
                  <tbody>
                    {exchanges.map((e) => {
                      const r = getResource(e.resourceId);
                      const over = (e.state === "Borrowed" || e.state === "ReturnDue") && now > e.duration.to;
                      return (
                        <tr key={e.id} className="border-b border-[color:var(--color-line)]/50">
                          <td className="py-2.5">
                            <Link href={`/exchanges/${e.id}`} className="text-champagne hover:text-whiskey">{r?.title}</Link>
                          </td>
                          <td className="tnum py-2.5 text-champagne/70">{inr(e.charges.borrowingCharge)}</td>
                          <td className="tnum py-2.5 text-whiskey">{inr(e.charges.platformFee)}</td>
                          <td className="tnum py-2.5 text-champagne/70">{inr(e.charges.deposit)}</td>
                          <td className="tnum py-2.5 text-champagne">{inr(e.charges.total)}</td>
                          <td className="py-2.5"><StateBadge state={e.state} overdue={over} /></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Section>
          </div>
        )}

        {/* ---------- SETTINGS ---------- */}
        {tab === "Settings" && (
          <Section title="Platform configuration" empty={false}>
            <div className="grid gap-4 sm:grid-cols-3">
              <ConfigField label="Platform fee %" value={config.platformFeePercent} onChange={(v) => updateConfig({ platformFeePercent: v })} />
              <ConfigField label="Minimum platform fee (₹)" value={config.minPlatformFee} onChange={(v) => updateConfig({ minPlatformFee: v })} />
              <ConfigField label="Late-fee grace (hours)" value={config.lateFeeGraceHours} onChange={(v) => updateConfig({ lateFeeGraceHours: v })} />
            </div>
            <p className="mt-4 text-xs text-champagne/45">
              Fee shown on every transaction as <span className="text-champagne/70">Borrowing + Platform Fee + Deposit = Total</span>. Changes apply to new requests immediately.
            </p>
          </Section>
        )}
      </div>
    </div>
  );
}

function Kpi({
  value,
  format,
  label,
  tone = "neutral",
}: {
  value: number;
  format?: (n: number) => string;
  label: string;
  tone?: "neutral" | "overdue" | "settled" | "custody";
}) {
  const color = tone === "overdue" ? "text-overdue" : tone === "settled" ? "text-settled" : tone === "custody" ? "text-custody" : "text-champagne";
  return (
    <div className="tag-card p-5">
      <CountUp value={value} format={format} className={cx("block text-3xl", color)} />
      <p className="mt-1 text-xs text-champagne/45">{label}</p>
    </div>
  );
}

function Section({ title, children, empty, emptyText }: { title: string; children: React.ReactNode; empty: boolean; emptyText?: string }) {
  return (
    <div>
      <Stamp>{title}</Stamp>
      <div className="mt-4 space-y-3">
        {empty ? (
          <p className="rounded-2xl border border-dashed border-[color:var(--color-line)] p-10 text-center text-sm text-champagne/40">{emptyText}</p>
        ) : (
          children
        )}
      </div>
    </div>
  );
}

function ResourceStatusBadge({ status }: { status: "pending_approval" | "approved" | "flagged" }) {
  const map = {
    pending_approval: { label: "Pending", cls: "border-custody/45 bg-custody/10 text-custody" },
    approved: { label: "Approved", cls: "border-settled/45 bg-settled/10 text-settled" },
    flagged: { label: "Flagged", cls: "border-overdue/45 bg-overdue/10 text-overdue" },
  } as const;
  const { label, cls } = map[status];
  return <span className={cx("shrink-0 rounded-full border px-3 py-1 text-xs", cls)}>{label}</span>;
}

function Row({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[color:var(--color-line)] bg-coffee p-4">{children}</div>;
}

function ConfigField({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <span className="text-xs text-champagne/50">{label}</span>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="tnum mt-1.5 w-full rounded-xl border border-[color:var(--color-line-strong)] bg-coffee-2/60 p-2.5 text-champagne focus:border-whiskey/60 focus:outline-none"
      />
    </label>
  );
}
