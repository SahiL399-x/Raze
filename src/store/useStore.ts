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
  AppNotification,
  NotificationType,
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

// Split persistence:
//  - SHARED slice → localStorage (synced across tabs on the same origin)
//  - SESSION slice → sessionStorage (per-tab; lets two tabs be logged in as
//    different users while looking at the same live data)
const SHARED_KEY = "cc-shared-v1";
const SESSION_KEY = "cc-session-v1";

interface SharedState {
  users: User[];
  resources: Resource[];
  exchanges: Exchange[];
  communityRequests: CommunityRequest[];
  config: PlatformConfig;
  clockOffsetMs: number;
  seq: number;
  notifications: AppNotification[];
}

interface SessionState {
  authUserId: string | null;
  mode: "borrow" | "lend";
}

interface Persisted extends SharedState, SessionState {
  // derived, not independently persisted — always authUserId ?? ""
  currentUserId: string;
}

interface StoreState extends Persisted {
  hydrated: boolean;

  // ---- derived helpers ----
  now: () => number;
  getUser: (id: string) => User | undefined;
  getResource: (id: string) => Resource | undefined;
  getExchange: (id: string) => Exchange | undefined;
  isAuthed: () => boolean;
  unreadCount: (userId: string) => number;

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

  // ---- notifications ----
  notify: (
    userId: string,
    n: { type: NotificationType; title: string; body: string; link?: string },
  ) => void;
  markNotificationsRead: (userId: string) => void;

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
  cancelExchange: (id: string) => void;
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
  respondToRequest: (requestId: string, resourceId: string, note: string) => void;
}

function seedShared(): SharedState {
  return {
    // deep copy so resetDemo always restores pristine seed
    users: structuredClone(USERS),
    resources: structuredClone(RESOURCES),
    exchanges: structuredClone(EXCHANGES),
    communityRequests: structuredClone(COMMUNITY_REQUESTS),
    config: structuredClone(PLATFORM_CONFIG),
    clockOffsetMs: 0,
    seq: 100,
    notifications: [],
  };
}

function seedSession(): SessionState {
  return { authUserId: null, mode: "borrow" };
}

/* ------------------------------------------------------------
   Defensive validation for persisted (localStorage) data.
   Stale/partial-schema data must never crash the app — if it
   doesn't satisfy these invariants, hydrate() discards it and
   falls back to a fresh seed.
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

function isValidShared(data: unknown): data is SharedState {
  if (!isRecord(data)) return false;
  if (!Array.isArray(data.users) || data.users.length === 0) return false;
  if (!data.users.every(isValidUser)) return false;
  if (!Array.isArray(data.resources)) return false;
  if (!data.resources.every(isValidResource)) return false;
  if (!Array.isArray(data.exchanges)) return false;
  if (!Array.isArray(data.communityRequests)) return false;
  if (!isRecord(data.config)) return false;
  if (typeof data.clockOffsetMs !== "number") return false;
  if (typeof data.seq !== "number") return false;
  if (!Array.isArray(data.notifications)) return false;
  return true;
}

function sharedSlice(state: StoreState): SharedState {
  return {
    users: state.users,
    resources: state.resources,
    exchanges: state.exchanges,
    communityRequests: state.communityRequests,
    config: state.config,
    clockOffsetMs: state.clockOffsetMs,
    seq: state.seq,
    notifications: state.notifications,
  };
}

function sessionSlice(state: StoreState): SessionState {
  return { authUserId: state.authUserId, mode: state.mode };
}

function persistShared(state: StoreState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SHARED_KEY, JSON.stringify(sharedSlice(state)));
  } catch {
    /* ignore quota / private-mode errors */
  }
}

function persistSession(state: StoreState) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionSlice(state)));
  } catch {
    /* ignore quota / private-mode errors */
  }
}

// module-level guard so the storage listener is only ever wired once per tab
let syncRegistered = false;

