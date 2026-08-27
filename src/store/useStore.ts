"use client";

import { create } from "zustand";
import type {
  User,
  Resource,
  Exchange,
  CommunityRequest,
  PlatformConfig,
  ExchangeState,
  ConditionRecord,
  Charges,
  Category,
  Dispute,
} from "@/lib/types";
import {
  USERS,
  ADMIN_USER,
  RESOURCES,
  EXCHANGES,
  COMMUNITY_REQUESTS,
  PLATFORM_CONFIG,
  BASE_TIME,
  HOUR,
} from "@/data/seed";
import { computeSettlement } from "@/lib/settlement";

const STORAGE_KEY = "campus-circular-v10";

interface Persisted {
  users: User[];
  resources: Resource[];
  exchanges: Exchange[];
  communityRequests: CommunityRequest[];
  config: PlatformConfig;
  clockOffsetMs: number;
  currentUserId: string;
  seq: number;
  authUserId: string | null;
  mode: "borrow" | "lend";
}

interface StoreState extends Persisted {
  hydrated: boolean;

  // ---- derived helpers ----
  now: () => number;
  getUser: (id: string) => User | undefined;
  getResource: (id: string) => Resource | undefined;
  getExchange: (id: string) => Exchange | undefined;
  isAuthed: () => boolean;

  // ---- session ----
  hydrate: () => void;
  resetDemo: () => void;
  fastForward: (hours: number) => void;

  // ---- auth ----
  login: (email: string) => { ok: boolean; error?: string };
  signup: (input: { name: string; email: string; department: string; year: string }) => {
    ok: boolean;
    error?: string;
  };
  logout: () => void;
  switchAccount: (userId: string) => void;
  setMode: (mode: "borrow" | "lend") => void;

  // ---- wallet ----
  addFunds: (amount: number) => void;

  // ---- lifecycle ----
  createExchange: (args: {
    resourceId: string;
    borrowerId: string;
    charges: Charges;
    from: number;
    to: number;
  }) => string;
  acceptExchange: (id: string) => void;
  handover: (id: string, before: ConditionRecord) => void;
  approveAndHandover: (id: string, before: ConditionRecord) => void;
  returnResource: (id: string, after: ConditionRecord) => void;
  inspect: (id: string) => void;
  settle: (id: string, damageOverride?: number) => void;
  rate: (id: string, ownerToBorrower: number, borrowerToOwner: number) => void;
  settleAndRate: (
    id: string,
    ratings: { ownerToBorrower: number; borrowerToOwner: number },
    damageOverride?: number,
  ) => void;
  raiseDispute: (id: string, dispute: Dispute) => void;
  resolveDispute: (id: string, resolution: string) => void;

  // ---- listings & admin ----
  addResource: (r: Resource) => void;
  approveResource: (id: string) => void;
  rejectResource: (id: string) => void;
  flagResource: (id: string, flagged: boolean) => void;
  suspendUser: (id: string, suspended: boolean) => void;
  updateConfig: (patch: Partial<PlatformConfig>) => void;
  addCommunityRequest: (needText: string, category: Category | "Bundle", neededBy: string) => void;
}

function seedState(): Persisted {
  return {
    // deep copy so resetDemo always restores pristine seed
    users: structuredClone(USERS),
    resources: structuredClone(RESOURCES),
    exchanges: structuredClone(EXCHANGES),
    communityRequests: structuredClone(COMMUNITY_REQUESTS),
    config: structuredClone(PLATFORM_CONFIG),
    clockOffsetMs: 0,
    currentUserId: "",
    seq: 100,
    authUserId: null,
    mode: "borrow",
  };
}

/* ------------------------------------------------------------
   Defensive validation for persisted (localStorage) data.
   Stale/partial-schema data must never crash the app — if it
   doesn't satisfy these invariants, hydrate() discards it and
   falls back to a fresh seedState().
   ------------------------------------------------------------ */
function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

