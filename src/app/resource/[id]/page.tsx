"use client";

import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useStore } from "@/store/useStore";
import { computeCharges } from "@/lib/pricing";
import { inr } from "@/lib/util";
import { Button, Stamp, ConditionPill, Stars } from "@/components/ui";
import ChargesBreakdown from "@/components/ChargesBreakdown";
import TrustCard from "@/components/TrustCard";

export default function ResourcePage() {
  const params = useParams();
  const id = params.id as string;
  const resource = useStore((s) => s.getResource(id));
  const getUser = useStore((s) => s.getUser);
  const config = useStore((s) => s.config);

  if (!resource) {
    return (
      <div className="mx-auto max-w-lg px-5 py-32 text-center">
        <p className="font-display text-4xl text-champagne">Not on the shelf</p>
        <p className="mt-3 text-champagne/50">This resource doesn’t exist or was removed.</p>
        <Button href="/browse" className="mt-6">Back to browse</Button>
      </div>
    );
  }

  const owner = getUser(resource.ownerId)!;
  const unitLabel = resource.pricing.model === "daily" ? "1 day" : "1 hour";
  const charges = computeCharges(resource, 1, config);
  const unavailable = resource.availability.status !== "Available";

  return (
    <div className="mx-auto max-w-[1400px] px-5 py-8 lg:px-8">
      <Link href="/browse" data-cursor className="text-xs text-champagne/50 hover:text-whiskey">
        ← Browse
      </Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        {/* left — preview */}
        <div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-[color:var(--color-line)] bg-balsamico">
            {resource.image ? (
              <Image src={resource.image} alt={resource.title} fill sizes="(max-width:1024px) 100vw, 720px" className="object-contain p-10" priority />
            ) : (
              <div className="absolute inset-0 grid place-items-center" style={{ background: `radial-gradient(120% 120% at 30% 20%, ${resource.swatch}, var(--color-balsamico))` }}>
                <span className="font-display text-7xl text-champagne/20">{resource.title.split(" ")[0]}</span>
              </div>
            )}
            <div className="absolute left-4 top-4 flex gap-2">
              <span className="rounded-full border border-[color:var(--color-line-strong)] bg-balsamico/70 px-3 py-1 text-[0.65rem] uppercase tracking-widest text-champagne/70 backdrop-blur">
                {resource.category}
              </span>
            </div>
          </div>

          <p className="mt-6 max-w-2xl leading-relaxed text-champagne/70">{resource.description}</p>

          {/* accessories + conditions */}
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <div>
              <Stamp>Included accessories</Stamp>
              <ul className="mt-3 space-y-2">
                {resource.accessories.length ? (
                  resource.accessories.map((a) => (
                    <li key={a} className="flex items-center gap-2 text-sm text-champagne/70">
                      <span className="h-1 w-1 rounded-full bg-whiskey" /> {a}
                    </li>
                  ))
                ) : (
                  <li className="text-sm text-champagne/40">No extra accessories.</li>
                )}
              </ul>
            </div>
            <div>
              <Stamp>Borrowing conditions</Stamp>
              <ul className="mt-3 space-y-2">
                {resource.borrowingConditions.map((c) => (
                  <li key={c} className="flex items-center gap-2 text-sm text-champagne/70">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden className="shrink-0 text-whiskey">
                      <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* usage history */}
          <div className="mt-8">
            <Stamp>Previous circulation</Stamp>
            <div className="mt-3 space-y-2">
              {resource.usageHistory.length ? (
                resource.usageHistory.map((h, i) => (
                  <div key={i} className="flex items-start gap-3 rounded-xl border border-[color:var(--color-line)] bg-coffee/50 p-3">
                    <span className="mt-0.5 rounded-md bg-balsamico px-2 py-0.5 text-[0.65rem] text-champagne/50 tnum">{h.when}</span>
                    <p className="text-sm text-champagne/70">
                      <span className="text-champagne">{h.by}</span> — {h.note}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-champagne/40">No borrow history yet — be the first.</p>
              )}
            </div>
          </div>
        </div>

        {/* right — request rail */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="font-display text-4xl leading-[0.95] text-champagne">{resource.title}</h1>
              <div className="mt-2 flex items-center gap-2 text-sm text-champagne/55">
                <Stars value={resource.rating} size={13} />
                <span className="tnum">{resource.rating.toFixed(1)}</span>
                <span>·</span>
                <span className="tnum">{resource.location.block} · {resource.location.distanceMeters} m</span>
              </div>
            </div>
            <ConditionPill condition={resource.condition} />
          </div>

          <div className="mt-4 flex items-center gap-3">
            <p className="tnum text-3xl text-whiskey">
              {inr(resource.pricing.rate)}
              <span className="text-sm text-champagne/40">/{resource.pricing.model === "daily" ? "day" : "hr"}</span>
            </p>
            {unavailable ? (
              <span className="rounded-full border border-overdue/50 bg-overdue/10 px-3 py-1 text-xs text-overdue">Unavailable</span>
            ) : (
              <span className="rounded-full border border-settled/50 bg-settled/10 px-3 py-1 text-xs text-settled">Available now</span>
            )}
          </div>

          <div className="mt-6">
            <Stamp>Estimated for {unitLabel}</Stamp>
            <div className="mt-3">
              <ChargesBreakdown charges={charges} unitLabel={unitLabel} />
            </div>
          </div>

          <div className="mt-4">
            {unavailable ? (
              <div className="rounded-xl border border-overdue/30 bg-overdue/5 p-4 text-sm text-overdue">
                {resource.availability.unavailableDates[0] ?? "Currently checked out."}
                <Button href="/browse" variant="outline" size="sm" className="mt-3">Find an alternative</Button>
              </div>
            ) : (
              <Button href={`/request/${resource.id}`} size="lg" className="w-full">
                Request to borrow →
              </Button>
            )}
          </div>

          <div className="mt-6">
            <Stamp>Owner</Stamp>
            <div className="mt-3">
              <TrustCard user={owner} compact />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