export const useStore = create<StoreState>((set, get) => {
  // wrap set so every mutation persists BOTH the shared and session stores
  const setP: typeof set = (partial, replace) => {
    // @ts-expect-error zustand overloaded signature
    set(partial, replace);
    const st = get();
    persistShared(st);
    persistSession(st);
  };

  // Push a notification into shared state and persist. Used internally by the
  // wired actions and exposed as the `notify` store action.
  const pushNotification = (
    userId: string,
    n: { type: NotificationType; title: string; body: string; link?: string },
  ) => {
    if (!userId || userId === "admin") return;
    const seq = get().seq + 1;
    const notif: AppNotification = {
      id: `n${seq}`,
      userId,
      type: n.type,
      title: n.title,
      body: n.body,
      at: get().now(),
      read: false,
      link: n.link,
    };
    setP({ notifications: [notif, ...get().notifications], seq });
  };

  return {
    ...seedShared(),
    ...seedSession(),
    currentUserId: "",
    hydrated: false,

    now: () => BASE_TIME + get().clockOffsetMs,
    getUser: (id) => (id === "admin" ? ADMIN_USER : get().users.find((u) => u.id === id)),
    getResource: (id) => get().resources.find((r) => r.id === id),
    getExchange: (id) => get().exchanges.find((e) => e.id === id),
    unreadCount: (userId) =>
      get().notifications.filter((n) => n.userId === userId && !n.read).length,

    hydrate: () => {
      if (get().hydrated) return;

      let shared: SharedState = seedShared();
      let session: SessionState = seedSession();

      if (typeof window !== "undefined") {
        // --- shared slice from localStorage ---
        const rawShared = window.localStorage.getItem(SHARED_KEY);
        if (rawShared) {
          try {
            const data: unknown = JSON.parse(rawShared);
            if (isValidShared(data)) shared = data;
            /* else: malformed / outdated schema — keep fresh seed */
          } catch {
            /* JSON.parse failed — keep fresh seed */
          }
        }

        // --- session slice from sessionStorage (per-tab) ---
        const rawSession = window.sessionStorage.getItem(SESSION_KEY);
        if (rawSession) {
          try {
            const data: unknown = JSON.parse(rawSession);
            if (
              isRecord(data) &&
              (data.authUserId === null || typeof data.authUserId === "string") &&
              (data.mode === "borrow" || data.mode === "lend")
            ) {
              session = { authUserId: data.authUserId, mode: data.mode };
            }
          } catch {
            /* keep logged-out default */
          }
        }
      }

      const currentUserId = session.authUserId ?? "";
      set({ ...shared, ...session, currentUserId, hydrated: true });

      // Persist normalized slices (also seeds storage on very first run).
      persistShared(get());
      persistSession(get());

      // --- cross-tab live sync: shared slice only, RAW set (no re-persist) ---
      if (!syncRegistered && typeof window !== "undefined") {
        syncRegistered = true;
        window.addEventListener("storage", (event) => {
          if (event.key !== SHARED_KEY || event.newValue == null) return;
          try {
            const data: unknown = JSON.parse(event.newValue);
            if (!isValidShared(data)) return;
            // RAW set — never call setP here (would ping-pong writes between
            // tabs). Only shared slices; never touch authUserId/mode/hydrated.
            set({
              users: data.users,
              resources: data.resources,
              exchanges: data.exchanges,
              communityRequests: data.communityRequests,
              config: data.config,
              clockOffsetMs: data.clockOffsetMs,
              seq: data.seq,
              notifications: data.notifications,
            });
          } catch {
            /* ignore malformed cross-tab payloads */
          }
        });
      }
    },

    resetDemo: () => {
      const preservedAuthUserId = get().authUserId;
      const fresh = seedShared();
      const stillExists =
        preservedAuthUserId !== null &&
        (preservedAuthUserId === "admin" || fresh.users.some((u) => u.id === preservedAuthUserId));
      const authUserId = stillExists ? preservedAuthUserId : null;
      const currentUserId = stillExists ? (preservedAuthUserId as string) : "";
      // Keep this tab's session; reset only shared data. Writing localStorage
      // makes other tabs auto-sync via the storage event.
      set({ ...fresh, authUserId, mode: "borrow", currentUserId, hydrated: true });
      persistShared(get());
      persistSession(get());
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
      pushNotification(st.currentUserId, {
        type: "credit",
        title: `₹${amount} added to wallet`,
        body: "Your campus wallet was topped up.",
      });
    },

    notify: (userId, n) => pushNotification(userId, n),

    markNotificationsRead: (userId) => {
      const notifications = get().notifications.map((n) =>
        n.userId === userId && !n.read ? { ...n, read: true } : n,
      );
      setP({ notifications });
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

      const borrowerName = get().getUser(borrowerId)?.name ?? "A borrower";
      const itemTitle = res!.title;
      const link = `/exchanges/${id}`;
      pushNotification(res!.ownerId, {
        type: "request",
        title: "New borrow request",
        body: `${borrowerName} wants to borrow ${itemTitle}`,
        link,
      });
      pushNotification(borrowerId, {
        type: "debit",
        title: `₹${charges.total} paid`,
        body: `Paid for ${itemTitle} — awaiting approval`,
        link,
      });
      pushNotification(res!.ownerId, {
        type: "credit",
        title: `₹${charges.borrowingCharge} credited`,
        body: `Earning from ${itemTitle}`,
        link,
      });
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
      const e = get().getExchange(id);
      if (e) {
        const res = get().getResource(e.resourceId);
        const ownerName = get().getUser(e.ownerId)?.name ?? "The owner";
        pushNotification(e.borrowerId, {
          type: "accepted",
          title: "Request accepted",
          body: `${ownerName} approved & handed over ${res?.title ?? "the item"}`,
          link: `/exchanges/${id}`,
        });
      }
    },

    returnResource: (id, after) => {
      setP({
        exchanges: patchExchange(get().exchanges, id, (e) => ({
          ...e,
          state: "Returned",
          conditionAfter: after,
          timeline: [...e.timeline, { state: "Returned", at: get().now(), note: "Returned — after-condition logged." }],
        })),
      });
      const e = get().getExchange(id);
      if (e) {
        const res = get().getResource(e.resourceId);
        const borrowerName = get().getUser(e.borrowerId)?.name ?? "The borrower";
        pushNotification(e.ownerId, {
          type: "returned",
          title: "Item returned",
          body: `${borrowerName} returned ${res?.title ?? "the item"} — inspect & settle`,
          link: `/exchanges/${id}`,
        });
      }
    },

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
      notifySettlement(e, settlement, get, pushNotification);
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
      const res = get().getResource(e.resourceId);
      const link = `/exchanges/${id}`;
      pushNotification(e.borrowerId, {
        type: "rated",
        title: "Exchange rated",
        body: `Ratings recorded for ${res?.title ?? "the item"}`,
        link,
      });
      pushNotification(e.ownerId, {
        type: "rated",
        title: "Exchange rated",
        body: `Ratings recorded for ${res?.title ?? "the item"}`,
        link,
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
      notifySettlement(e, settlement, get, pushNotification);
    },

    cancelExchange: (id) => {
      const st = get();
      const e = st.getExchange(id);
      if (!e) return;
      // only early states can be cancelled
      if (e.state !== "Requested" && e.state !== "Accepted") return;
      const res = st.getResource(e.resourceId);
      // refund the balances moved at createExchange
      const users = st.users.map((u) => {
        if (u.id === e.borrowerId) return { ...u, balance: u.balance + e.charges.total };
        if (u.id === e.ownerId) return { ...u, balance: u.balance - e.charges.borrowingCharge };
        return u;
      });
      const exchanges = st.exchanges.filter((x) => x.id !== id);
      setP({ users, exchanges });

      const canceller = st.currentUserId;
      const otherParty = canceller === e.borrowerId ? e.ownerId : e.borrowerId;
      const cancellerName = st.getUser(canceller)?.name ?? "Someone";
      pushNotification(otherParty, {
        type: "cancelled",
        title: "Request cancelled",
        body: `${cancellerName} cancelled the borrow of ${res?.title ?? "the item"}`,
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
    rejectResource: (id) => {
      const res = get().getResource(id);
      setP({ resources: get().resources.filter((r) => r.id !== id) });
      if (res) {
        pushNotification(res.ownerId, {
          type: "rejected",
          title: "Listing rejected",
          body: `${res.title} was not approved by the desk`,
        });
      }
    },
    flagResource: (id, flagged) => {
      const res = get().getResource(id);
      setP({
        resources: get().resources.map((r) =>
          r.id === id ? { ...r, status: flagged ? "flagged" : "approved" } : r,
        ),
      });
      if (flagged && res) {
        pushNotification(res.ownerId, {
          type: "flagged",
          title: "Listing flagged",
          body: `${res.title} was flagged by the desk`,
          link: `/resource/${id}`,
        });
      }
    },
    suspendUser: (id, suspended) => {
      setP({ users: get().users.map((u) => (u.id === id ? { ...u, suspended } : u)) });
      if (suspended) {
        pushNotification(id, {
          type: "suspended",
          title: "Account suspended",
          body: "Your account has been suspended by the circulation desk.",
        });
      }
    },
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

    respondToRequest: (requestId, resourceId, note) => {
      const st = get();
      const req = st.communityRequests.find((r) => r.id === requestId);
      if (!req) return;
      const offererId = st.currentUserId;
      const communityRequests = st.communityRequests.map((r) =>
        r.id === requestId
          ? { ...r, responses: [...r.responses, { userId: offererId, resourceId, note }] }
          : r,
      );
      setP({ communityRequests });

      const offererName = st.getUser(offererId)?.name ?? "Someone";
      const itemTitle = st.getResource(resourceId)?.title ?? "an item";
      pushNotification(req.userId, {
        type: "offer",
        title: "New offer",
        body: `${offererName} offered ${itemTitle} for your request`,
        link: `/community-requests`,
      });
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

// Shared settlement notifications for both settle() and settleAndRate():
// a "settled" summary to both parties, plus credit notices when > 0.
function notifySettlement(
  e: Exchange,
  settlement: { depositRefunded: number; lateFee: number; damageDeduction: number; netToOwner: number },
  get: () => StoreState,
  push: (
    userId: string,
    n: { type: NotificationType; title: string; body: string; link?: string },
  ) => void,
) {
  const res = get().getResource(e.resourceId);
  const itemTitle = res?.title ?? "the item";
  const link = `/exchanges/${e.id}`;
  push(e.borrowerId, {
    type: "settled",
    title: "Exchange settled",
    body: `${itemTitle}: ₹${settlement.depositRefunded} deposit refunded`,
    link,
  });
  push(e.ownerId, {
    type: "settled",
    title: "Exchange settled",
    body: `${itemTitle}: net ₹${settlement.netToOwner} to you`,
    link,
  });
  if (settlement.depositRefunded > 0) {
    push(e.borrowerId, {
      type: "credit",
      title: `₹${settlement.depositRefunded} refunded`,
      body: `Deposit returned for ${itemTitle}`,
      link,
    });
  }
  const ownerCredit = settlement.lateFee + settlement.damageDeduction;
  if (ownerCredit > 0) {
    push(e.ownerId, {
      type: "credit",
      title: `₹${ownerCredit} credited`,
      body: `Late fee & damage recovered for ${itemTitle}`,
      link,
    });
  }
}
