"use client";

import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import Image from "next/image";
import { useStore } from "@/store/useStore";
import { computeCharges } from "@/lib/pricing";
import { inr, clockLabel, cx } from "@/lib/util";
import { HOUR, DAY } from "@/data/seed";
import { Button, Stamp, Avatar } from "@/components/ui";
import ChargesBreakdown from "@/components/ChargesBreakdown";

type Step = "agree" | "paying" | "done";

export default function RequestPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const resource = useStore((s) => s.getResource(id));
  const getUser = useStore((s) => s.getUser);
  const config = useStore((s) => s.config);
  const currentUserId = useStore((s) => s.currentUserId);
  const now = useStore((s) => s.now());
  const createExchange = useStore((s) => s.createExchange);

  const [units, setUnits] = useState(resource?.pricing.model === "daily" ? 2 : 4);
  const [agreed, setAgreed] = useState(false);
  const [step, setStep] = useState<Step>("agree");
  const [newId, setNewId] = useState<string | null>(null);

  const charges = useMemo(
    () => (resource ? computeCharges(resource, units, config) : null),
    [resource, units, config],
  );

  if (!resource || !charges) {
    return (
      <div className="mx-auto max-w-lg px-5 py-32 text-center">
        <p className="font-display text-4xl text-champagne">Resource not found</p>
        <Button href="/browse" className="mt-6">Back to browse</Button>
      </div>
    );
  }

  const owner = getUser(resource.ownerId)!;
  const borrower = getUser(currentUserId)!;
  const isDaily = resource.pricing.model === "daily";
  const unitWord = isDaily ? "day" : "hour";
  const from = now;
  const to = now + units * (isDaily ? DAY : HOUR);
  const ownsIt = resource.ownerId === currentUserId;

  function confirm() {
    setStep("paying");
    setTimeout(() => {
      const eid = createExchange({ resourceId: resource!.id, borrowerId: currentUserId, charges: charges!, from, to });
      setNewId(eid);
      setStep("done");
    }, 1100);
  }

  return (
    <div className="mx-auto max-w-[1100px] px-5 py-10 lg:px-8">
      <Stamp>Borrowing agreement</Stamp>
      <h1 className="mt-2 font-display text-5xl leading-none text-champagne">Confirm the terms</h1>
      <p className="mt-3 max-w-xl text-champagne/55">
        Review the resource, duration, charges and responsibilities. Nothing is requested until you confirm.
      </p>

      {ownsIt && (
        <div className="mt-6 rounded-xl border border-whiskey/30 bg-whiskey/5 p-4 text-sm text-whiskey">
          You’re viewing this as the owner. Switch to the <b>Borrower</b> role in the header to request it.
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
        {/* left — the agreement */}
        <div className="space-y-6">
          {/* parties + item */}
          <div className="tag-card p-5">
            <span className="tag-hole -left-1.5 top-6" />
            <div className="flex items-center gap-4">
              <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-balsamico">
                {resource.image ? (
                  <Image src={resource.image} alt="" fill sizes="96px" className="object-contain p-2" />
                ) : (
                  <div className="absolute inset-0" style={{ background: `radial-gradient(120% 120% at 30% 20%, ${resource.swatch}, var(--color-balsamico))` }} />
                )}
              </div>
              <div>
                <h2 className="font-serif-face text-xl text-champagne">{resource.title}</h2>
                <p className="text-xs text-champagne/50">{resource.category} · {resource.condition} condition</p>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between rounded-xl border border-[color:var(--color-line)] bg-balsamico/40 p-3">
              <Party role="Owner" user={owner} />
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-whiskey"><path d="M4 12h16M14 6l6 6-6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              <Party role="Borrower" user={borrower} align="right" />
            </div>
          </div>

          {/* duration */}
          <div className="tag-card p-5">
            <Stamp>Duration</Stamp>
            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button data-cursor onClick={() => setUnits((u) => Math.max(1, u - 1))} className="grid h-9 w-9 place-items-center rounded-full border border-[color:var(--color-line-strong)] text-champagne hover:border-whiskey hover:text-whiskey" disabled={step !== "agree"}>−</button>
                <span className="tnum w-24 text-center text-2xl text-champagne">{units} {unitWord}{units > 1 ? "s" : ""}</span>
                <button data-cursor onClick={() => setUnits((u) => Math.min(isDaily ? 14 : 24, u + 1))} className="grid h-9 w-9 place-items-center rounded-full border border-[color:var(--color-line-strong)] text-champagne hover:border-whiskey hover:text-whiskey" disabled={step !== "agree"}>+</button>
              </div>
              <div className="text-right text-xs text-champagne/50">
                <p>from <span className="tnum text-champagne/80">{clockLabel(from)}</span></p>
                <p>return by <span className="tnum text-whiskey">{clockLabel(to)}</span></p>
              </div>
            </div>
          </div>

          {/* responsibilities */}
          <div className="tag-card p-5">
            <Stamp>Your responsibilities</Stamp>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {[...resource.borrowingConditions, "Return by the deadline to avoid late fees", "Report any damage honestly on return"].map((c) => (
                <li key={c} className="flex items-start gap-2 text-sm text-champagne/70">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" className="mt-1 shrink-0 text-whiskey"><path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  {c}
                </li>
              ))}
            </ul>
            <div className="mt-4 rounded-lg border border-[color:var(--color-line)] bg-balsamico/40 p-3 text-xs text-champagne/50">
              Late fee <span className="tnum text-champagne/80">{inr(resource.pricing.lateFeePerHour)}/hr</span> after a {config.lateFeeGraceHours}-hour grace ·
              Replacement value <span className="tnum text-champagne/80">{inr(resource.pricing.replacementValue)}</span>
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
              <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-[color:var(--color-line)] bg-coffee p-3" data-cursor>
                <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[color:var(--color-whiskey)]" />
                <span className="text-sm text-champagne/70">
                  I agree to the borrowing agreement — the charge and platform fee are non-refundable, and the deposit is refundable on safe, on-time return.
                </span>
              </label>
              <Button onClick={confirm} size="lg" className="mt-4 w-full" disabled={!agreed || ownsIt}>
                Confirm & pay {inr(charges.total)}
              </Button>
            </>
          )}

          {step === "paying" && (
            <div className="mt-4 flex items-center justify-center gap-3 rounded-xl border border-[color:var(--color-line-strong)] bg-coffee p-6 text-champagne/70">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-whiskey border-t-transparent" />
              Authorising simulated payment…
            </div>
          )}

          {step === "done" && newId && (
            <div className="mt-4 rounded-xl border border-settled/40 bg-settled/5 p-5 text-center">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-settled/15 text-settled">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </div>
              <p className="mt-3 font-serif-face text-lg text-champagne">Request sent & paid</p>
              <p className="mt-1 text-xs text-champagne/50">Receipt <span className="tnum">#{newId.toUpperCase()}</span> · awaiting owner acceptance</p>
              <Button onClick={() => router.push(`/exchanges/${newId}`)} className="mt-4 w-full">
                Track this exchange →
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Party({ role, user, align = "left" }: { role: string; user: { name: string; avatar: string }; align?: "left" | "right" }) {
  return (
    <div className={cx("flex items-center gap-2", align === "right" && "flex-row-reverse text-right")}>
      <Avatar initials={user.avatar} size={34} />
      <div>
        <p className="text-[0.62rem] uppercase tracking-widest text-champagne/40">{role}</p>
        <p className="text-sm text-champagne">{user.name}</p>
      </div>
    </div>
  );
}