function isValidUser(v: unknown): v is User {
  if (!isRecord(v)) return false;
  if (typeof v.id !== "string" || typeof v.name !== "string") return false;
  if (!isRecord(v.location)) return false;
  if (typeof v.location.block !== "string" || typeof v.location.distanceMeters !== "number") return false;
  if (typeof v.balance !== "number") return false;
  return true;
}

function isValidResource(v: unknown): v is Resource {
  if (!isRecord(v)) return false;
  if (typeof v.id !== "string" || typeof v.ownerId !== "string") return false;
  if (!isRecord(v.pricing)) return false;
  if (typeof v.pricing.rate !== "number" || typeof v.pricing.deposit !== "number") return false;
  if (!isRecord(v.location)) return false;
  if (typeof v.location.distanceMeters !== "number") return false;
  if (typeof v.rating !== "number") return false;
  if (!isRecord(v.availability)) return false;
  if (!Array.isArray(v.tags)) return false;
  return true;
}

function isValidPersisted(data: unknown): data is Persisted {
  if (!isRecord(data)) return false;
  if (!Array.isArray(data.users) || data.users.length === 0) return false;
  if (!data.users.every(isValidUser)) return false;
  if (!Array.isArray(data.resources)) return false;
  if (!data.resources.every(isValidResource)) return false;
  if (!Array.isArray(data.exchanges)) return false;
  if (!Array.isArray(data.communityRequests)) return false;
  if (!isRecord(data.config)) return false;
  if (typeof data.clockOffsetMs !== "number") return false;
  if (typeof data.currentUserId !== "string") return false;
  if (typeof data.seq !== "number") return false;
  if (data.authUserId !== null && typeof data.authUserId !== "string") return false;
  if (data.mode !== "borrow" && data.mode !== "lend") return false;
  return true;
}

function persist(state: StoreState) {
  if (typeof window === "undefined") return;
  const data: Persisted = {
    users: state.users,
    resources: state.resources,
    exchanges: state.exchanges,
    communityRequests: state.communityRequests,
    config: state.config,
    clockOffsetMs: state.clockOffsetMs,
    currentUserId: state.currentUserId,
    seq: state.seq,
    authUserId: state.authUserId,
    mode: state.mode,
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* ignore quota / private-mode errors */
  }
}

