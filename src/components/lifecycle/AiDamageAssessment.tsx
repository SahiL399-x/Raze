"use client";

import { useState } from "react";
import { useStore } from "@/store/useStore";
import type { Exchange, Resource } from "@/lib/types";
import { hasApiKey, aiAssessDamage, type AiDamage } from "@/lib/ai";
import { inr } from "@/lib/util";
import { Button } from "@/components/ui";

export default function AiDamageAssessment({ exchange, resource }: { exchange: Exchange; resource: Resource }) {
  const settle = useStore((s) => s.settle);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AiDamage | null>(null);
  const [failed, setFailed] = useState(false);

  if (!hasApiKey() || !exchange.conditionBefore || !exchange.conditionAfter) return null;

  async function run() {
    setLoading(true);
    setFailed(false);
    const out = await aiAssessDamage(exchange.conditionBefore!, exchange.conditionAfter!, resource);
    setLoading(false);
    if (out) setResult(out);
    else setFailed(true);
  }

  return (
    <div className="mt-4 rounded-xl border border-whiskey/30 bg-whiskey/5 p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-sm font-semibold text-whiskey">
          <span>✦</span> AI damage assessment
        </p>
        {!result && (
          <Button size="sm" variant="outline" onClick={run} disabled={loading}>
            {loading ? "Assessing…" : "Assess condition"}
          </Button>
        )}
      </div>

      {failed && <p className="mt-2 text-xs text-champagne/70">Model unavailable — use the rule-based deduction instead.</p>}

      {result && (
        <div className="mt-3">
          <p className="text-sm font-medium text-champagne">{result.summary}</p>
          <p className="mt-2 text-xs italic text-champagne/70">{result.justification}</p>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[color:var(--color-line)] bg-coffee-2 p-3">
            <div>
              <p className="text-[0.7rem] uppercase tracking-widest text-champagne/70 font-medium">Suggested deduction</p>
              <p className="tnum text-xl font-bold text-whiskey">{inr(result.suggestedDeduction)}</p>
            </div>
            {exchange.state === "Inspection" && (
              <Button size="sm" onClick={() => settle(exchange.id, result.suggestedDeduction)}>
                Settle with this deduction
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
