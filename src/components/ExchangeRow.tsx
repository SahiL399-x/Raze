"use client";

import Link from "next/link";
import Image from "next/image";
import { useStore } from "@/store/useStore";
import type { Exchange } from "@/lib/types";
import { inr, clockLabel, cx } from "@/lib/util";
import { StateBadge } from "@/components/ui";

export default function ExchangeRow({ exchange, index = 0 }: { exchange: Exchange; index?: number }) {
  const getResource = useStore((s) => s.getResource);
  const getUser = useStore((s) => s.getUser);
  const currentUserId = useStore((s) => s.currentUserId);
  const now = useStore((s) => s.now());

  const r = getResource(exchange.resourceId);
  if (!r) return null;
  const isOwner = exchange.ownerId === currentUserId;
  const other = getUser(isOwner ? exchange.borrowerId : exchange.ownerId);
  const overdue = (exchange.state === "Borrowed" || exchange.state === "ReturnDue") && now > exchange.duration.to;

  return (
    <Link
      href={`/exchanges/${exchange.id}`}
      data-cursor
      data-io
      className="io flex items-center gap-4 rounded-2xl border border-[color:var(--color-line)] bg-coffee p-3 transition-all duration-400 hover:-translate-y-0.5 hover:border-whiskey/40"
      style={{ transitionDelay: `${(index % 6) * 50}ms` }}
    >
      <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-balsamico">
        {r.image ? (
          <Image src={r.image} alt="" fill sizes="80px" className="object-contain p-2" />
        ) : (
          <div className="absolute inset-0" style={{ background: `radial-gradient(120% 120% at 30% 20%, ${r.swatch}, var(--color-balsamico))` }} />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className={cx("rounded px-1.5 py-0.5 text-[0.6rem] uppercase tracking-wider", isOwner ? "bg-whiskey/15 text-whiskey" : "bg-champagne/10 text-champagne/60")}>
            {isOwner ? "Lending" : "Borrowing"}
          </span>
          <h3 className="truncate font-serif-face text-champagne">{r.title}</h3>
        </div>
        <p className="mt-0.5 truncate text-xs text-champagne/45">
          {isOwner ? "to" : "from"} {other?.name} · due <span className="tnum">{clockLabel(exchange.duration.to)}</span>
        </p>
      </div>

      <div className="hidden text-right sm:block">
        <p className="tnum text-sm text-champagne">{inr(exchange.charges.total)}</p>
        <p className="text-[0.65rem] text-champagne/40">txn total</p>
      </div>

      <StateBadge state={exchange.state} overdue={overdue} />
    </Link>
  );
}
