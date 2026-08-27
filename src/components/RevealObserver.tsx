"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Toggles `.in` on any `[data-io]` element as it scrolls into view. */
export default function RevealObserver() {
  const pathname = usePathname();
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );

    const scan = () => document.querySelectorAll("[data-io]:not(.in)").forEach((el) => io.observe(el));
    scan();
    // catch elements added after mount (route content, modals)
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);

  return null;
}
