"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/store/useStore";
import { Button, Stamp, Avatar } from "@/components/ui";
import { useRequireAuth } from "@/lib/useRequireAuth";
import type { Category } from "@/lib/types";

const CATEGORIES: (Category | "Bundle")[] = [
  "Bundle",
  "Photography",
  "Computing",
  "Audio & Music",
  "Sports",
  "Academics",
  "Tools",
  "Events",
];

export default function CommunityRequestsPage() {
  const router = useRouter();
  const hydrated = useStore((s) => s.hydrated);
  const authed = useStore((s) => s.isAuthed());
  const requests = useStore((s) => s.communityRequests);
  const getUser = useStore((s) => s.getUser);
  const addRequest = useStore((s) => s.addCommunityRequest);
  const requireAuth = useRequireAuth();

  const [need, setNeed] = useState("");
  const [cat, setCat] = useState<Category | "Bundle">("Bundle");
  const [by, setBy] = useState("This week");

  useEffect(() => {
    if (hydrated && !authed) router.push("/login?next=/community-requests");
  }, [hydrated, authed, router]);

  if (!hydrated) return null;
  if (hydrated && !authed) return null;

  return (
    <div className="mx-auto max-w-[1100px] px-5 py-10 lg:px-8">
      <Stamp>When the shelf comes up empty</Stamp>
      <h1 className="mt-2 font-display text-5xl leading-none text-champagne md:text-6xl">Community requests</h1>
      <p className="mt-3 max-w-lg text-champagne/75 leading-relaxed">
        Nothing matched? Post what you need — owners across campus can offer their gear.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
        {/* post form */}
        <div className="tag-card h-fit p-6 lg:sticky lg:top-24">
          <Stamp>Post a request</Stamp>
          <textarea
            value={need}
            onChange={(e) => setNeed(e.target.value)}
            rows={3}
            placeholder="e.g. Need a DSLR + tripod for a documentary shoot this weekend."
            className="mt-3 w-full resize-none rounded-xl border border-[color:var(--color-line-strong)] bg-white p-3 text-sm text-champagne placeholder:text-champagne/45 focus:border-whiskey focus:outline-none"
          />
          <p className="mt-4 text-xs font-medium text-champagne/70">Category</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`rounded-full border px-2.5 py-1 text-xs transition-colors ${cat === c ? "border-whiskey bg-whiskey text-[#f6f0d8] font-medium" : "border-[color:var(--color-line-strong)] bg-white/60 text-champagne/75 hover:border-whiskey hover:text-champagne"}`}
              >
                {c}
              </button>
            ))}
          </div>
          <p className="mt-4 text-xs font-medium text-champagne/70">Needed by</p>
          <input
            value={by}
            onChange={(e) => setBy(e.target.value)}
            className="mt-2 w-full rounded-xl border border-[color:var(--color-line-strong)] bg-white p-2.5 text-sm text-champagne focus:border-whiskey focus:outline-none"
          />
          <Button
            className="mt-4 w-full"
            disabled={!need.trim()}
            onClick={() => {
              if (!requireAuth("/community-requests")) return;
              addRequest(need.trim(), cat, by.trim() || "Soon");
              setNeed("");
            }}
          >
            Post to campus
          </Button>
        </div>

        {/* list */}
        <div className="space-y-4">
          {requests.map((r) => {
            const u = getUser(r.userId);
            return (
              <div key={r.id} data-io className="io tag-card p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <Avatar initials={u?.avatar ?? "?"} size={40} />
                    <div>
                      <p className="text-champagne font-medium">“{r.needText}”</p>
                      <p className="mt-1 text-xs text-champagne/60">
                        {u?.name} · needed by <span className="tnum font-medium text-champagne">{r.neededBy}</span>
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full border border-[color:var(--color-line-strong)] bg-coffee-2 px-2.5 py-0.5 text-[0.65rem] font-medium uppercase tracking-widest text-champagne/80">
                    {r.category}
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-[color:var(--color-line)] pt-3">
                  <span className="text-xs text-champagne/60">
                    {r.responses.length ? `${r.responses.length} offer${r.responses.length > 1 ? "s" : ""}` : "No offers yet"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
