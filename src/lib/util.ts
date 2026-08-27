import clsx, { type ClassValue } from "clsx";

export const cx = (...a: ClassValue[]) => clsx(a);

/** ₹ with thousands separators, no decimals. */
export function inr(n: number): string {
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

export function initials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

/** distance in a friendly campus label */
export function dist(m: number): string {
  if (m <= 0) return "on site";
  if (m < 1000) return `${m} m`;
  return `${(m / 1000).toFixed(1)} km`;
}

/** short clock label from epoch ms */
export function clockLabel(ms: number): string {
  const d = new Date(ms);
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export function hoursBetween(a: number, b: number): number {
  return (b - a) / 3_600_000;
}
