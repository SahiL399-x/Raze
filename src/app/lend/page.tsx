"use client";

import { useEffect } from "react";
import { useStore } from "@/store/useStore";
import { useRequireAuth } from "@/lib/useRequireAuth";
import ResourceCard from "@/components/ResourceCard";
import ExchangeRow from "@/components/ExchangeRow";
import { Button, Stamp } from "@/components/ui";

const INCOMING_STATES = new Set(["Requested", "Accepted", "Handover"]);

export default function LendPage() {
  const requireAuth = useRequireAuth();
  const hydrated = useStore((s) => s.hydrated);
  const isAuthed = useStore((s) => s.isAuthed());
  const resources = useStore((s) => s.resources);
  const exchanges = useStore((s) => s.exchanges);
  const currentUserId = useStore((s) => s.currentUserId);

  useEffect(() => {
    if (hydrated && !isAuthed) requireAuth("/lend");
  }, [hydrated, isAuthed, requireAuth]);

  if (!hydrated || !isAuthed) return null;

  const listings = resources.filter((r) => r.ownerId === currentUserId);
  const incoming = exchanges
    .filter((e) => e.ownerId === currentUserId && INCOMING_STATES.has(e.state))
    .sort((a, b) => b.timeline[b.timeline.length - 1].at - a.timeline[a.timeline.length - 1].at);

  return (
    <div className="mx-auto max-w-[1400px] px-5 py-10 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Stamp>Your shelf</Stamp>
          <h1 className="mt-2 font-display text-5xl leading-none text-champagne md:text-6xl">My listings</h1>
          <p className="mt-3 max-w-lg text-champagne/75 leading-relaxed">
            Everything you've put into circulation, plus who's waiting on you right now.
          </p>
        </div>
        <Button href="/lend/new" size="lg">
          List an item
        </Button>
      </div>

      {/* Section A — listings */}
      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {listings.map((r, i) => (
          <ResourceCard key={r.id} resource={r} index={i} />
        ))}
        {listings.length === 0 && (
          <div className="col-span-full rounded-2xl border border-dashed border-[color:var(--color-line-strong)] bg-white/50 p-14 text-center">
            <p className="font-serif-face text-lg text-champagne">Nothing listed yet</p>
            <p className="mt-2 text-sm text-champagne/60">
              Got gear sitting idle? List it in under a minute and start earning trust — and a little cash.
            </p>
            <Button href="/lend/new" className="mt-5">
              List your first item
            </Button>
          </div>
        )}
      </div>

      {/* Section B — incoming requests */}
      <div className="mt-14">
        <Stamp>Incoming requests</Stamp>
        <h2 className="mt-2 font-display text-3xl leading-none text-champagne">People waiting on you</h2>
        <div className="mt-6 space-y-3">
          {incoming.length ? (
            incoming.map((e, i) => <ExchangeRow key={e.id} exchange={e} index={i} />)
          ) : (
            <p className="rounded-2xl border border-dashed border-[color:var(--color-line)] p-10 text-center text-sm text-champagne/40">
              No pending requests right now. New borrow requests on your listings will show up here.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
