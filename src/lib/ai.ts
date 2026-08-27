// ============================================================
// Layer B — optional live LLM enrichment (browser-direct Anthropic call).
// Never blocks: Layer A always renders first. If no key, a request fails, it
// times out, or returns malformed JSON, every function resolves to null and
// the caller keeps the offline result. Responses are cached by input hash.
// ============================================================

import type { ConditionRecord, Resource } from "@/lib/types";

const KEY_STORE = "cc-anthropic-key";
const CACHE_STORE = "cc-ai-cache-v1";
const MODEL = "claude-haiku-4-5-20251001";
const TIMEOUT_MS = 4000;

export function getApiKey(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(KEY_STORE) ?? "";
}
export function setApiKey(key: string) {
  if (typeof window === "undefined") return;
  if (key.trim()) window.localStorage.setItem(KEY_STORE, key.trim());
  else window.localStorage.removeItem(KEY_STORE);
}
export function hasApiKey(): boolean {
  return getApiKey().length > 0;
}

function hash(s: string): string {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return String(h);
}
function readCache(k: string): unknown | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const all = JSON.parse(window.localStorage.getItem(CACHE_STORE) ?? "{}");
    return all[k];
  } catch {
    return undefined;
  }
}
function writeCache(k: string, v: unknown) {
  if (typeof window === "undefined") return;
  try {
    const all = JSON.parse(window.localStorage.getItem(CACHE_STORE) ?? "{}");
    all[k] = v;
    window.localStorage.setItem(CACHE_STORE, JSON.stringify(all));
  } catch {
    /* ignore */
  }
}

function extractJSON(text: string): unknown | null {
  const cleaned = text.replace(/```json\s*|```/g, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const m = cleaned.match(/\{[\s\S]*\}/);
    if (m) {
      try {
        return JSON.parse(m[0]);
      } catch {
        return null;
      }
    }
    return null;
  }
}

async function askJSON(system: string, user: string, maxTokens = 400): Promise<unknown | null> {
  const key = getApiKey();
  if (!key) return null;

  const cacheKey = hash(MODEL + system + user);
  const cached = readCache(cacheKey);
  if (cached !== undefined) return cached;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      signal: controller.signal,
      headers: {
        "content-type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: maxTokens,
        system,
        messages: [{ role: "user", content: user }],
      }),
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = await res.json();
    const text: string = data?.content?.[0]?.text ?? "";
    const parsed = extractJSON(text);
    if (parsed) writeCache(cacheKey, parsed);
    return parsed;
  } catch {
    clearTimeout(timer);
    return null;
  }
}

/** Application 1 — free-form need parsing for phrasings the intent table misses. */
export interface AiNeed {
  items: string[];
  neededBy: string;
  budget: number | null;
  reasoning: string;
}
export async function aiParseNeed(text: string): Promise<AiNeed | null> {
  const system =
    "You map a student's natural-language need to physical campus resources. " +
    "Reply with JSON ONLY, no prose: {\"items\": string[], \"neededBy\": string, \"budget\": number|null, \"reasoning\": string}. " +
    "items are generic resource types (e.g. camera, tripod, microphone, lighting, projector, speakers, guitar). " +
    "neededBy is a short phrase like 'tomorrow' or ''. budget is a number in rupees or null. reasoning is one short sentence.";
  const out = (await askJSON(system, text, 350)) as AiNeed | null;
  if (!out || !Array.isArray(out.items)) return null;
  return out;
}

/** Application 2 — condition comparison (the differentiator). */
export interface AiDamage {
  summary: string;
  suggestedDeduction: number;
  justification: string;
}
export async function aiAssessDamage(
  before: ConditionRecord,
  after: ConditionRecord,
  resource: Resource,
): Promise<AiDamage | null> {
  const system =
    "You are a fair campus-lending inspector. Compare a resource's before and after condition and assess damage. " +
    "Reply with JSON ONLY: {\"summary\": string, \"suggestedDeduction\": number, \"justification\": string}. " +
    "summary is plain-language (1-2 sentences). suggestedDeduction is rupees from the deposit, fair and proportionate. justification is one sentence.";
  const user = JSON.stringify({
    resource: resource.title,
    replacementValue: resource.pricing.replacementValue,
    deposit: resource.pricing.deposit,
    before: { checklist: before.checklist, notes: before.notes },
    after: { checklist: after.checklist, notes: after.notes },
  });
  const out = (await askJSON(system, user, 350)) as AiDamage | null;
  if (!out || typeof out.summary !== "string") return null;
  out.suggestedDeduction = Math.max(0, Math.min(Number(out.suggestedDeduction) || 0, resource.pricing.deposit));
  return out;
}
