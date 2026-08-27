"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/store/useStore";
import { Button, Stamp, Avatar } from "@/components/ui";
import Modal from "@/components/Modal";
import { useRequireAuth } from "@/lib/useRequireAuth";
import { inr } from "@/lib/util";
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

type Urgency = "Urgent" | "Soon" | "This week" | "Flexible";

const URGENCY_PRESETS: { label: Urgency; chip: string; days: number; time: string }[] = [
  { label: "Urgent", chip: "Urgent · today", days: 0, time: "18:30" },
  { label: "Soon", chip: "Soon · 2 days", days: 2, time: "12:00" },
  { label: "This week", chip: "This week", days: 7, time: "10:00" },
  { label: "Flexible", chip: "Flexible", days: 14, time: "09:00" },
];

function pad(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

function toDateInputValue(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function formatNeededBy(dateStr: string, timeStr: string, urgency: Urgency | null): string {
  if (!dateStr) return urgency ?? "Flexible";
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, (m ?? 1) - 1, d ?? 1);
  const dateLabel = dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
  let timeLabel = "";
  if (timeStr) {
    const [hh, mm] = timeStr.split(":").map(Number);
    const t = new Date();
    t.setHours(hh ?? 0, mm ?? 0, 0, 0);
    timeLabel = t.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
  }
  const prefix = urgency ? `${urgency} · ` : "";
  return timeLabel ? `${prefix}${dateLabel}, ${timeLabel}` : `${prefix}${dateLabel}`;
}

export default function CommunityRequestsPage() {
  const router = useRouter();
  const hydrated = useStore((s) => s.hydrated);
  const authed = useStore((s) => s.isAuthed());
  const requests = useStore((s) => s.communityRequests);
  const getUser = useStore((s) => s.getUser);
  const getResource = useStore((s) => s.getResource);
  const resources = useStore((s) => s.resources);
  const currentUserId = useStore((s) => s.currentUserId);
  const addRequest = useStore((s) => s.addCommunityRequest);
  const respondToRequest = useStore((s) => s.respondToRequest);
  const now = useStore((s) => s.now);
  const requireAuth = useRequireAuth();

  const [need, setNeed] = useState("");
  const [cat, setCat] = useState<Category | "Bundle">("Bundle");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [urgency, setUrgency] = useState<Urgency | null>(null);

  const [offerFor, setOfferFor] = useState<string | null>(null);
  const [selectedResourceId, setSelectedResourceId] = useState<string | null>(null);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (hydrated && !authed) router.push("/login?next=/community-requests");
  }, [hydrated, authed, router]);

  if (!hydrated) return null;
  if (hydrated && !authed) return null;

  const myResources = resources.filter((r) => r.ownerId === currentUserId);
  const activeRequest = requests.find((r) => r.id === offerFor) ?? null;

  function applyPreset(preset: (typeof URGENCY_PRESETS)[number]) {
    const base = new Date(now());
    base.setDate(base.getDate() + preset.days);
    setDate(toDateInputValue(base));
    setTime(preset.time);
    setUrgency(preset.label);
  }

  function closeOfferModal() {
    setOfferFor(null);
    setSelectedResourceId(null);
    setNote("");
  }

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

          <p className="mt-4 text-xs font-medium text-champagne/70">Urgency</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {URGENCY_PRESETS.map((p) => (
              <button
                key={p.label}
                onClick={() => applyPreset(p)}
                className={`rounded-full border px-2.5 py-1 text-xs transition-colors ${urgency === p.label ? "border-whiskey bg-whiskey text-[#f6f0d8] font-medium" : "border-[color:var(--color-line-strong)] bg-white/60 text-champagne/75 hover:border-whiskey hover:text-champagne"}`}
              >
                {p.chip}
              </button>
            ))}
          </div>

          <p className="mt-4 text-xs font-medium text-champagne/70">Needed by</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <input
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setUrgency(null);
              }}
              className="tnum w-full rounded-xl border border-[color:var(--color-line-strong)] bg-white p-2.5 text-sm text-champagne focus:border-whiskey focus:outline-none"
            />
            <input
              type="time"
              value={time}
              onChange={(e) => {
                setTime(e.target.value);
                setUrgency(null);
              }}
              className="tnum w-full rounded-xl border border-[color:var(--color-line-strong)] bg-white p-2.5 text-sm text-champagne focus:border-whiskey focus:outline-none"
            />
          </div>

          <Button
            className="mt-4 w-full"
            disabled={!need.trim()}
            onClick={() => {
              if (!requireAuth("/community-requests")) return;
              const neededBy = formatNeededBy(date, time, urgency);
              addRequest(need.trim(), cat, neededBy);
              setNeed("");
              setDate("");
              setTime("");
              setUrgency(null);
            }}
          >
            Post to campus
          </Button>
        </div>

        {/* list */}
        <div className="space-y-4">
          {requests.map((r) => {
            const u = getUser(r.userId);
            const isMine = r.userId === currentUserId;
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

                {r.responses.length > 0 && (
                  <div className="mt-4 space-y-2 border-t border-[color:var(--color-line)] pt-3">
                    {r.responses.map((resp, i) => {
                      const offerer = getUser(resp.userId);
                      const item = getResource(resp.resourceId);
                      return (
                        <div key={i} className="flex items-start gap-2 rounded-xl bg-coffee-2/60 p-2.5 text-xs">
                          <Avatar initials={offerer?.avatar ?? "?"} size={24} />
                          <div>
                            <p className="text-champagne">
                              <span className="font-medium">{offerer?.name ?? "Someone"}</span> offered{" "}
                              <span className="font-medium">{item?.title ?? "an item"}</span>
                            </p>
                            {resp.note && <p className="mt-0.5 text-champagne/60">{resp.note}</p>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="mt-4 flex items-center justify-between border-t border-[color:var(--color-line)] pt-3">
                  <span className="text-xs text-champagne/60">
                    {r.responses.length ? `${r.responses.length} offer${r.responses.length > 1 ? "s" : ""}` : "No offers yet"}
                  </span>
                  {!isMine && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        if (!requireAuth("/community-requests")) return;
                        setOfferFor(r.id);
                      }}
                    >
                      Offer an item
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Modal open={!!activeRequest} onClose={closeOfferModal} title="Offer an item">
        {activeRequest && (
          <div>
            <p className="text-sm text-champagne/70">
              Responding to “{activeRequest.needText}”
            </p>

            {myResources.length === 0 ? (
              <p className="mt-4 text-sm text-champagne/70">
                You have no listings to offer —{" "}
                <a href="/lend/new" className="font-medium text-whiskey hover:underline">
                  list one first
                </a>
                .
              </p>
            ) : (
              <>
                <div className="mt-4 max-h-64 space-y-2 overflow-y-auto">
                  {myResources.map((res) => (
                    <button
                      key={res.id}
                      onClick={() => setSelectedResourceId(res.id)}
                      className={`flex w-full items-center justify-between rounded-xl border p-3 text-left text-sm transition-colors ${
                        selectedResourceId === res.id
                          ? "border-whiskey bg-whiskey/10"
                          : "border-[color:var(--color-line-strong)] bg-white/60 hover:border-whiskey"
                      }`}
                    >
                      <span className="text-champagne font-medium">{res.title}</span>
                      <span className="tnum text-champagne/70">
                        {inr(res.pricing.rate)}/{res.pricing.model === "hourly" ? "hr" : "day"}
                      </span>
                    </button>
                  ))}
                </div>

                <p className="mt-4 text-xs font-medium text-champagne/70">Note (optional)</p>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={2}
                  placeholder="e.g. Available from tomorrow morning, pickup at the hostel gate."
                  className="mt-2 w-full resize-none rounded-xl border border-[color:var(--color-line-strong)] bg-white p-2.5 text-sm text-champagne placeholder:text-champagne/45 focus:border-whiskey focus:outline-none"
                />

                <Button
                  className="mt-4 w-full"
                  disabled={!selectedResourceId}
                  onClick={() => {
                    if (!selectedResourceId) return;
                    respondToRequest(activeRequest.id, selectedResourceId, note.trim());
                    closeOfferModal();
                  }}
                >
                  Send offer
                </Button>
              </>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
