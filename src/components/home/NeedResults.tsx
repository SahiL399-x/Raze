"use client";

import Link from "next/link";
import Image from "next/image";
import { forwardRef } from "react";
import type { Recommendation, ScoredResource, BundleSlot } from "@/lib/intent";
import { inr, cx } from "@/lib/util";
import { Button, Stamp, ConditionPill } from "@/components/ui";
import MatchBreakdown, { ScoreRing } from "@/components/MatchBreakdown";

function ItemThumb({ scored }: { scored: ScoredResource }) {
  const r = scored.resource;
  return (
    <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-balsamico">
      {r.image ? (
        <Image src={r.image} alt={r.title} fill sizes="96px" className="object-contain p-2" />
      ) : (
        <div className="absolute inset-0" style={{ background: `radial-gradient(120% 120% at 30% 20%, ${r.swatch}, var(--color-balsamico))` }} />
      )}
    </div>
  );
}

function SlotCard({ slot, index }: { slot: BundleSlot; index: number }) {
  const primary = slot.best;
  const primaryUnavailable = !!primary && primary.resource.availability.status !== "Available";
  const alt = slot.altOffered;

  return (
    <div
      data-io
      className="io tag-card p-5"
      style={{ transitionDelay: `${index * 90}ms` }}
    >
      <div className="mb-4 flex items-center justify-between">
        <Stamp>{`Item ${index + 1} · ${slot.label}`}</Stamp>
        {primary && <ScoreRing score={primary.total} />}
      </div>

      {!primary ? (
        <div className="rounded-xl border border-dashed border-overdue/40 bg-overdue/5 p-5 text-center">
          <p className="text-sm text-overdue">Nothing on campus matches this yet.</p>
          <Button href="/community-requests" variant="outline" size="sm" className="mt-3">
            Post a community request
          </Button>
        </div>
      ) : (
        <>
          <div className="flex gap-4">
            <ItemThumb scored={primary} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h4 className="font-serif-face text-lg leading-tight text-champagne">{primary.resource.title}</h4>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-champagne/50">
                <ConditionPill condition={primary.resource.condition} />
                <span className="tnum">{inr(primary.resource.pricing.rate)}/{primary.resource.pricing.model === "daily" ? "day" : "hr"}</span>
                <span>·</span>
                <span>{primary.owner?.name.split(" ")[0]}</span>
              </div>
            </div>
          </div>

          <div className="my-4 rounded-xl border border-[color:var(--color-line)] bg-balsamico/40 p-3">
            <p className="stamp mb-2">Why this match</p>
            <MatchBreakdown scored={primary} />
          </div>

          {primaryUnavailable ? (
            <div className="rounded-xl border border-overdue/30 bg-overdue/5 p-4">
              <p className="text-sm text-overdue">
                {primary.resource.title} is currently unavailable.
                {primary.resource.availability.unavailableDates[0]
                  ? ` (${primary.resource.availability.unavailableDates[0]})`
                  : ""}
              </p>
              {alt ? (
                <div className="mt-3 flex items-center gap-3 rounded-lg border border-settled/30 bg-settled/5 p-3">
                  <ItemThumb scored={alt} />
                  <div className="min-w-0 flex-1">
                    <p className="text-[0.65rem] uppercase tracking-widest text-settled">Alternative offered</p>
                    <p className="font-serif-face text-champagne">{alt.resource.title}</p>
                    <p className="text-xs text-champagne/50 tnum">
                      {inr(alt.resource.pricing.rate)}/day · {alt.resource.condition} · {alt.owner?.name.split(" ")[0]}
                    </p>
                  </div>
                  <Button href={`/resource/${alt.resource.id}`} size="sm">
                    Borrow this
                  </Button>
                </div>
              ) : (
                <Button href="/community-requests" variant="outline" size="sm" className="mt-3">
                  Post a community request
                </Button>
              )}
            </div>
          ) : (
            <Button href={`/resource/${primary.resource.id}`} className="w-full">
              Request to borrow →
            </Button>
          )}
        </>
      )}
    </div>
  );
}

const NeedResults = forwardRef<HTMLDivElement, { rec: Recommendation; aiNote?: string | null }>(function NeedResults(
  { rec, aiNote },
  ref,
) {
  const { parsed, slots, loose } = rec;

  const reasoning =
    parsed.intent
      ? `Understood as a ${parsed.intent.label.toLowerCase()}${parsed.neededByLabel ? `, needed ${parsed.neededByLabel.toLowerCase()}` : ""}${parsed.budgetCeiling ? `, under ${inr(parsed.budgetCeiling)}/day` : ""}. Here's a bundle chosen on availability, distance, trust, condition and cost.`
      : `No exact bundle detected — here are the closest resources ranked by suitability, distance and trust.`;

  const total = slots.reduce((s, sl) => s + (sl.best && sl.best.resource.availability.status === "Available" ? sl.best.resource.pricing.rate : 0), 0);

  return (
    <section ref={ref} className="mx-auto max-w-[1400px] scroll-mt-24 px-5 pb-8 pt-4 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <Stamp>Smart matching · Layer A intent engine</Stamp>
          <h2 className="mt-2 font-display text-4xl leading-[0.95] text-champagne md:text-5xl">
            {parsed.intent ? parsed.intent.label : "Closest matches"}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-champagne/60">{reasoning}</p>
          {aiNote && (
            <p className="mt-2 flex items-start gap-2 rounded-lg border border-whiskey/25 bg-whiskey/5 px-3 py-2 text-sm text-whiskey/90">
              <span className="mt-0.5 shrink-0">✦</span>
              <span><span className="font-medium">AI refined:</span> {aiNote}</span>
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            {parsed.neededByLabel && (
              <span className="rounded-full border border-whiskey/40 px-3 py-1 text-xs text-whiskey">
                By {parsed.neededByLabel}
              </span>
            )}
            {parsed.budgetCeiling && (
              <span className="rounded-full border border-whiskey/40 px-3 py-1 text-xs text-whiskey tnum">
                ≤ {inr(parsed.budgetCeiling)}/day
              </span>
            )}
          </div>
        </div>
        {parsed.intent && total > 0 && (
          <div className="rounded-2xl border border-[color:var(--color-line-strong)] bg-coffee px-5 py-3 text-right">
            <p className="text-[0.7rem] uppercase tracking-widest text-champagne/45">Bundle / day</p>
            <p className="tnum text-2xl text-whiskey">{inr(total)}</p>
          </div>
        )}
      </div>

      {parsed.intent ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {slots.map((slot, i) => (
            <SlotCard key={slot.tag} slot={slot} index={i} />
          ))}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {loose.map((s) => (
            <Link
              key={s.resource.id}
              href={`/resource/${s.resource.id}`}
              data-io
              data-cursor
              className={cx("io tag-card flex items-center gap-4 p-4 hover:border-whiskey/40")}
            >
              <ItemThumb scored={s} />
              <div className="min-w-0 flex-1">
                <h4 className="font-serif-face text-champagne">{s.resource.title}</h4>
                <p className="tnum text-xs text-champagne/50">
                  {inr(s.resource.pricing.rate)}/day · {s.resource.location.distanceMeters} m
                </p>
              </div>
              <ScoreRing score={s.total} size={40} />
            </Link>
          ))}
          {loose.length === 0 && (
            <p className="col-span-full rounded-xl border border-dashed border-[color:var(--color-line)] p-8 text-center text-champagne/50">
              No matches found. Try describing what you need — e.g. “I need to make a reel tomorrow”.
            </p>
          )}
        </div>
      )}
    </section>
  );
});

export default NeedResults;
