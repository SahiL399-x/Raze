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
              "rounded-full border px-3 py-1 text-xs",
              statusTone === "settled" && "border-settled/45 bg-settled/10 text-settled",
              statusTone === "custody" && "border-custody/45 bg-custody/10 text-custody",
              statusTone === "overdue" && "border-overdue/45 bg-overdue/10 text-overdue",
            )}
          >
            {d.status}
          </span>
        </div>
        <p className="mt-3 text-sm text-champagne/80">“{d.reason}”</p>
        <p className="mt-1 text-xs text-champagne/45">Raised by {by?.name}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {d.evidence.map((e) => (
            <span key={e} className="rounded-md border border-[color:var(--color-line)] bg-balsamico/40 px-2 py-1 text-[0.68rem] text-champagne/60">
              {e}
            </span>
          ))}
        </div>
        {d.resolution && (
          <div className="mt-3 rounded-lg border border-settled/30 bg-settled/5 p-3 text-sm text-settled">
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
          <p className="text-sm text-champagne/60">Report damage or loss and open a dispute for the desk to review.</p>
          <Button variant="outline" size="sm" onClick={() => setOpen(true)}>Raise dispute</Button>
        </div>
      ) : (
        <div className="mt-3">
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={2}
            placeholder="Describe what went wrong…"
            className="w-full resize-none rounded-xl border border-[color:var(--color-line)] bg-balsamico/40 p-3 text-sm text-champagne placeholder:text-champagne/30 focus:border-whiskey/60 focus:outline-none"
          />
          <p className="mt-3 text-xs text-champagne/50">Attach evidence</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {EVIDENCE.map((e) => {
              const on = evidence.includes(e);
              return (
                <button
                  key={e}
                  data-cursor
                  onClick={() => setEvidence((cur) => (on ? cur.filter((x) => x !== e) : [...cur, e]))}
                  className={cx("rounded-md border px-2.5 py-1 text-[0.68rem]", on ? "border-whiskey bg-whiskey/10 text-whiskey" : "border-[color:var(--color-line)] text-champagne/55")}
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
