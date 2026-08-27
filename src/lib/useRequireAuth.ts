"use client";

import { useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useStore } from "@/store/useStore";

/**
 * Returns a guard function: call it before an interactive action that requires
 * a logged-in student. If the current user is authed, it returns true and does
 * nothing else. If the user is a guest, it redirects to `/login?next=<path>`
 * and returns false so the caller can bail out of the action.
 */
export function useRequireAuth() {
  const router = useRouter();
  const pathname = usePathname();
  const isAuthed = useStore((s) => s.isAuthed);

  return useCallback(
    (next?: string) => {
      if (isAuthed()) return true;
      const target = next ?? pathname ?? "/";
      router.push(`/login?next=${encodeURIComponent(target)}`);
      return false;
    },
    [isAuthed, pathname, router],
  );
}
