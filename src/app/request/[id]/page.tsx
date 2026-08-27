"use client";

import { useParams, useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import { useState } from "react";
import { useStore } from "@/store/useStore";
import { inr, clockLabel } from "@/lib/util";
import { computeCharges } from "@/lib/pricing";
import { Button, Stamp, Avatar } from "@/components/ui";
import ChargesBreakdown from "@/components/ChargesBreakdown";
import Wallet from "@/components/Wallet";
import { useRequireAuth } from "@/lib/useRequireAuth";
import type { User } from "@/lib/types";

export default function RequestPage() {
  const params = useParams();
  const search = useSearchParams();
  const router = useRouter();
  const id = params.id as string;

  const getResource = useStore((s) => s.getResource);
  const getUser = useStore((s) => s.getUser);
  const currentUserId = useStore((s) => s.currentUserId);
  const config = useStore((s) => s.config);
  const now = useStore((s) => s.now());
  const createExchange = useStore((s) => s.createExchange);
  const requireAuth = useRequireAuth();

  const initialUnits = parseInt(search.get("units") || "1", 10) || 1;
  const [units, setUnits] = useState(initialUnits);
  const [agreed, setAgreed] = useState(false);
  const [step, setStep] = useState<"agree" | "paying" | "done">("agree");
  const [newId, setNewId] = useState<string | null>(null);
  const [walletOpen, setWalletOpen] = useState(false);

  const resource = getResource(id);
  const borrower = getUser(currentUserId);
  const owner = resource ? getUser(resource.ownerId) : undefined;

  if (!resource || !borrower || !owner) {
    return (
      <div className="mx-auto max-w-lg px-5 py-32 text-center">
        <p className="font-display text-4xl text-champagne">Item not found</p>
        <Button href="/browse" className="mt-6">Back to browse</Button>
      </div>
    );
  }

  const isDaily = resource.pricing.model === "daily";
  const unitWord = isDaily ? "day" : "hour";
  const durationMs = units * (isDaily ? 24 * 3600000 : 3600000);
  const from = now + 2 * 3600000;
  const to = from + durationMs;
  const charges = computeCharges(resource, units, config);
  const ownsIt = resource.ownerId === currentUserId;
  const insufficientBalance = borrower.balance < charges.total;

  function confirm() {
    if (!agreed || ownsIt || !resource || !borrower || insufficientBalance) return;
    if (!requireAuth(`/request/${resource.id}`)) return;
    const rId = resource.id;
    const bId = borrower.id;
    setStep("paying");
    setTimeout(() => {
      const exId = createExchange({
        resourceId: rId,
        borrowerId: bId,
        charges,
        from,
        to,
      });
      setNewId(exId);
      setStep("done");
    }, 1100);
  }

  return (
    <div className="mx-auto max-w-[1100px] px-5 py-10 lg:px-8">
      <Stamp>Borrowing agreement</Stamp>
      <h1 className="mt-2 font-display text-5xl leading-none text-champagne">Confirm the terms</h1>
      <p className="mt-3 max-w-xl text-champagne/75 leading-relaxed">
        Review the resource, duration, charges and responsibilities. Nothing is requested until you confirm.
      </p>

      {ownsIt && (
        <div className="mt-6 rounded-xl border border-whiskey/40 bg-whiskey/10 p-4 text-sm font-medium text-whiskey">
          This is your own listing — you can’t borrow from yourself. Switch to another account to request it.
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
        {/* left — the agreement */}
        <div className="space-y-6">
          {/* parties + item */}
          <div className="tag-card p-5">
            <span className="tag-hole -left-1.5 top-6" />
            <div className="flex items-center gap-4">
              <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-coffee-2">
                {resource.image ? (
                  <Image src={resource.image} alt="" fill sizes="96px" className="object-contain p-1.5" />
                ) : (
                  <div className="absolute inset-0" style={{ background: `radial-gradient(120% 120% at 30% 20%, ${resource.swatch}, var(--color-coffee-2))` }} />
                )}
              </div>
              <div>
                <h2 className="font-serif-face text-xl text-champagne font-medium">{resource.title}</h2>
                <p className="text-xs text-champagne/70">{resource.category} · {resource.condition} condition</p>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between rounded-xl border border-[color:var(--color-line)] bg-coffee-2 p-3">
              <Party role="Owner" user={owner} />
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-whiskey"><path d="M4 12h16M14 6l6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
              <Party role="Borrower" user={borrower} align="right" />
            </div>
          </div>

          {/* duration */}
          <div className="tag-card p-5">
            <Stamp>Duration</Stamp>
            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button onClick={() => setUnits((u) => Math.max(1, u - 1))} className="grid h-9 w-9 place-items-center rounded-full border border-[color:var(--color-line-strong)] text-champagne hover:border-whiskey hover:text-whiskey transition-colors" disabled={step !== "agree"}>−</button>
                <span className="tnum w-24 text-center text-2xl font-bold text-champagne">{units} {unitWord}{units > 1 ? "s" : ""}</span>
                <button onClick={() => setUnits((u) => Math.min(isDaily ? 14 : 24, u + 1))} className="grid h-9 w-9 place-items-center rounded-full border border-[color:var(--color-line-strong)] text-champagne hover:border-whiskey hover:text-whiskey transition-colors" disabled={step !== "agree"}>+</button>
              </div>
              <div className="text-right text-xs text-champagne/70">
                <p>from <span className="tnum font-medium text-champagne">{clockLabel(from)}</span></p>
                <p>return by <span className="tnum font-bold text-whiskey">{clockLabel(to)}</span></p>
              </div>
            </div>
          </div>

          {/* responsibilities */}
          <div className="tag-card p-5">
            <Stamp>Your responsibilities</Stamp>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {[...resource.borrowingConditions, "Return by the deadline to avoid late fees", "Report any damage honestly on return"].map((c) => (
                <li key={c} className="flex items-start gap-2 text-sm text-champagne/85">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" className="mt-1 shrink-0 text-whiskey"><path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  {c}
                </li>
              ))}
            </ul>
            <div className="mt-4 rounded-lg border border-[color:var(--color-line)] bg-coffee-2 p-3 text-xs text-champagne/70 leading-relaxed">
              Late fee <span className="tnum font-semibold text-champagne">{inr(resource.pricing.lateFeePerHour)}/hr</span> after a {config.lateFeeGraceHours}-hour grace ·
              Replacement value <span className="tnum font-semibold text-champagne">{inr(resource.pricing.replacementValue)}</span>
            </div>
          </div>
        </div>

        {/* right — charges + confirm */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Stamp>Transaction</Stamp>
          <div className="mt-3">
            <ChargesBreakdown charges={charges} unitLabel={`${units} ${unitWord}${units > 1 ? "s" : ""}`} />
          </div>

          {step === "agree" && (
            <>
              <div className="mt-4 flex items-center justify-between rounded-xl border border-[color:var(--color-line)] bg-coffee-2 p-3.5 text-sm">
                <span className="text-champagne/70">Wallet balance</span>
                <span className="tnum font-medium text-champagne">{inr(borrower.balance)}</span>
              </div>
              <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-[color:var(--color-line)] bg-white p-3.5 shadow-sm">
                <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[color:var(--color-whiskey)]" />
                <span className="text-sm text-champagne/85 leading-relaxed">
                  I agree to the borrowing agreement — the charge and platform fee are non-refundable, and the deposit is refundable on safe, on-time return.
                </span>
              </label>
              {insufficientBalance && (
                <div className="mt-4 rounded-xl border border-whiskey/40 bg-whiskey/10 p-3.5 text-sm text-whiskey">
                  <p className="font-medium">Insufficient balance — add money</p>
                  <p className="mt-1 text-xs text-whiskey/85">
                    You need {inr(charges.total)} but your wallet has {inr(borrower.balance)}.
                  </p>
                  <Button size="sm" className="mt-3 w-full" onClick={() => setWalletOpen(true)}>
                    Add money
                  </Button>
                </div>
              )}
              <Button onClick={confirm} size="lg" className="mt-4 w-full" disabled={!agreed || ownsIt || insufficientBalance}>
                Confirm & pay {inr(charges.total)}
              </Button>
            </>
          )}

          {step === "paying" && (
            <div className="mt-4 flex items-center justify-center gap-3 rounded-xl border border-[color:var(--color-line-strong)] bg-white p-6 text-champagne/85 font-medium">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-whiskey border-t-transparent" />
              Authorising simulated payment…
            </div>
          )}

          {step === "done" && newId && (
            <div className="mt-4 rounded-xl border border-champagne/30 bg-champagne/5 p-5 text-center">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-champagne/15 text-champagne">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </div>
              <p className="mt-3 font-serif-face text-lg text-champagne font-medium">Request sent & paid</p>
              <p className="mt-1 text-xs text-champagne/70 font-mono">Exchange #{newId}</p>
              <p className="tnum mt-2 text-xs text-champagne/70">New wallet balance: {inr(borrower.balance)}</p>
              <Button href={`/exchanges/${newId}`} size="md" className="mt-4 w-full">
                Track this exchange →
              </Button>
            </div>
          )}
        </div>
      </div>

      <Wallet open={walletOpen} onClose={() => setWalletOpen(false)} />
    </div>
  );
}

function Party({ role, user, align = "left" }: { role: string; user: User; align?: "left" | "right" }) {
  return (
    <div className={`flex items-center gap-2.5 ${align === "right" ? "flex-row-reverse text-right" : ""}`}>
      <Avatar initials={user.avatar} size={36} />
      <div>
        <p className="stamp !text-[0.55rem]">{role}</p>
        <p className="font-serif-face text-sm text-champagne font-medium">{user.name}</p>
      </div>
    </div>
  );
}
