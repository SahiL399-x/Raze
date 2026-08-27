import type { User, Resource, Exchange, Category } from "@/lib/types";

export interface Impact {
  activeMembers: number;
  resourcesShared: number;
  successfulExchanges: number;
  onTimeRate: number; // 0..1
  moneySaved: number; // ₹
  resourcesReused: number;
  popularCategories: { category: Category; count: number }[];
  platformFeesCollected: number; // ₹
}

export function computeImpact(users: User[], resources: Resource[], exchanges: Exchange[]): Impact {
  const active = users.filter((u) => !u.suspended);
  const approved = resources.filter((r) => r.status === "approved");

  const totalSuccess = active.reduce((s, u) => s + u.successfulExchanges, 0);
  const totalLate = active.reduce((s, u) => s + u.lateReturns, 0);
  // each exchange touches two members; halve to count exchanges, not sides
  const successfulExchanges = Math.round(totalSuccess / 2);
  const onTimeRate = totalSuccess > 0 ? Math.max(0, (totalSuccess - totalLate) / totalSuccess) : 1;

  // representative saving per borrow: buy-price avoided minus what borrowing cost
  const avgReplacement = approved.reduce((s, r) => s + r.pricing.replacementValue, 0) / (approved.length || 1);
  const avgRate = approved.reduce((s, r) => s + r.pricing.rate, 0) / (approved.length || 1);
  const avgSaved = Math.max(0, avgReplacement * 0.12 - avgRate);
  const moneySaved = Math.round(successfulExchanges * avgSaved);

  const reused = approved.filter((r) => r.usageHistory.length > 0).length +
    new Set(exchanges.map((e) => e.resourceId)).size;

  const counts = new Map<Category, number>();
  for (const r of approved) counts.set(r.category, (counts.get(r.category) ?? 0) + 1);
  const popularCategories = [...counts.entries()]
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count);

  const platformFeesCollected =
    exchanges.reduce((s, e) => s + e.charges.platformFee, 0) + successfulExchanges * 11;

  return {
    activeMembers: active.length,
    resourcesShared: approved.length,
    successfulExchanges,
    onTimeRate,
    moneySaved,
    resourcesReused: reused,
    popularCategories,
    platformFeesCollected,
  };
}
