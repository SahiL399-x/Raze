"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/store/useStore";
import { cx, clockLabel } from "@/lib/util";
import type { AppNotification, NotificationType } from "@/lib/types";

const MAX_VISIBLE = 15;

const DOT_COLOR: Record<NotificationType, string> = {
  credit: "bg-champagne",
  settled: "bg-champagne",
  accepted: "bg-champagne",
  rated: "bg-champagne",
  debit: "bg-whiskey",
  flagged: "bg-whiskey",
  suspended: "bg-whiskey",
  cancelled: "bg-whiskey",
  rejected: "bg-whiskey",
  request: "bg-slate",
  offer: "bg-slate",
  returned: "bg-slate",
  handover: "bg-slate",
};

export default function NotificationBell() {
  const router = useRouter();
  const notifications = useStore((s) => s.notifications);
  const currentUserId = useStore((s) => s.currentUserId);
  const unreadCount = useStore((s) => s.unreadCount(s.currentUserId));
  const markNotificationsRead = useStore((s) => s.markNotificationsRead);

  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const mine = notifications.filter((n) => n.userId === currentUserId).slice(0, MAX_VISIBLE);

  const onRowClick = (n: AppNotification) => {
    setOpen(false);
    if (n.link) router.push(n.link);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className={cx(
          "relative grid h-9 w-9 place-items-center rounded-full transition-colors hover:bg-champagne/5",
          open && "bg-champagne/5",
        )}
        title="Notifications"
        aria-label="Notifications"
        aria-haspopup="true"
        aria-expanded={open}
      >
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path
            d="M6 9a6 6 0 1 1 12 0c0 4 1.5 5.5 2 6H4c.5-.5 2-2 2-6Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
            className="text-champagne"
          />
          <path d="M9.5 19a2.5 2.5 0 0 0 5 0" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" className="text-champagne" />
        </svg>
        {unreadCount > 0 && (
          <span className="tnum absolute -top-0.5 -right-0.5 grid min-w-[1.1rem] h-[1.1rem] place-items-center rounded-full bg-whiskey px-1 text-[0.62rem] font-semibold leading-none text-[#f6f0d8]">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-11 w-80 rounded-2xl border border-[color:var(--color-line-strong)] bg-white p-3 shadow-2xl">
          <div className="flex items-center justify-between px-1 pb-2">
            <p className="stamp text-whiskey">Notifications</p>
            {unreadCount > 0 && (
              <button
                onClick={() => markNotificationsRead(currentUserId)}
                className="text-xs font-medium text-champagne/70 transition-colors hover:text-whiskey"
              >
                Mark all read
              </button>
            )}
          </div>

          {mine.length === 0 ? (
            <p className="px-1 py-6 text-center text-sm text-champagne/60">No notifications yet.</p>
          ) : (
            <div className="max-h-96 space-y-1 overflow-y-auto pr-1">
              {mine.map((n) => (
                <button
                  key={n.id}
                  onClick={() => onRowClick(n)}
                  className={cx(
                    "flex w-full items-start gap-2.5 rounded-lg border-l-2 px-2.5 py-2 text-left transition-colors",
                    n.read
                      ? "border-transparent hover:bg-champagne/5"
                      : "border-whiskey bg-whiskey/5 hover:bg-whiskey/10",
                  )}
                >
                  <span className={cx("mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full", DOT_COLOR[n.type])} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-medium text-champagne">{n.title}</span>
                      <span className="tnum shrink-0 text-[0.65rem] text-champagne/50">{clockLabel(n.at)}</span>
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-champagne/60">{n.body}</span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
