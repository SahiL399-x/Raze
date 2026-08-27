import type { Resource, PlatformConfig, Charges } from "@/lib/types";

/** Compute a transaction from a resource, a number of billing units and platform config. */
export function computeCharges(resource: Resource, units: number, config: PlatformConfig): Charges {
  const u = Math.max(1, Math.round(units));
  const borrowingCharge = Math.max(resource.pricing.minimumCharge, resource.pricing.rate * u);
  const platformFee = Math.max(config.minPlatformFee, Math.round((borrowingCharge * config.platformFeePercent) / 100));
  const deposit = resource.pricing.deposit;
  const total = borrowingCharge + platformFee + deposit;
  return { borrowingCharge, platformFee, deposit, total };
}
