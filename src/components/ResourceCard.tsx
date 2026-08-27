"use client";

import Link from "next/link";
import Image from "next/image";
import { useStore } from "@/store/useStore";
import type { Resource } from "@/lib/types";
import { inr, cx } from "@/lib/util";
import { ConditionPill, Stars } from "@/components/ui";

export default function ResourceCard({ resource, index = 0 }: { resource: Resource; index?: number }) {
  const getUser = useStore((s) => s.getUser);
  const owner = getUser(resource.ownerId);
  const unavailable = resource.availability.status !== "Available";

  return (
    <Link
      href={`/resource/${resource.id}`}
      data-cursor
      data-io
      className="io group relative flex flex-col overflow-hidden rounded-2xl border border-[color:var(--color-line)] bg-coffee transition-all duration-500 hover:-translate-y-1 hover:border-whiskey/40 hover:shadow-lg"
      style={{ transitionDelay: `${(index % 4) * 60}ms` }}
    >
      {/* image / swatch */}
      <div className="relative aspect-[4/3] overflow-hidden bg-coffee-2">
        {resource.image ? (
          <Image
            src={resource.image}
            alt={resource.title}
            fill
            sizes="(max-width:768px) 100vw, 320px"
            className={cx(
              "object-contain p-3.5 transition-transform duration-500 group-hover:scale-105",
              unavailable && "opacity-40 grayscale",
            )}
          />
        ) : (
          <div
            className="absolute inset-0 grid place-items-center"
            style={{ background: `radial-gradient(120% 120% at 30% 20%, ${resource.swatch}, var(--color-coffee-2))` }}
          >
            <span className="font-display text-5xl text-champagne/15">{resource.title.split(" ")[0]}</span>
          </div>
        )}
        <div className="absolute left-3 top-3">
          <span className="rounded-full border border-[color:var(--color-line-strong)] bg-white/80 px-2.5 py-0.5 text-[0.65rem] uppercase tracking-widest text-champagne/70 backdrop-blur">
            {resource.category}
          </span>
        </div>
        {unavailable && (
          <div className="absolute right-3 top-3">
            <span className="rounded-full border border-overdue/50 bg-overdue/15 px-2.5 py-0.5 text-[0.65rem] font-medium text-overdue">
              Unavailable
            </span>
          </div>
        )}
      </div>

      {/* body — all details below the image */}
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-serif-face text-[1.05rem] leading-tight text-champagne">{resource.title}</h3>
          <ConditionPill condition={resource.condition} />
        </div>

        <div className="flex items-center gap-2 text-xs text-champagne/50">
          <Stars value={resource.rating} size={11} />
          <span className="tnum">{resource.rating.toFixed(1)}</span>
          <span>·</span>
          <span>{owner?.name.split(" ")[0]}</span>
          <span>·</span>
          <span className="tnum">{resource.location.distanceMeters} m</span>
        </div>

        <div className="mt-auto flex items-end justify-between border-t border-[color:var(--color-line)] pt-3">
          <div>
            <p className="tnum text-lg text-whiskey">
              {inr(resource.pricing.rate)}
              <span className="text-xs text-champagne/40">/{resource.pricing.model === "daily" ? "day" : "hr"}</span>
            </p>
            <p className="text-[0.7rem] text-champagne/40">
              refundable deposit <span className="tnum">{inr(resource.pricing.deposit)}</span>
            </p>
          </div>
          <span className="text-xs text-whiskey opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            View →
          </span>
        </div>
      </div>
    </Link>
  );
}
