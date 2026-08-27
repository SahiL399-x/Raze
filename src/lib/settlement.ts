import type { Resource, Exchange, Settlement, ConditionRecord } from "@/lib/types";
import { hoursBetween } from "@/lib/util";

/**
 * Compute late hours past the return deadline (after grace), given "now".
 */
export function lateHours(exchange: Exchange, now: number, graceHours: number): number {
  const overshoot = hoursBetween(exchange.duration.to, now);
  const past = Math.max(0, overshoot - graceHours);
  return Math.ceil(past);
}

/**
 * Damage deduction derived from the after-condition checklist:
 * each failed check costs a fraction of replacement value, capped at the deposit.
 */
export function damageFromChecklist(
  before: ConditionRecord | null,
  after: ConditionRecord | null,
  resource: Resource,
  deposit: number,
): number {
  if (!before || !after) return 0;
  let failed = 0;
  for (const key of Object.keys(after.checklist)) {
    const wasOk = before.checklist[key] !== false;
    const nowOk = after.checklist[key];
    if (wasOk && !nowOk) failed++;
  }
  if (failed === 0) return 0;
  // 6% of replacement value per newly-failed item, capped at deposit.
  const raw = failed * resource.pricing.replacementValue * 0.06;
  return Math.min(Math.round(raw), deposit);
}

/**
 * Full settlement math. Non-refundable borrowing fee + platform fee already
 * charged up front; here we compute late fee, damage deduction, refund and
 * net-to-owner.
 */
export function computeSettlement(
  exchange: Exchange,
  resource: Resource,
  now: number,
  graceHours: number,
  damageDeductionOverride?: number,
): Settlement {
  const late = lateHours(exchange, now, graceHours);
  const lateFee = late * resource.pricing.lateFeePerHour;
  const damageDeduction =
    damageDeductionOverride ??
    damageFromChecklist(exchange.conditionBefore, exchange.conditionAfter, resource, exchange.charges.deposit);

  const deposit = exchange.charges.deposit;
  const depositRefunded = Math.max(0, deposit - lateFee - damageDeduction);
  // Owner keeps the borrowing charge + any late fee + damage recovered.
  const netToOwner = exchange.charges.borrowingCharge + lateFee + damageDeduction;

  return { lateHours: late, lateFee, damageDeduction, depositRefunded, netToOwner };
}
