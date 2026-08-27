"use client";

import { useStore } from "@/store/useStore";
import ResourceCard from "@/components/ResourceCard";
import { Button, Stamp } from "@/components/ui";

export default function Featured() {
  const resources = useStore((s) => s.resources);
  const featured = resources
    .filter((r) => r.status === "approved" && r.availability.status === "Available")
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 8);

  return (
    <section className="mx-auto max-w-[1400px] px-5 py-16 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Stamp>On the shelf</Stamp>
          <h2 className="mt-2 font-display text-4xl leading-none text-champagne md:text-5xl">Featured in circulation</h2>
        </div>
        <Button href="/browse" variant="outline">
          Browse all {resources.length} →
        </Button>
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {featured.map((r, i) => (
          <ResourceCard key={r.id} resource={r} index={i} />
        ))}
      </div>
    </section>
  );
}
