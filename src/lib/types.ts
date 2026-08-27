// ============================================================
// Campus Circular — domain types (all client-side, mock data)
// ============================================================

export type Condition = "Excellent" | "Good" | "Fair";

export type ResourceStatus = "pending_approval" | "approved" | "flagged";

export type Category =
  | "Photography"
  | "Computing"
  | "Audio & Music"
  | "Sports"
  | "Academics"
  | "Tools"
  | "Events";

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string; // initials-based; rendered as a stamped monogram
  department: string;
  year: string;
  verified: boolean;
  trustScore: number; // 0–100
  rating: number; // 0–5
  ratingCount: number;
  successfulExchanges: number;
  lateReturns: number;
  disputes: number;
  location: { block: string; distanceMeters: number };
  suspended?: boolean;
  balance: number; // campus wallet balance, in rupees
}

export interface UsageEntry {
  by: string; // borrower name
  when: string; // human label e.g. "Mar 2026"
  note: string;
}

export interface Pricing {
  model: "hourly" | "daily";
  rate: number;
  minimumCharge: number;
  deposit: number;
  lateFeePerHour: number;
  replacementValue: number;
}

export interface Resource {
  id: string;
  ownerId: string;
  title: string;
  category: Category;
  image: string; // path under /assets or a css-swatch key
  swatch?: string; // fallback tint when no photo
  description: string;
  condition: Condition;
  accessories: string[];
  availability: { status: "Available" | "Unavailable"; unavailableDates: string[] };
  location: { block: string; distanceMeters: number };
  pricing: Pricing;
  borrowingConditions: string[];
  rating: number;
  usageHistory: UsageEntry[];
  status: ResourceStatus;
  // intent-engine hints (which need-bundles this can satisfy)
  tags: string[];
}

export type ExchangeState =
  | "Requested"
  | "Accepted"
  | "Handover"
  | "Borrowed"
  | "ReturnDue"
  | "Returned"
  | "Inspection"
  | "Settlement"
  | "Rated";

export const LIFECYCLE: ExchangeState[] = [
  "Requested",
  "Accepted",
  "Handover",
  "Borrowed",
  "ReturnDue",
  "Returned",
  "Inspection",
  "Settlement",
  "Rated",
];

export interface TimelineEntry {
  state: ExchangeState;
  at: number; // epoch ms (simulated clock)
  note: string;
}

export interface ConditionRecord {
  checklist: Record<string, boolean>; // item -> ok?
  rating: number; // 0–5
  notes: string;
  photoSwatch: string; // stand-in for a photo (a tinted luggage tag)
}

export interface Charges {
  borrowingCharge: number;
  platformFee: number;
  deposit: number;
  total: number;
}

export interface Settlement {
  lateHours: number;
  lateFee: number;
  damageDeduction: number;
  depositRefunded: number;
  netToOwner: number;
}

export interface Dispute {
  raisedBy: string; // userId
  reason: string;
  evidence: string[];
  status: "Open" | "Under Review" | "Resolved";
  resolution?: string;
}

export interface Exchange {
  id: string;
  resourceId: string;
  ownerId: string;
  borrowerId: string;
  state: ExchangeState;
  timeline: TimelineEntry[];
  duration: { from: number; to: number }; // borrow window (epoch ms)
  charges: Charges;
  conditionBefore: ConditionRecord | null;
  conditionAfter: ConditionRecord | null;
  settlement: Settlement | null;
  dispute: Dispute | null;
  ratings: { ownerToBorrower: number | null; borrowerToOwner: number | null };
}

export interface CommunityRequest {
  id: string;
  userId: string;
  needText: string;
  category: Category | "Bundle";
  neededBy: string;
  responses: { userId: string; resourceId: string; note: string }[];
}

export interface PlatformConfig {
  platformFeePercent: number;
  minPlatformFee: number;
  lateFeeGraceHours: number;
}

// ============================================================
// NOTIFICATIONS
// ============================================================
export type NotificationType =
  | "request"
  | "accepted"
  | "handover"
  | "returned"
  | "settled"
  | "rated"
  | "flagged"
  | "suspended"
  | "cancelled"
  | "rejected"
  | "credit"
  | "debit"
  | "offer";

export interface AppNotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  at: number;
  read: boolean;
  link?: string;
}
