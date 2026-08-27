"use client";

import { useMemo, useState } from "react";
import { useStore } from "@/store/useStore";
import ResourceCard from "@/components/ResourceCard";
import { Stamp } from "@/components/ui";
import { cx } from "@/lib/util";
import type { Category, Condition } from "@/lib/types";

const CATEGORIES: (Category | "All")[] = [
  "All",
  "Photography",
  "Computing",
  "Audio & Music",
  "Sports",
  "Academics",
  "Tools",
  "Events",
];
const CONDITIONS: (Condition | "Any")[] = ["Any", "Excellent", "Good", "Fair"];
const SORTS = [
  { key: "trust", label: "Owner trust" },
  { key: "distance", label: "Nearest" },
  { key: "priceLow", label: "Price ↑" },
  { key: "priceHigh", label: "Price ↓" },
  { key: "rating", label: "Top rated" },
] as const;

export default function BrowsePage() {
  const resources = useStore((s) => s.resources);
  const getUser = useStore((s) => s.getUser);

  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Category | "All">("All");
  const [cond, setCond] = useState<Condition | "Any">("Any");
  const [availOnly, setAvailOnly] = useState(false);
  const [sort, setSort] = useState<(typeof SORTS)[number]["key"]>("trust");

  const list = useMemo(() => {
    let r = resources.filter((x) => x.status === "approved");
    if (q.trim()) {
      const t = q.toLowerCase();
      r = r.filter((x) => (x.title + " " + x.tags.join(" ") + " " + x.category).toLowerCase().includes(t));
    }
    if (cat !== "All") r = r.filter((x) => x.category === cat);
    if (cond !== "Any") r = r.filter((x) => x.condition === cond);
    if (availOnly) r = r.filter((x) => x.availability.status === "Available");
    const sorted = [...r].sort((a, b) => {
      switch (sort) {
        case "distance":
          return a.location.distanceMeters - b.location.distanceMeters;
        case "priceLow":
          return a.pricing.rate - b.pricing.rate;
        case "priceHigh":
          return b.pricing.rate - a.pricing.rate;
        case "rating":
          return b.rating - a.rating;
        case "trust":
        default:
          return (getUser(b.ownerId)?.trustScore ?? 0) - (getUser(a.ownerId)?.trustScore ?? 0);
      }
    });
    return sorted;
  }, [resources, q, cat, cond, availOnly, sort, getUser]);

  return (
    <div className="mx-auto max-w-[1400px] px-5 py-10 lg:px-8">
      <Stamp>The catalogue</Stamp>
      <h1 className="mt-2 font-display text-5xl leading-none text-champagne md:text-6xl">Browse the shelves</h1>
      <p className="mt-3 max-w-lg text-champagne/55">
        Everything currently in circulation across campus. Filter by category, condition and distance.
      </p>

      {/* controls */}
      <div className="mt-8 flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search resources…"
            className="min-w-[220px] flex-1 rounded-full border border-[color:var(--color-line-strong)] bg-coffee px-4 py-2.5 text-sm text-champagne placeholder:text-champagne/35 focus:border-whiskey/60 focus:outline-none"
          />
          <div className="flex items-center gap-2">
            <label className="text-xs text-champagne/50">Sort</label>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
              data-cursor
              className="rounded-full border border-[color:var(--color-line-strong)] bg-coffee px-4 py-2.5 text-sm text-champagne focus:border-whiskey/60 focus:outline-none"
            >
              {SORTS.map((s) => (
                <option key={s.key} value={s.key} className="bg-coffee">
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              data-cursor
              onClick={() => setCat(c)}
              className={cx(
                "rounded-full border px-3.5 py-1.5 text-xs transition-colors",
                cat === c
                  ? "border-whiskey bg-whiskey/10 text-whiskey"
                  : "border-[color:var(--color-line)] text-champagne/55 hover:text-champagne",
              )}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-1.5">
            {CONDITIONS.map((c) => (
              <button
                key={c}
                data-cursor
                onClick={() => setCond(c)}
                className={cx(
                  "rounded-full px-3 py-1 text-xs transition-colors",
                  cond === c ? "text-whiskey" : "text-champagne/45 hover:text-champagne",
                )}
              >
                {c}
              </button>
            ))}
          </div>
          <button
            data-cursor
            onClick={() => setAvailOnly((v) => !v)}
            className={cx(
              "flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition-colors",
              availOnly ? "border-settled/50 text-settled" : "border-[color:var(--color-line)] text-champagne/50",
            )}
          >
            <span className={cx("h-1.5 w-1.5 rounded-full", availOnly ? "bg-settled" : "bg-champagne/30")} />
            Available now
          </button>
          <span className="ml-auto text-xs text-champagne/40 tnum">{list.length} resources</span>
        </div>
      </div>

      {/* grid */}
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {list.map((r, i) => (
          <ResourceCard key={r.id} resource={r} index={i} />
        ))}
        {list.length === 0 && (
          <p className="col-span-full rounded-2xl border border-dashed border-[color:var(--color-line)] p-12 text-center text-champagne/50">
            Nothing matches those filters. Try widening your search.
          </p>
        )}
      </div>
    </div>
  );
}
