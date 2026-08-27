import type { Resource, User } from "@/lib/types";
import { DAY } from "@/data/seed";

// ============================================================
// Layer A — offline intent engine.
// Always runs, always renders. Turns a natural-language need into a
// ranked bundle of resources with a transparent "why this match" score.
// ============================================================

export interface IntentDef {
  key: string;
  label: string; // human bundle name
  triggers: string[]; // words in the sentence that fire this intent
  slots: { tag: string; label: string }[]; // ordered bundle items
}

export const INTENTS: IntentDef[] = [
  {
    key: "reel",
    label: "Content shoot kit",
    triggers: ["reel", "video", "shoot", "vlog", "film", "record", "youtube", "content", "aftermovie"],
    slots: [
      { tag: "camera", label: "Camera" },
      { tag: "tripod", label: "Tripod" },
      { tag: "microphone", label: "Microphone" },
      { tag: "lighting", label: "Lighting" },
    ],
  },
  {
    key: "presentation",
    label: "Presentation kit",
    triggers: ["presentation", "seminar", "present", "slides", "pitch", "screening", "demo day"],
    slots: [
      { tag: "projector", label: "Projector" },
      { tag: "laser pointer", label: "Laser clicker" },
      { tag: "hdmi", label: "HDMI cable" },
    ],
  },
  {
    key: "exam",
    label: "Exam kit",
    triggers: ["exam", "test", "viva", "paper", "semester"],
    slots: [
      { tag: "calculator", label: "Scientific calculator" },
      { tag: "textbook", label: "Textbook" },
      { tag: "drafter", label: "Drafter set" },
    ],
  },
  {
    key: "trek",
    label: "Trek & trip kit",
    triggers: ["trek", "trip", "camping", "camp", "hike", "outdoor"],
    slots: [
      { tag: "tent", label: "Tent" },
      { tag: "backpack", label: "Backpack" },
    ],
  },
  {
    key: "band",
    label: "Jam & performance kit",
    triggers: ["band", "jam", "performance", "gig", "open mic", "music", "perform", "rehearsal"],
    slots: [
      { tag: "guitar", label: "Guitar" },
      { tag: "amplifier", label: "Amplifier" },
      { tag: "keyboard", label: "Keyboard" },
    ],
  },
  {
    key: "fest",
    label: "Fest & decor kit",
    triggers: ["fest", "event", "decor", "party", "festival", "stall", "cultural", "fair"],
    slots: [
      { tag: "speakers", label: "Speakers" },
      { tag: "extension board", label: "Extension board" },
      { tag: "banner stand", label: "Banner stand" },
      { tag: "fairy lights", label: "Fairy lights" },
    ],
  },
  {
    key: "sports",
    label: "Sports kit",
    triggers: ["sports", "match", "game", "tournament", "play", "cricket", "football", "badminton"],
    slots: [
      { tag: "cricket", label: "Cricket kit" },
      { tag: "football", label: "Football" },
      { tag: "badminton", label: "Badminton rackets" },
      { tag: "net", label: "Net" },
    ],
  },
];

export interface ParsedNeed {
  raw: string;
  intent: IntentDef | null;
  neededByLabel: string | null;
  neededByMs: number | null;
  budgetCeiling: number | null;
  keywords: string[];
}

export function parseNeed(raw: string, now: number): ParsedNeed {
  const text = raw.toLowerCase();
  const tokens = text.replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);

  // intent match — score each intent by trigger hits, take the best
  let best: IntentDef | null = null;
  let bestHits = 0;
  for (const intent of INTENTS) {
    let hits = 0;
    for (const trig of intent.triggers) {
      if (text.includes(trig)) hits++;
    }
    if (hits > bestHits) {
      bestHits = hits;
      best = intent;
    }
  }

  // urgency
  let neededByMs: number | null = null;
  let neededByLabel: string | null = null;
  if (/\btonight\b|\btoday\b|\bnow\b|\basap\b/.test(text)) {
    neededByMs = now + 8 * 3_600_000;
    neededByLabel = "Today";
  } else if (/\btomorrow\b/.test(text)) {
    neededByMs = now + DAY;
    neededByLabel = "Tomorrow";
  } else if (/\bnext week\b/.test(text)) {
    neededByMs = now + 7 * DAY;
    neededByLabel = "Next week";
  } else if (/\bweekend\b/.test(text)) {
    neededByMs = now + 3 * DAY;
    neededByLabel = "This weekend";
  }

  // budget
  let budgetCeiling: number | null = null;
  const m = text.match(/(?:under|below|less than|upto|up to|within|max)\s*₹?\s*(\d+)/);
  if (m) budgetCeiling = parseInt(m[1], 10);

  return { raw, intent: best, neededByLabel, neededByMs, budgetCeiling, keywords: tokens };
}

// ---- scoring ----
const WEIGHTS = {
  suitability: 0.3,
  availability: 0.2,
  distance: 0.15,
  trust: 0.15,
  condition: 0.1,
  cost: 0.1,
};
const MAX_DIST = 800; // metres across campus
const REF_RATE = 300; // reference daily rate for cost normalisation
const CONDITION_SCORE: Record<string, number> = { Excellent: 1, Good: 0.72, Fair: 0.45 };

