import type { Resource, ConditionRecord } from "@/lib/types";

/** A stable checklist for a resource so before/after can be compared item-by-item. */
export function checklistItems(resource: Resource): string[] {
  const base = ["No visible damage or scratches", "Fully functional", "Clean & presentable"];
  if (resource.accessories.length) base.splice(1, 0, "All accessories included");
  return base;
}

export function emptyCondition(resource: Resource): ConditionRecord {
  const checklist: Record<string, boolean> = {};
  for (const k of checklistItems(resource)) checklist[k] = true;
  return { checklist, rating: 5, notes: "", photoSwatch: "#2f2016" };
}
