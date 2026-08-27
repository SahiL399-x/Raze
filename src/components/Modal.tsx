"use client";

import { useEffect } from "react";
import { cx } from "@/lib/util";

export default function Modal({
  open,
  onClose,
  children,
  title,
  wide = false,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center p-4">
      <div className="absolute inset-0 bg-[#113047]/60 backdrop-blur-sm" style={{ animation: "fade 0.3s var(--ease-expo)" }} onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        className={cx(
          "relative max-h-[88vh] w-full overflow-y-auto rounded-3xl border border-[color:var(--color-line-strong)] bg-white p-6 shadow-2xl",
          wide ? "max-w-4xl" : "max-w-lg",
        )}
        style={{ animation: "rise 0.5s var(--ease-expo)" }}
      >
        <div className="mb-4 flex items-center justify-between">
          {title && <h3 className="font-serif-face text-xl text-champagne font-medium">{title}</h3>}
          <button onClick={onClose} className="ml-auto grid h-8 w-8 place-items-center rounded-full border border-[color:var(--color-line)] text-champagne/70 hover:text-whiskey hover:border-whiskey transition-colors">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