export interface ScorePart {
  key: keyof typeof WEIGHTS;
  label: string; // short "why" chip
  value: number; // 0..1
}

export interface ScoredResource {
  resource: Resource;
  owner: User | undefined;
  total: number; // 0..100 (includes availability)
  fit: number; // 0..100 suitability of the item ignoring availability
  parts: ScorePart[];
}

export function scoreResource(
  resource: Resource,
  owner: User | undefined,
  ctx: { wantTag?: string; keywords: string[]; budgetCeiling: number | null },
): ScoredResource {
  // suitability = tag/keyword overlap strength
  let suit = 0;
  if (ctx.wantTag) {
    suit = resource.tags.includes(ctx.wantTag) ? 1 : 0.15;
  } else {
    const hay = (resource.title + " " + resource.tags.join(" ") + " " + resource.category).toLowerCase();
    const hits = ctx.keywords.filter((k) => k.length > 2 && hay.includes(k)).length;
    suit = Math.min(1, hits / 2);
  }

  const availability = resource.availability.status === "Available" ? 1 : 0;
  const distance = Math.max(0, 1 - resource.location.distanceMeters / MAX_DIST);
  const trust = owner ? owner.trustScore / 100 : 0.5;
  const condition = CONDITION_SCORE[resource.condition] ?? 0.5;

  let cost: number;
  if (ctx.budgetCeiling) {
    cost = resource.pricing.rate <= ctx.budgetCeiling ? 1 : Math.max(0, 1 - (resource.pricing.rate - ctx.budgetCeiling) / ctx.budgetCeiling);
  } else {
    cost = Math.max(0, 1 - resource.pricing.rate / REF_RATE);
  }

  const parts: ScorePart[] = [
    { key: "suitability", label: suit >= 0.9 ? "Exact match for need" : "Partial match", value: suit },
    { key: "availability", label: availability ? "Available now" : "Currently unavailable", value: availability },
    { key: "distance", label: `${resource.location.distanceMeters} m away`, value: distance },
    { key: "trust", label: owner ? `Owner trust ${owner.trustScore}` : "Unknown owner", value: trust },
    { key: "condition", label: `${resource.condition} condition`, value: condition },
    {
      key: "cost",
      label:
        (resource.pricing.model === "daily" ? "₹" + resource.pricing.rate + "/day" : "₹" + resource.pricing.rate + "/hr") +
        (ctx.budgetCeiling ? (resource.pricing.rate <= ctx.budgetCeiling ? " — in budget" : " — over budget") : ""),
      value: cost,
    },
  ];

  const total = parts.reduce((sum, p) => sum + p.value * WEIGHTS[p.key], 0) * 100;
  // fit = same score with availability removed, renormalised over the rest —
  // "how well-suited is this item for the job, availability aside".
  const fitDenom = 1 - WEIGHTS.availability;
  const fit =
    (parts.reduce((sum, p) => sum + (p.key === "availability" ? 0 : p.value * WEIGHTS[p.key]), 0) / fitDenom) * 100;
  return { resource, owner, total: Math.round(total), fit: Math.round(fit), parts };
}

export interface BundleSlot {
  tag: string;
  label: string;
  best: ScoredResource | null;
  alternatives: ScoredResource[];
  gap: boolean; // no available option
  altOffered: ScoredResource | null; // a related available option when best is unavailable
}

export interface Recommendation {
  parsed: ParsedNeed;
  slots: BundleSlot[];
  loose: ScoredResource[]; // when no intent, ranked single matches
}

export function recommend(
  raw: string,
  resources: Resource[],
  getUser: (id: string) => User | undefined,
  now: number,
): Recommendation {
  const parsed = parseNeed(raw, now);
  const approved = resources.filter((r) => r.status === "approved");

  if (!parsed.intent) {
    const loose = approved
      .map((r) => scoreResource(r, getUser(r.ownerId), { keywords: parsed.keywords, budgetCeiling: parsed.budgetCeiling }))
      .filter((s) => s.parts[0].value > 0.2)
      .sort((a, b) => b.total - a.total)
      .slice(0, 8);
    return { parsed, slots: [], loose };
  }

  const slots: BundleSlot[] = parsed.intent.slots.map((slot) => {
    // rank by *fit* (suitability ignoring availability) so the best-suited item
    // for the job surfaces first — even if it happens to be checked out.
    const candidates = approved
      .filter((r) => r.tags.includes(slot.tag))
      .map((r) => scoreResource(r, getUser(r.ownerId), { wantTag: slot.tag, keywords: parsed.keywords, budgetCeiling: parsed.budgetCeiling }))
      .sort((a, b) => b.fit - a.fit);

    const primary = candidates[0] ?? null;
    const available = candidates.filter((c) => c.resource.availability.status === "Available");
    const primaryAvailable = !!primary && primary.resource.availability.status === "Available";
    const gap = available.length === 0;

    // if the best-suited item is unavailable, offer the best available as the alternative
    const altOffered = !primary
      ? null
      : primaryAvailable
        ? available.find((c) => c !== primary) ?? null
        : available[0] ?? null;

    return {
      tag: slot.tag,
      label: slot.label,
      best: primary,
      alternatives: candidates.filter((c) => c !== primary).slice(0, 3),
      gap,
      altOffered,
    };
  });

  return { parsed, slots, loose: [] };
}
