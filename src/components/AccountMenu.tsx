"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/store/useStore";
import { Avatar, Button } from "@/components/ui";
import { cx, inr } from "@/lib/util";
import Wallet from "@/components/Wallet";

/**
 * Avatar button + dropdown for the currently authed student: identity,
 * one-click account switching between seeded students, an admin desk
 * link and log out. Consumed by Header (Task 3) — kept self-contained
 * so it can be dropped in without further wiring.
 */
export default function AccountMenu() {
  const router = useRouter();
  const authUserId = useStore((s) => s.authUserId);
  const users = useStore((s) => s.users);
  const getUser = useStore((s) => s.getUser);
  const switchAccount = useStore((s) => s.switchAccount);
  const logout = useStore((s) => s.logout);

  const [open, setOpen] = useState(false);
  const [walletOpen, setWalletOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const user = authUserId ? getUser(authUserId) : undefined;
  if (!user) return null;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="grid h-9 w-9 place-items-center rounded-full transition-transform hover:-translate-y-0.5"
        title={user.name}
      >
        <Avatar initials={user.avatar} size={36} />
      </button>

      {open && (
        <div className="absolute right-0 top-11 w-72 rounded-2xl border border-[color:var(--color-line-strong)] bg-white p-4 shadow-2xl">
          <div className="flex items-center gap-3 border-b border-[color:var(--color-line)] pb-3">
            <Avatar initials={user.avatar} size={38} />
            <div className="min-w-0">
              <p className="truncate font-serif-face text-sm font-medium text-champagne">{user.name}</p>
              <p className="truncate text-xs text-champagne/60">{user.email}</p>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between rounded-xl border border-[color:var(--color-line)] bg-coffee-2 px-3 py-2.5">
            <div>
              <p className="text-[0.65rem] uppercase tracking-wide text-champagne/60">Wallet balance</p>
              <p className="tnum font-serif-face text-base font-medium text-champagne">{inr(user.balance)}</p>
            </div>
            <Button
              size="sm"
              onClick={() => {
                setWalletOpen(true);
                setOpen(false);
              }}
            >
              Add money
            </Button>
          </div>

          <p className="stamp mt-3 text-whiskey">Switch account</p>
          <div className="mt-2 max-h-56 space-y-1 overflow-y-auto pr-1">
            {users.map((u) => (
              <button
                key={u.id}
                onClick={() => {
                  switchAccount(u.id);
                  setOpen(false);
                }}
                className={cx(
                  "flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-sm transition-colors",
                  u.id === user.id
                    ? "bg-whiskey/10 font-medium text-whiskey"
                    : "text-champagne/80 hover:bg-champagne/5 hover:text-champagne",
                )}
              >
                <Avatar initials={u.avatar} size={24} />
                <span className="truncate">{u.name}</span>
              </button>
            ))}
          </div>

          <div className="mt-3 space-y-1 border-t border-[color:var(--color-line)] pt-3">
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="block rounded-lg px-2 py-1.5 text-sm text-champagne/80 transition-colors hover:bg-champagne/5 hover:text-champagne"
            >
              Admin desk
            </Link>
            <button
              onClick={() => {
                logout();
                setOpen(false);
                router.push("/");
              }}
              className="block w-full rounded-lg px-2 py-1.5 text-left text-sm text-whiskey transition-colors hover:bg-whiskey/10"
            >
              Log out
            </button>
          </div>
        </div>
      )}

      <Wallet open={walletOpen} onClose={() => setWalletOpen(false)} />
    </div>
  );
}
