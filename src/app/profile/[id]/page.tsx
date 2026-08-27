"use client";

import { useParams } from "next/navigation";
import { useStore } from "@/store/useStore";
import { Button, Stamp, Avatar, Stars, TrustMeter } from "@/components/ui";
import ResourceCard from "@/components/ResourceCard";
import ExchangeRow from "@/components/ExchangeRow";

export default function ProfilePage() {
  const params = useParams();
  const id = params.id as string;
  const getUser = useStore((s) => s.getUser);
  const resources = useStore((s) => s.resources);
  const exchanges = useStore((s) => s.exchanges);
  const requests = useStore((s) => s.communityRequests);

  const user = getUser(id);
  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-5 py-32 text-center">
        <p className="font-display text-4xl text-champagne">No such member</p>
        <Button href="/browse" className="mt-6">Back to browse</Button>
      </div>
    );
  }

  const listings = resources.filter((r) => r.ownerId === id);
  const theirExchanges = exchanges.filter((e) => e.ownerId === id || e.borrowerId === id);
  const theirRequests = requests.filter((r) => r.userId === id);

  return (
    <div className="mx-auto max-w-[1400px] px-5 py-10 lg:px-8">
      {/* header */}
      <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="tag-card p-7">
          <span className="tag-hole -left-1.5 top-8" />
          <div className="flex items-center gap-4">
            <Avatar initials={user.avatar} size={72} />
            <div>
              <h1 className="font-display text-3xl leading-none text-champagne">{user.name}</h1>
              <p className="mt-1 text-sm text-champagne/55">{user.department} · {user.year}</p>
              <div className="mt-2 flex items-center gap-2 text-sm">
                <Stars value={user.rating} />
                <span className="tnum text-champagne/70">{user.rating.toFixed(1)}</span>
                <span className="text-champagne/35">({user.ratingCount} ratings)</span>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <div className="mb-1.5 flex items-center justify-between">
              <Stamp>Trust score</Stamp>
              <span className="tnum text-champagne">{user.trustScore}/100</span>
            </div>
            <TrustMeter score={user.trustScore} />
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2 text-center">
            {[
              { l: "Exchanges", v: user.successfulExchanges },
              { l: "Late returns", v: user.lateReturns },
              { l: "Disputes", v: user.disputes },
            ].map((s) => (
              <div key={s.l} className="rounded-lg border border-[color:var(--color-line)] bg-balsamico/40 py-3">
                <p className="tnum text-xl text-champagne">{s.v}</p>
                <p className="text-[0.62rem] text-champagne/40">{s.l}</p>
              </div>
            ))}
          </div>

          {user.verified && (
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-settled/30 bg-settled/5 px-3 py-2 text-xs text-settled">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
              Campus-verified member · {user.location.block}
            </div>
          )}
        </div>

        {/* listings */}
        <div>
          <div className="flex items-center justify-between">
            <Stamp>Listed for lending · {listings.length}</Stamp>
          </div>
          {listings.length ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {listings.map((r, i) => (
                <ResourceCard key={r.id} resource={r} index={i} />
              ))}
            </div>
          ) : (
            <p className="mt-4 rounded-xl border border-dashed border-[color:var(--color-line)] p-8 text-center text-sm text-champagne/40">
              No listings yet.
            </p>
          )}
        </div>
      </div>

      {/* exchanges + requests */}
      <div className="mt-12 grid gap-8 lg:grid-cols-2">
        <div>
          <Stamp>Exchange history · {theirExchanges.length}</Stamp>
          <div className="mt-4 space-y-3">
            {theirExchanges.length ? (
              theirExchanges.map((e, i) => <ExchangeRow key={e.id} exchange={e} index={i} />)
            ) : (
              <p className="rounded-xl border border-dashed border-[color:var(--color-line)] p-8 text-center text-sm text-champagne/40">
                No exchanges yet.
              </p>
            )}
          </div>
        </div>
        <div>
          <Stamp>Open requests · {theirRequests.length}</Stamp>
          <div className="mt-4 space-y-3">
            {theirRequests.length ? (
              theirRequests.map((r) => (
                <div key={r.id} className="rounded-xl border border-[color:var(--color-line)] bg-coffee p-4">
                  <p className="text-sm text-champagne/80">“{r.needText}”</p>
                  <p className="mt-2 text-xs text-champagne/40 tnum">Needed by {r.neededBy} · {r.responses.length} responses</p>
                </div>
              ))
            ) : (
              <p className="rounded-xl border border-dashed border-[color:var(--color-line)] p-8 text-center text-sm text-champagne/40">
                No open requests.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
