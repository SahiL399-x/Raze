"use client";

import { useState } from "react";
import { useStore } from "@/store/useStore";
import type { Exchange } from "@/lib/types";
import { cx } from "@/lib/util";
import { Button, Stamp } from "@/components/ui";

const EVIDENCE = ["Before photo", "After photo", "Close-up of damage", "Chat screenshot"];

export default function DisputePanel({ exchange, canRaise }: { exchange: Exchange; canRaise: boolean }) {
  const raiseDispute = useStore((s) => s.raiseDispute);
  const currentUserId = useStore((s) => s.currentUserId);
  const getUser = useStore((s) => s.getUser);
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [evidence, setEvidence] = useState<string[]>(["Before photo", "After photo"]);

  const d = exchange.dispute;

  if (d) {
    const by = getUser(d.raisedBy);
    const statusTone = d.status === "Resolved" ? "settled" : d.status === "Under Review" ? "custody" : "overdue";
    return (
      <div className="tag-card p-6">
        <div className="flex items-center justify-between">
          <Stamp>Dispute</Stamp>
          <span
            className={cx(
              "rounded-full border px-3 py-1 text-xs font-semibold",
              statusTone === "settled" && "border-champagne/40 bg-champagne/10 text-champagne",
              statusTone === "custody" && "border-whiskey/45 bg-whiskey/10 text-whiskey",
              statusTone === "overdue" && "border-whiskey/45 bg-whiskey/10 text-whiskey",
            )}
          >
            {d.status}
          </span>
        </div>
        <p className="mt-3 text-sm font-medium text-champagne leading-relaxed">“{d.reason}”</p>
        <p className="mt-1 text-xs text-champagne/70 font-medium">Raised by {by?.name}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {d.evidence.map((e) => (
            <span key={e} className="rounded-md border border-[color:var(--color-line)] bg-coffee-2 px-2 py-1 text-[0.68rem] font-medium text-champagne/80">
              {e}
            </span>
          ))}
        </div>
        {d.resolution && (
          <div className="mt-3 rounded-lg border border-champagne/30 bg-champagne/5 p-3 text-sm text-champagne font-medium">
            Resolution: {d.resolution}
          </div>
        )}
      </div>
    );
  }

  if (!canRaise) return null;

  return (
    <div className="tag-card p-6">
      <Stamp>Something wrong?</Stamp>
      {!open ? (
        <div className="mt-2 flex items-center justify-between gap-3">
          <p className="text-sm text-champagne/75 leading-relaxed">Report damage or loss and open a dispute for the desk to review.</p>
          <Button variant="outline" size="sm" onClick={() => setOpen(true)}>Raise dispute</Button>
        </div>
      ) : (
        <div className="mt-3">
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={2}
            placeholder="Describe what went wrong…"
            className="w-full resize-none rounded-xl border border-[color:var(--color-line-strong)] bg-white p-3 text-sm text-champagne placeholder:text-champagne/45 focus:border-whiskey focus:outline-none"
          />
          <p className="mt-3 text-xs font-medium text-champagne/70">Attach evidence</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {EVIDENCE.map((e) => {
              const on = evidence.includes(e);
              return (
                <button
                  key={e}
                  onClick={() => setEvidence((cur) => (on ? cur.filter((x) => x !== e) : [...cur, e]))}
                  className={cx("rounded-md border px-2.5 py-1 text-[0.68rem] font-medium transition-colors", on ? "border-whiskey bg-whiskey text-[#f6f0d8]" : "border-[color:var(--color-line-strong)] bg-white/60 text-champagne/75 hover:border-whiskey")}
                >
                  {e}
                </button>
              );
            })}
          </div>
          <Button
            size="sm"
            className="mt-4"
            disabled={!reason.trim()}
            onClick={() =>
              raiseDispute(exchange.id, { raisedBy: currentUserId, reason, evidence, status: "Under Review", resolution: undefined })
            }
          >
            Submit dispute
          </Button>
        </div>
      )}
    </div>
  );
}
