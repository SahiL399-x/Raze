"use client";

import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/store/useStore";
import { inr, cx } from "@/lib/util";
import { computeCharges } from "@/lib/pricing";
import { Button, Stamp, ConditionPill, Stars } from "@/components/ui";
import TrustCard from "@/components/TrustCard";
import ChargesBreakdown from "@/components/ChargesBreakdown";
import { useRequireAuth } from "@/lib/useRequireAuth";

export default function ResourceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const requireAuth = useRequireAuth();
  const id = params.id as string;
  const getResource = useStore((s) => s.getResource);
  const getUser = useStore((s) => s.getUser);
  const config = useStore((s) => s.config);

  const resource = getResource(id);
  const [units, setUnits] = useState(1);

  if (!resource) {
    return (
      <div className="mx-auto max-w-lg px-5 py-32 text-center">
        <p className="font-display text-4xl text-champagne">Item not found</p>
        <Button href="/browse" className="mt-6">Back to browse</Button>
      </div>
    );
  }

  const owner = getUser(resource.ownerId);
  const unavailable = resource.availability.status !== "Available";
  const unitLabel = resource.pricing.model === "daily" ? `${units} day${units > 1 ? "s" : ""}` : `${units} hour${units > 1 ? "s" : ""}`;
  const charges = computeCharges(resource, units, config);

  return (
    <div className="mx-auto max-w-[1400px] px-5 py-10 lg:px-8">
      {/* breadcrumb */}
      <Link href="/browse" className="text-xs text-champagne/70 hover:text-whiskey transition-colors font-medium">
        ← Browse
      </Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        {/* left — preview */}
        <div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-[color:var(--color-line)] bg-coffee-2">
            {resource.image ? (
              <Image src={resource.image} alt={resource.title} fill sizes="(max-width:1024px) 100vw, 720px" className="object-contain p-6" priority />
            ) : (
              <div className="absolute inset-0 grid place-items-center" style={{ background: `radial-gradient(120% 120% at 30% 20%, ${resource.swatch}, var(--color-coffee-2))` }}>
                <span className="font-display text-7xl text-champagne/15">{resource.title.split(" ")[0]}</span>
              </div>
            )}
            <div className="absolute left-4 top-4 flex gap-2">
              <span className="rounded-full border border-[color:var(--color-line-strong)] bg-white/90 px-3 py-1 text-[0.65rem] font-medium uppercase tracking-widest text-champagne backdrop-blur">
                {resource.category}
              </span>
            </div>
          </div>

          <p className="mt-6 max-w-2xl leading-relaxed text-champagne/85">{resource.description}</p>

          {/* accessories + conditions */}
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <div>
              <Stamp>Included accessories</Stamp>
              <ul className="mt-3 space-y-2">
                {resource.accessories.length ? (
                  resource.accessories.map((a) => (
                    <li key={a} className="flex items-center gap-2 text-sm text-champagne/85">
                      <span className="h-1.5 w-1.5 rounded-full bg-whiskey" /> {a}
                    </li>
                  ))
                ) : (
                  <li className="text-sm text-champagne/50">No extra accessories.</li>
                )}
              </ul>
            </div>
            <div>
              <Stamp>Borrowing conditions</Stamp>
              <ul className="mt-3 space-y-2">
                {resource.borrowingConditions.map((c) => (
                  <li key={c} className="flex items-center gap-2 text-sm text-champagne/85">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden className="shrink-0 text-whiskey">
                      <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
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
                  <div key={i} className="flex items-start gap-3 rounded-xl border border-[color:var(--color-line)] bg-white p-3">
                    <span className="mt-0.5 rounded-md bg-coffee-2 px-2 py-0.5 text-[0.65rem] text-champagne/70 font-medium tnum">{h.when}</span>
                    <p className="text-sm text-champagne/80">
                      <span className="font-semibold text-champagne">{h.by}</span> — {h.note}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-champagne/50">No borrow history yet — be the first.</p>
              )}
            </div>
          </div>
        </div>

        {/* right — request rail */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="font-display text-4xl leading-[0.95] text-champagne">{resource.title}</h1>
              <div className="mt-2 flex items-center gap-2 text-sm text-champagne/70">
                <Stars value={resource.rating} size={13} />
                <span className="tnum font-medium">{resource.rating.toFixed(1)}</span>
                <span>·</span>
                <span className="tnum">{resource.location.block} · {resource.location.distanceMeters} m</span>
              </div>
            </div>
            <ConditionPill condition={resource.condition} />
          </div>

          <div className="mt-4 flex items-center gap-3">
            <p className="tnum text-3xl font-bold text-whiskey">
              {inr(resource.pricing.rate)}
              <span className="text-sm font-normal text-champagne/60">/{resource.pricing.model === "daily" ? "day" : "hr"}</span>
            </p>
            {unavailable ? (
              <span className="rounded-full border border-whiskey/50 bg-whiskey/10 px-3 py-1 text-xs font-medium text-whiskey">Unavailable</span>
            ) : (
              <span className="rounded-full border border-champagne/30 bg-champagne/8 px-3 py-1 text-xs font-medium text-champagne">Available now</span>
            )}
          </div>

          <div className="mt-6">
            <Stamp>Estimated for {unitLabel}</Stamp>
            <div className="mt-2">
              <ChargesBreakdown charges={charges} unitLabel={unitLabel} />
            </div>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <div className="flex items-center rounded-full border border-[color:var(--color-line-strong)] bg-white px-2 py-1">
              <button
                onClick={() => setUnits((u) => Math.max(1, u - 1))}
                className="grid h-7 w-7 place-items-center rounded-full text-champagne/70 hover:bg-champagne/5 hover:text-champagne text-sm"
              >
                −
              </button>
              <span className="tnum px-3 text-sm font-medium text-champagne">{units}</span>
              <button
                onClick={() => setUnits((u) => u + 1)}
                className="grid h-7 w-7 place-items-center rounded-full text-champagne/70 hover:bg-champagne/5 hover:text-champagne text-sm"
              >
                +
              </button>
            </div>
            <Button
              onClick={() => {
                const target = `/request/${resource.id}?units=${units}`;
                if (requireAuth(target)) router.push(target);
              }}
              disabled={unavailable}
              size="lg"
              className="flex-1"
            >
              Request to borrow →
            </Button>
          </div>

          {owner && (
            <div className="mt-8">
              <TrustCard user={owner} compact />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
