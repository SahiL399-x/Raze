"use client";

import { useState } from "react";
import { useStore } from "@/store/useStore";
import type { Exchange } from "@/lib/types";
import { cx } from "@/lib/util";
import { Button, Stamp, Avatar } from "@/components/ui";

function StarPick({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((v) => (
        <button
          key={v}
          data-cursor
          onClick={() => onChange(v)}
          className={cx("text-2xl leading-none transition-transform hover:scale-110", v <= value ? "text-whiskey" : "text-champagne/20")}
          aria-label={`${v} star`}
        >
          ★
        </button>
      ))}
    </div>
  );
}

export default function RatePanel({ exchange }: { exchange: Exchange }) {
  const getUser = useStore((s) => s.getUser);
  const rate = useStore((s) => s.rate);
  const owner = getUser(exchange.ownerId)!;
  const borrower = getUser(exchange.borrowerId)!;
  const [toBorrower, setToBorrower] = useState(5);
  const [toOwner, setToOwner] = useState(5);

  return (
    <div className="tag-card p-6">
      <Stamp>Close it out · rate each other</Stamp>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-[color:var(--color-line)] bg-balsamico/40 p-4">
          <div className="flex items-center gap-2">
            <Avatar initials={borrower.avatar} size={34} />
            <div>
              <p className="text-[0.62rem] uppercase tracking-widest text-champagne/40">Borrower</p>
              <p className="text-sm text-champagne">{borrower.name}</p>
            </div>
          </div>
          <div className="mt-3"><StarPick value={toBorrower} onChange={setToBorrower} /></div>
        </div>
        <div className="rounded-xl border border-[color:var(--color-line)] bg-balsamico/40 p-4">
          <div className="flex items-center gap-2">
            <Avatar initials={owner.avatar} size={34} />
            <div>
              <p className="text-[0.62rem] uppercase tracking-widest text-champagne/40">Owner</p>
              <p className="text-sm text-champagne">{owner.name}</p>
            </div>
          </div>
          <div className="mt-3"><StarPick value={toOwner} onChange={setToOwner} /></div>
        </div>
      </div>
      <Button className="mt-4 w-full" onClick={() => rate(exchange.id, toBorrower, toOwner)}>
        Submit ratings & close exchange
      </Button>
    </div>
  );
}
