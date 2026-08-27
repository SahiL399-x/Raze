"use client";

import { useEffect } from "react";
import { useStore } from "@/store/useStore";

/** Loads persisted state from localStorage on mount (seed is the SSR default,
 *  so first paint matches and there's no hydration mismatch). */
export default function StoreGate({ children }: { children: React.ReactNode }) {
  const hydrate = useStore((s) => s.hydrate);
  useEffect(() => {
    hydrate();
  }, [hydrate]);
  return <>{children}</>;
}
