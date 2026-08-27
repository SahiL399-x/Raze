"use client";

import Link from "next/link";
import { useStore } from "@/store/useStore";
import { computeImpact } from "@/lib/impact";
import { inr } from "@/lib/util";
import { Stamp } from "@/components/ui";

export default function ImpactStrip() {
  const users = useStore((s) => s.users);
  const resources = useStore((s) => s.resources);
  const exchanges = useStore((s) => s.exchanges);
  const im = computeImpact(users, resources, exchanges);

  const stats = [
    { label: "Money saved", value: inr(im.moneySaved) },
    { label: "Resources shared", value: im.resourcesShared },
    { label: "Successful exchanges", value: im.successfulExchanges },
    { label: "On-time returns", value: Math.round(im.onTimeRate * 100) + "%" },
    { label: "Active members", value: im.activeMembers },
  ];

  return (
    <section className="border-y border-[color:var(--color-line)] bg-coffee/40">
      <div className="mx-auto max-w-[1400px] px-5 py-8 lg:px-8">
        <div className="mb-5 flex items-center justify-between">
          <Stamp>Campus impact · live</Stamp>
          <Link href="/impact" data-cursor className="text-xs text-whiskey hover:underline">
            Full dashboard →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-6 md:grid-cols-5">
          {stats.map((s) => (
            <div key={s.label} data-io className="io">
              <p className="tnum text-3xl text-champagne md:text-4xl">{s.value}</p>
              <p className="mt-1 text-xs text-champagne/45">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
