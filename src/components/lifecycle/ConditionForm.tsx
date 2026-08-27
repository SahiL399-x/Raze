"use client";

import { useState } from "react";
import type { Resource, ConditionRecord } from "@/lib/types";
import { checklistItems } from "@/lib/condition";
import { cx } from "@/lib/util";
import { Button, Stamp } from "@/components/ui";

const PHOTO_SWATCHES = ["#2f2016", "#3a2418", "#4a1f1c", "#2a3018", "#3a1f28"];

/** Capture a before/after condition record: checklist + rating + notes + a
 *  simulated photo tag. Toggling a checklist item off simulates damage. */
export default function ConditionForm({
  resource,
  phase,
  onSubmit,
}: {
  resource: Resource;
  phase: "before" | "after";
  onSubmit: (record: ConditionRecord) => void;
}) {
  const items = checklistItems(resource);
  const [checks, setChecks] = useState<Record<string, boolean>>(Object.fromEntries(items.map((i) => [i, true])));
  const [rating, setRating] = useState(5);
  const [notes, setNotes] = useState("");
  const [photo, setPhoto] = useState(phase === "before" ? "#2f2016" : "#2f2016");

  const anyDamage = items.some((i) => !checks[i]);

  return (
    <div>
      <p className="mb-4 text-sm text-champagne/60">
        {phase === "before"
          ? "Log the resource condition at handover. This is the baseline the return is checked against."
          : "Log the resource condition on return. Uncheck anything that changed — it drives the settlement."}
      </p>

      {/* simulated photo */}
      <Stamp>Condition photo</Stamp>
      <div className="mt-2 flex items-center gap-3">
        <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded-xl border border-[color:var(--color-line-strong)]" style={{ background: photo }}>
          <span className="absolute inset-0 grid place-items-center text-[0.6rem] uppercase tracking-widest text-champagne/50">
            {phase} photo
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PHOTO_SWATCHES.map((s) => (
            <button
              key={s}
              data-cursor
              onClick={() => setPhoto(s)}
              className={cx("h-8 w-8 rounded-md border transition-transform hover:scale-110", photo === s ? "border-whiskey" : "border-[color:var(--color-line)]")}
              style={{ background: s }}
              aria-label="Pick photo tone"
            />
          ))}
        </div>
      </div>

      {/* checklist */}
      <Stamp className="mt-5 block">Checklist</Stamp>
      <div className="mt-2 space-y-2">
        {items.map((item) => (
          <label key={item} data-cursor className="flex cursor-pointer items-center justify-between rounded-lg border border-[color:var(--color-line)] bg-balsamico/40 px-3 py-2.5">
            <span className={cx("text-sm", checks[item] ? "text-champagne/80" : "text-overdue line-through")}>{item}</span>
            <input
              type="checkbox"
              checked={checks[item]}
              onChange={(e) => setChecks((c) => ({ ...c, [item]: e.target.checked }))}
              className="h-4 w-4 accent-[color:var(--color-whiskey)]"
            />
          </label>
        ))}
      </div>

      {/* rating */}
      <Stamp className="mt-5 block">Overall condition rating</Stamp>
      <div className="mt-2 flex items-center gap-1.5">
        {[1, 2, 3, 4, 5].map((v) => (
          <button
            key={v}
            data-cursor
            onClick={() => setRating(v)}
            className={cx("text-2xl leading-none transition-transform hover:scale-110", v <= rating ? "text-whiskey" : "text-champagne/20")}
            aria-label={`${v} star`}
          >
            ★
          </button>
        ))}
        <span className="tnum ml-2 text-sm text-champagne/60">{rating}/5</span>
      </div>

      {/* notes */}
      <Stamp className="mt-5 block">Notes</Stamp>
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        rows={2}
        placeholder={phase === "before" ? "e.g. Lens clean, battery full, minor scuff on base." : "e.g. Small scratch on the left corner."}
        className="mt-2 w-full resize-none rounded-xl border border-[color:var(--color-line)] bg-balsamico/40 p-3 text-sm text-champagne placeholder:text-champagne/30 focus:border-whiskey/60 focus:outline-none"
      />

      {anyDamage && phase === "after" && (
        <p className="mt-3 rounded-lg border border-overdue/30 bg-overdue/5 px-3 py-2 text-xs text-overdue">
          Damage flagged — a deduction will be proposed at settlement, and you can raise a dispute.
        </p>
      )}

      <Button
        onClick={() => onSubmit({ checklist: checks, rating, notes, photoSwatch: photo })}
        size="lg"
        className="mt-5 w-full"
      >
        {phase === "before" ? "Confirm hand over" : "Confirm return"}
      </Button>
    </div>
  );
}
