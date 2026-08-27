"use client";

import { useState } from "react";
import { useStore } from "@/store/useStore";
import { Button, Stamp, Avatar } from "@/components/ui";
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
  const requests = useStore((s) => s.communityRequests);
  const getUser = useStore((s) => s.getUser);
  const addRequest = useStore((s) => s.addCommunityRequest);

  const [need, setNeed] = useState("");
  const [cat, setCat] = useState<Category | "Bundle">("Bundle");
  const [by, setBy] = useState("This week");

  return (
    <div className="mx-auto max-w-[1100px] px-5 py-10 lg:px-8">
      <Stamp>When the shelf comes up empty</Stamp>
      <h1 className="mt-2 font-display text-5xl leading-none text-champagne md:text-6xl">Community requests</h1>
      <p className="mt-3 max-w-lg text-champagne/55">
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
            className="mt-3 w-full resize-none rounded-xl border border-[color:var(--color-line)] bg-balsamico/40 p-3 text-sm text-champagne placeholder:text-champagne/30 focus:border-whiskey/60 focus:outline-none"
          />
          <p className="mt-4 text-xs text-champagne/50">Category</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                data-cursor
                onClick={() => setCat(c)}
                className={`rounded-full border px-2.5 py-1 text-xs transition-colors ${cat === c ? "border-whiskey bg-whiskey/10 text-whiskey" : "border-[color:var(--color-line)] text-champagne/55"}`}
              >
                {c}
              </button>
            ))}
          </div>
          <p className="mt-4 text-xs text-champagne/50">Needed by</p>
          <input
            value={by}
            onChange={(e) => setBy(e.target.value)}
            className="mt-2 w-full rounded-xl border border-[color:var(--color-line)] bg-balsamico/40 p-2.5 text-sm text-champagne focus:border-whiskey/60 focus:outline-none"
          />
          <Button
            className="mt-4 w-full"
            disabled={!need.trim()}
            onClick={() => {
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
                      <p className="text-champagne">“{r.needText}”</p>
                      <p className="mt-1 text-xs text-champagne/45">
                        {u?.name} · needed by <span className="tnum">{r.neededBy}</span>
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full border border-[color:var(--color-line-strong)] px-2.5 py-0.5 text-[0.65rem] uppercase tracking-widest text-champagne/60">
                    {r.category}
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-[color:var(--color-line)] pt-3">
                  <span className="text-xs text-champagne/45">
                    {r.responses.length ? `${r.responses.length} offer${r.responses.length > 1 ? "s" : ""}` : "No offers yet"}
                  </span>
                  <Button variant="outline" size="sm">Offer to lend</Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
