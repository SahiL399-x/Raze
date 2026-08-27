"use client";

import { useState } from "react";
import { useStore } from "@/store/useStore";
import { computeImpact } from "@/lib/impact";
import { inr, cx } from "@/lib/util";
import { Stamp } from "@/components/ui";
import {
  RingChart,
  Ring,
  RingCenter,
  Legend,
  LegendItemComponent,
  LegendMarker,
  LegendLabel,
  LegendValue,
  LegendProgress,
  type RingDatum,
} from "@/components/RingChart";

const CAT_COLOR: Record<string, string> = {
  Photography: "#b02a29",
  Computing: "#113047",
  "Audio & Music": "#6d120b",
  Sports: "#7390b9",
  Academics: "#b02a29",
  Tools: "#113047",
  Events: "#6d120b",
};

export default function ImpactPage() {
  const users = useStore((s) => s.users);
  const resources = useStore((s) => s.resources);
  const exchanges = useStore((s) => s.exchanges);
  const im = computeImpact(users, resources, exchanges);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const ringData: RingDatum[] = im.popularCategories.map((c) => ({
    label: c.category,
    value: c.count,
    color: CAT_COLOR[c.category] ?? "#b02a29",
  }));

  return (
    <div className="mx-auto max-w-[1400px] px-5 py-12 lg:px-8">
      <Stamp>Campus impact · live</Stamp>
      <h1 className="mt-2 font-display text-5xl leading-none text-champagne md:text-7xl">What sharing saved us</h1>
      <p className="mt-4 max-w-xl text-champagne/70">
        Every borrow keeps money in students’ pockets and gear out of landfills. These numbers update as exchanges complete.
      </p>

      {/* hero money-saved */}
      <div className="mt-10 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div data-io className="io tag-card flex flex-col justify-between p-8">
          <Stamp>Money saved by borrowing instead of buying</Stamp>
          <p className="tnum mt-6 font-display text-7xl text-whiskey md:text-8xl">{inr(im.moneySaved)}</p>
          <p className="mt-3 text-sm text-champagne/60">
            Across {im.successfulExchanges} successful exchanges — the difference between owning and accessing.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Tile value={im.activeMembers} label="Active members" />
          <Tile value={im.resourcesShared} label="Resources shared" />
          <Tile value={im.resourcesReused} label="Resources reused" />
          <Tile value={Math.round(im.onTimeRate * 100) + "%"} label="On-time returns" tone="settled" />
        </div>
      </div>

      {/* categories + fees */}
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <div data-io className="io tag-card p-7">
          <Stamp>Most-shared categories</Stamp>
          <div className="mt-6 flex flex-col items-center gap-8 sm:flex-row sm:items-center">
            <RingChart data={ringData} hoveredIndex={hoveredIndex} onHoverChange={setHoveredIndex} size={200}>
              {ringData.map((_, i) => (
                <Ring index={i} key={i} />
              ))}
              <RingCenter defaultLabel="Resources" />
            </RingChart>
            <Legend hoveredIndex={hoveredIndex} items={ringData} onHoverChange={setHoveredIndex} className="w-full flex-1">
              {ringData.map((_, i) => (
                <LegendItemComponent key={i}>
                  <LegendMarker />
                  <LegendLabel />
                  <LegendValue showPercentage />
                  <LegendProgress />
                </LegendItemComponent>
              ))}
            </Legend>
          </div>
        </div>

        <div className="space-y-4">
          <div data-io className="io tag-card p-6">
            <Stamp>Platform fees collected</Stamp>
            <p className="tnum mt-3 text-4xl text-champagne">{inr(im.platformFeesCollected)}</p>
            <p className="mt-1 text-xs text-champagne/60">Service fee on completed exchanges — funds the desk.</p>
          </div>
          <div data-io className="io tag-card p-6">
            <Stamp>Circulation health</Stamp>
            <p className="mt-3 text-sm text-champagne/80 leading-relaxed">
              <span className="tnum font-semibold text-champagne">{Math.round(im.onTimeRate * 100)}%</span> of returns are on time, and{" "}
              <span className="tnum font-semibold text-whiskey">{im.resourcesReused}</span> items have circulated more than once.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Tile({ value, label, tone = "neutral" }: { value: string | number; label: string; tone?: "neutral" | "settled" }) {
  return (
    <div data-io className="io tag-card flex flex-col justify-center p-6">
      <p className={cx("tnum text-4xl font-medium", tone === "settled" ? "text-champagne font-bold" : "text-champagne")}>{value}</p>
      <p className="mt-1 text-xs text-champagne/60">{label}</p>
    </div>
  );
}