export const useStore = create<StoreState>((set, get) => {
  // wrap set so every mutation persists
  const setP: typeof set = (partial, replace) => {
    // @ts-expect-error zustand overloaded signature
    set(partial, replace);
    persist(get());
  };

  return {
    ...seedState(),
    hydrated: false,

    now: () => BASE_TIME + get().clockOffsetMs,
    getUser: (id) => (id === "admin" ? ADMIN_USER : get().users.find((u) => u.id === id)),
    getResource: (id) => get().resources.find((r) => r.id === id),
    getExchange: (id) => get().exchanges.find((e) => e.id === id),

    hydrate: () => {
      if (get().hydrated) return;
      if (typeof window !== "undefined") {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          try {
            const data: unknown = JSON.parse(raw);
            if (isValidPersisted(data)) {
              set({ ...data, hydrated: true });
              return;
            }
            /* malformed / outdated schema — discard and fall through to seed */
          } catch {
            /* JSON.parse failed — fall through to seed */
          }
        }
      }
      set({ ...seedState(), hydrated: true });
    },

    resetDemo: () => {
      if (typeof window !== "undefined") window.localStorage.removeItem(STORAGE_KEY);
      const preservedAuthUserId = get().authUserId;
      const fresh = seedState();
      const stillExists =
        preservedAuthUserId !== null &&
        (preservedAuthUserId === "admin" || fresh.users.some((u) => u.id === preservedAuthUserId));
      const authUserId = stillExists ? preservedAuthUserId : null;
      const currentUserId = stillExists ? (preservedAuthUserId as string) : "";
      set({ ...fresh, authUserId, currentUserId, hydrated: true });
      persist(get());
    },

    isAuthed: () => get().authUserId !== null,

    login: (email) => {
      const trimmed = email.trim().toLowerCase();
      const match = get().users.find((u) => u.email.toLowerCase() === trimmed);
      if (!match) return { ok: false, error: "No account for that email" };
      setP({ authUserId: match.id, currentUserId: match.id });
      return { ok: true };
    },

    signup: ({ name, email, department, year }) => {
      const trimmed = email.trim().toLowerCase();
      if (!trimmed.endsWith(".edu.in")) {
        return { ok: false, error: "Use your college email ending in .edu.in" };
      }
      const exists = get().users.some((u) => u.email.toLowerCase() === trimmed);
      if (exists) return { ok: false, error: "An account with that email already exists" };
      const seq = get().seq + 1;
      const id = `s${seq}`;
      const initials = name
        .trim()
        .split(/\s+/)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join("")
        .slice(0, 2) || "??";
      const newUser: User = {
        id,
        name,
        email: trimmed,
        avatar: initials,
        department,
        year,
        verified: false,
        trustScore: 50,
        rating: 0,
        ratingCount: 0,
        successfulExchanges: 0,
        lateReturns: 0,
        disputes: 0,
        location: { block: "Campus", distanceMeters: 200 },
        balance: 500,
      };
      setP({ users: [...get().users, newUser], seq, authUserId: id, currentUserId: id });
      return { ok: true };
    },

    logout: () => setP({ authUserId: null, currentUserId: "" }),

    switchAccount: (userId) => setP({ authUserId: userId, currentUserId: userId }),

    setMode: (mode) => setP({ mode }),

    addFunds: (amount) => {
      if (amount <= 0) return;
      const st = get();
      const users = st.users.map((u) =>
        u.id === st.currentUserId ? { ...u, balance: u.balance + amount } : u,
      );
      setP({ users });
    },

    fastForward: (hours) => {
      const nextOffset = get().clockOffsetMs + hours * HOUR;
      const now = BASE_TIME + nextOffset;
      // auto-advance any in-custody borrow whose deadline has now passed
      const exchanges = get().exchanges.map((e) => {
        if (e.state === "Borrowed" && now >= e.duration.to) {
          return {
            ...e,
            state: "ReturnDue" as ExchangeState,
            timeline: [...e.timeline, { state: "ReturnDue" as ExchangeState, at: now, note: "Return window closed." }],
          };
        }
        return e;
      });
      setP({ clockOffsetMs: nextOffset, exchanges });
    },

    createExchange: ({ resourceId, borrowerId, charges, from, to }) => {
      const id = `e${get().seq + 1}`;
      const res = get().getResource(resourceId);
      const now = get().now();
      const exchange: Exchange = {
        id,
        resourceId,
        ownerId: res!.ownerId,
        borrowerId,
        state: "Requested",
        timeline: [{ state: "Requested", at: now, note: "Borrow requested — agreement confirmed & paid." }],
        duration: { from, to },
        charges,
        conditionBefore: null,
        conditionAfter: null,
        settlement: null,
        dispute: null,
        ratings: { ownerToBorrower: null, borrowerToOwner: null },
      };
      // move money at the payment moment: debit borrower's total, credit owner's borrowing charge.
      // platform fee is retained by the platform; the deposit is escrow (not credited to the owner).
      const users = get().users.map((u) => {
        if (u.id === borrowerId) return { ...u, balance: u.balance - charges.total };
        if (u.id === res!.ownerId) return { ...u, balance: u.balance + charges.borrowingCharge };
        return u;
      });
      setP({ exchanges: [exchange, ...get().exchanges], seq: get().seq + 1, users });
      return id;
    },

    acceptExchange: (id) =>
      setP({
        exchanges: patchExchange(get().exchanges, id, (e) => ({
          ...e,
          state: "Accepted",
          timeline: [...e.timeline, { state: "Accepted", at: get().now(), note: "Owner accepted — arrange handover." }],
        })),
      }),

    handover: (id, before) =>
      setP({
        exchanges: patchExchange(get().exchanges, id, (e) => ({
          ...e,
          state: "Borrowed",
          conditionBefore: before,
          timeline: [
            ...e.timeline,
            { state: "Handover", at: get().now(), note: "Handed over — before-condition logged." },
            { state: "Borrowed", at: get().now(), note: "In borrower's custody." },
          ],
        })),
      }),

    // Composite lender step 2: Accept + Handover → Borrowed in one action.
    // Works whether the exchange is at "Requested" or already "Accepted".
    approveAndHandover: (id, before) => {
      const now = get().now();
      setP({
        exchanges: patchExchange(get().exchanges, id, (e) => {
          const timeline = [...e.timeline];
          const has = (s: ExchangeState) => timeline.some((t) => t.state === s);
          if (!has("Accepted"))
            timeline.push({ state: "Accepted", at: now, note: "Owner approved — arranging handover." });
          if (!has("Handover"))
            timeline.push({ state: "Handover", at: now, note: "Handed over — before-condition logged." });
          if (!has("Borrowed"))
            timeline.push({ state: "Borrowed", at: now, note: "In borrower's custody." });
          return { ...e, state: "Borrowed", conditionBefore: before, timeline };
        }),
      });
    },

    returnResource: (id, after) =>
      setP({
        exchanges: patchExchange(get().exchanges, id, (e) => ({
          ...e,
          state: "Returned",
          conditionAfter: after,
          timeline: [...e.timeline, { state: "Returned", at: get().now(), note: "Returned — after-condition logged." }],
        })),
      }),

    inspect: (id) =>
      setP({
        exchanges: patchExchange(get().exchanges, id, (e) => ({
          ...e,
          state: "Inspection",
          timeline: [...e.timeline, { state: "Inspection", at: get().now(), note: "Owner inspecting the return." }],
        })),
      }),

    settle: (id, damageOverride) => {
      const st = get();
      const e = st.getExchange(id);
      if (!e) return;
      const res = st.getResource(e.resourceId)!;
      const settlement = computeSettlement(e, res, st.now(), st.config.lateFeeGraceHours, damageOverride);
      // move money at settlement: credit borrower's deposit refund, credit owner's late fee + damage deduction.
      const users = st.users.map((u) => {
        if (u.id === e.borrowerId) return { ...u, balance: u.balance + settlement.depositRefunded };
        if (u.id === e.ownerId)
          return { ...u, balance: u.balance + settlement.lateFee + settlement.damageDeduction };
        return u;
      });
      setP({
        users,
        exchanges: patchExchange(st.exchanges, id, (ex) => ({
          ...ex,
          state: "Settlement",
          settlement,
          timeline: [...ex.timeline, { state: "Settlement", at: st.now(), note: "Settlement computed — receipt issued." }],
        })),
      });
    },

    rate: (id, ownerToBorrower, borrowerToOwner) => {
      const st = get();
      const e = st.getExchange(id);
      if (!e) return;
      // record successful exchange + rating on both users
      const users = st.users.map((u) => {
        if (u.id === e.borrowerId) {
          const rc = u.ratingCount + 1;
          return {
            ...u,
            successfulExchanges: u.successfulExchanges + 1,
            ratingCount: rc,
            rating: +((u.rating * u.ratingCount + ownerToBorrower) / rc).toFixed(2),
          };
        }
        if (u.id === e.ownerId) {
          const rc = u.ratingCount + 1;
          return {
            ...u,
            successfulExchanges: u.successfulExchanges + 1,
            ratingCount: rc,
            rating: +((u.rating * u.ratingCount + borrowerToOwner) / rc).toFixed(2),
          };
        }
        return u;
      });
      setP({
        users,
        exchanges: patchExchange(st.exchanges, id, (ex) => ({
          ...ex,
          state: "Rated",
          ratings: { ownerToBorrower, borrowerToOwner },
          timeline: [...ex.timeline, { state: "Rated", at: st.now(), note: "Both parties rated. Exchange closed." }],
        })),
      });
    },

    // Composite lender step 4: Inspection + Settlement + Rated in one action.
    // Works whether the exchange is at "Returned" or already "Inspection".
    settleAndRate: (id, ratings, damageOverride) => {
      const st = get();
      const e = st.getExchange(id);
      if (!e) return;
      const res = st.getResource(e.resourceId)!;
      const now = st.now();
      const settlement = computeSettlement(e, res, now, st.config.lateFeeGraceHours, damageOverride);
      const { ownerToBorrower, borrowerToOwner } = ratings;
      // record successful exchange + rating on both users (mirrors rate()), plus settlement balance movements:
      // borrower gets the deposit refund credited, owner gets late fee + damage deduction credited.
      const users = st.users.map((u) => {
        if (u.id === e.borrowerId) {
          const rc = u.ratingCount + 1;
          return {
            ...u,
            successfulExchanges: u.successfulExchanges + 1,
            ratingCount: rc,
            rating: +((u.rating * u.ratingCount + ownerToBorrower) / rc).toFixed(2),
            balance: u.balance + settlement.depositRefunded,
          };
        }
        if (u.id === e.ownerId) {
          const rc = u.ratingCount + 1;
          return {
            ...u,
            successfulExchanges: u.successfulExchanges + 1,
            ratingCount: rc,
            rating: +((u.rating * u.ratingCount + borrowerToOwner) / rc).toFixed(2),
            balance: u.balance + settlement.lateFee + settlement.damageDeduction,
          };
        }
        return u;
      });
      setP({
        users,
        exchanges: patchExchange(st.exchanges, id, (ex) => {
          const timeline = [...ex.timeline];
          const has = (s: ExchangeState) => timeline.some((t) => t.state === s);
          if (!has("Inspection"))
            timeline.push({ state: "Inspection", at: now, note: "Owner inspected the return." });
          if (!has("Settlement"))
            timeline.push({ state: "Settlement", at: now, note: "Settlement computed — receipt issued." });
          if (!has("Rated"))
            timeline.push({ state: "Rated", at: now, note: "Both parties rated. Exchange closed." });
          return {
            ...ex,
            state: "Rated",
            settlement,
            ratings: { ownerToBorrower, borrowerToOwner },
            timeline,
          };
        }),
      });
    },

    raiseDispute: (id, dispute) =>
      setP({
        exchanges: patchExchange(get().exchanges, id, (e) => ({ ...e, dispute })),
      }),

    resolveDispute: (id, resolution) =>
      setP({
        exchanges: patchExchange(get().exchanges, id, (e) => ({
          ...e,
          dispute: e.dispute ? { ...e.dispute, status: "Resolved", resolution } : e.dispute,
        })),
      }),

    addResource: (r) => setP({ resources: [r, ...get().resources] }),

    approveResource: (id) =>
      setP({ resources: get().resources.map((r) => (r.id === id ? { ...r, status: "approved" } : r)) }),
    rejectResource: (id) => setP({ resources: get().resources.filter((r) => r.id !== id) }),
    flagResource: (id, flagged) =>
      setP({
        resources: get().resources.map((r) =>
          r.id === id ? { ...r, status: flagged ? "flagged" : "approved" } : r,
        ),
      }),
    suspendUser: (id, suspended) =>
      setP({ users: get().users.map((u) => (u.id === id ? { ...u, suspended } : u)) }),
    updateConfig: (patch) => setP({ config: { ...get().config, ...patch } }),

    addCommunityRequest: (needText, category, neededBy) => {
      const id = `cr${get().seq + 1}`;
      const req: CommunityRequest = {
        id,
        userId: get().currentUserId,
        needText,
        category,
        neededBy,
        responses: [],
      };
      setP({ communityRequests: [req, ...get().communityRequests], seq: get().seq + 1 });
    },
  };
});

function patchExchange(
  list: Exchange[],
  id: string,
  fn: (e: Exchange) => Exchange,
): Exchange[] {
  return list.map((e) => (e.id === id ? fn(e) : e));
}
