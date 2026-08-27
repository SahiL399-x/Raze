"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { useStore } from "@/store/useStore";
import { cx, clockLabel } from "@/lib/util";
import { Button } from "@/components/ui";
import AiSettings from "@/components/AiSettings";
import AccountMenu from "@/components/AccountMenu";

const BORROW_NAV = [
  { href: "/", label: "Need Desk" },
  { href: "/browse", label: "Browse" },
  { href: "/exchanges", label: "My Borrows" },
  { href: "/community-requests", label: "Requests" },
  { href: "/impact", label: "Impact" },
];

const LEND_NAV = [
  { href: "/lend", label: "My Listings" },
  { href: "/lend/new", label: "List an Item" },
  { href: "/exchanges", label: "Incoming" },
  { href: "/impact", label: "Impact" },
];

const GUEST_NAV = [
  { href: "/browse", label: "Browse" },
  { href: "/impact", label: "Impact" },
];

export default function Header() {
  const pathname = usePathname();
  const isAuthed = useStore((s) => s.isAuthed());
  const mode = useStore((s) => s.mode);
  const setMode = useStore((s) => s.setMode);
  const now = useStore((s) => s.now());
  const clockOffset = useStore((s) => s.clockOffsetMs);
  const fastForward = useStore((s) => s.fastForward);
  const resetDemo = useStore((s) => s.resetDemo);
  const [devOpen, setDevOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const clockRef = useRef<HTMLDivElement>(null);

  const nav = !isAuthed ? GUEST_NAV : mode === "lend" ? LEND_NAV : BORROW_NAV;

  useEffect(() => {
    if (!devOpen) return;
    const onDown = (e: MouseEvent) => {
      if (clockRef.current && !clockRef.current.contains(e.target as Node)) setDevOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [devOpen]);

  return (
    <header className="sticky top-0 z-50 border-b border-[color:var(--color-line)] bg-[#f6f0d8]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1400px] items-center gap-4 px-5 py-3 lg:px-8">
        {/* wordmark */}
        <Link href="/" className="group flex shrink-0 items-center gap-2 sm:gap-2.5">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-whiskey/50 text-whiskey transition-colors group-hover:bg-whiskey group-hover:text-[#f6f0d8] sm:h-9 sm:w-9">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M12 3a9 9 0 1 0 9 9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.4" />
              <circle cx="12" cy="12" r="2.4" fill="currentColor" />
            </svg>
          </span>
          <span className="whitespace-nowrap font-display text-2xl leading-none tracking-tight text-champagne sm:text-[1.8rem] lg:text-[2.1rem]">
            Campus&nbsp;Circular
          </span>
        </Link>

        {/* nav */}
        <nav className="ml-4 hidden items-center gap-1 lg:flex">
          {nav.map((n) => {
            const active = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                className={cx(
                  "rounded-full px-3.5 py-1.5 text-sm transition-colors duration-300",
                  active ? "font-semibold text-whiskey bg-whiskey/10" : "text-champagne/75 hover:text-champagne hover:bg-champagne/5",
                )}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2.5">
          {/* dev clock control */}
          <div className="relative" ref={clockRef}>
            <button
              onClick={() => setDevOpen((v) => !v)}
              className={cx(
                "hidden items-center gap-2 rounded-full border px-3 py-1.5 text-xs sm:flex transition-colors",
                clockOffset > 0
                  ? "border-whiskey text-whiskey bg-whiskey/10 font-medium"
                  : "border-[color:var(--color-line-strong)] text-champagne/80 hover:border-whiskey hover:text-whiskey",
              )}
              title="Simulated campus clock"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden>
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
                <path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              <span className="tnum">{clockLabel(now)}</span>
            </button>
            {devOpen && (
              <div className="absolute right-0 top-11 w-64 rounded-2xl border border-[color:var(--color-line-strong)] bg-white p-4 shadow-2xl">
                <p className="stamp mb-2 text-whiskey">Demo clock</p>
                <p className="mb-3 text-xs text-champagne/70 leading-relaxed">
                  Advance time to trigger overdue returns, late fees and settlement.
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  {[6, 24, 72].map((h) => (
                    <button
                      key={h}
                      onClick={() => fastForward(h)}
                      className="rounded-lg border border-[color:var(--color-line)] py-1.5 text-xs font-medium text-champagne hover:border-whiskey hover:text-whiskey hover:bg-whiskey/5 transition-colors"
                    >
                      +{h < 24 ? `${h}h` : `${h / 24}d`}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => {
                    resetDemo();
                    setDevOpen(false);
                  }}
                  className="mt-3 w-full rounded-lg border border-whiskey/40 py-1.5 text-xs font-medium text-whiskey hover:bg-whiskey/10 transition-colors"
                >
                  Reset demo data
                </button>
              </div>
            )}
          </div>

          {/* AI settings */}
          <button
            onClick={() => setAiOpen(true)}
            title="AI enrichment settings"
            className="hidden h-9 w-9 place-items-center rounded-full border border-[color:var(--color-line-strong)] text-champagne/70 hover:border-whiskey hover:text-whiskey sm:grid transition-colors"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M12 3v2M12 19v2M3 12h2M19 12h2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              <path d="M12 8l1.2 2.8L16 12l-2.8 1.2L12 16l-1.2-2.8L8 12l2.8-1.2z" fill="currentColor" />
            </svg>
          </button>

          {isAuthed ? (
            <>
              {/* lend/borrow mode toggle */}
              <div className="flex items-center rounded-full border border-[color:var(--color-line-strong)] bg-white/60 p-0.5">
                {(["borrow", "lend"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMode(m)}
                    className={cx(
                      "rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition-all duration-300",
                      mode === m ? "bg-whiskey text-[#f6f0d8] shadow-sm" : "text-champagne/70 hover:text-champagne",
                    )}
                  >
                    {m}
                  </button>
                ))}
              </div>

              <AccountMenu />
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Button href="/login" variant="outline" size="sm">
                Log in
              </Button>
              <Button href="/login" variant="primary" size="sm">
                Sign up
              </Button>
            </div>
          )}
        </div>
      </div>
      <AiSettings open={aiOpen} onClose={() => setAiOpen(false)} />
    </header>
  );
}
