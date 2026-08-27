# Store Foundation — round-3-live-notifications

## Summary
Rebuilt `src/store/useStore.ts` to (1) split persistence into a SHARED slice
(localStorage, synced across tabs) and a SESSION slice (sessionStorage, per-tab),
(2) add a notifications data model + `notify()` wired into every lifecycle action,
and (3) add `cancelExchange` + `respondToRequest`. Settlement/fee MATH and all
existing action semantics are unchanged — only notifications, the persistence
split, and the two new actions were added. `npm run build` is green.

## GOAL 1 — Split persistence + cross-tab sync
- `SHARED_KEY = "cc-shared-v1"` (localStorage): `users, resources, exchanges,
  communityRequests, config, clockOffsetMs, seq, notifications`.
- `SESSION_KEY = "cc-session-v1"` (sessionStorage, per-tab): `authUserId, mode`.
- `currentUserId` stays derived = `authUserId ?? ""`.
- Version bumped from `campus-circular-v11` to the two new keys, so the old
  single-blob localStorage is ignored cleanly.
- `setP` now persists BOTH stores (`persistShared` + `persistSession`) after every mutation.
- `hydrate()`: loads shared from localStorage (validated by `isValidShared`, falls
  back to fresh seed if missing/invalid), loads session from sessionStorage
  (default logged-out: authUserId null, mode "borrow"), sets `hydrated:true`,
  normalizes+persists, and registers the storage listener once (module-level
  `syncRegistered` guard). Idempotent via `hydrated` guard.
- **Storage event handler** (registered inside `hydrate`): on `event.key === SHARED_KEY`
  with non-null `newValue`, parses + validates, then does a **RAW `set(...)` of the
  shared slices only** — it does NOT call `setP`, so there is NO re-persist and NO
  ping-pong between tabs. It never touches `authUserId`/`mode`/`hydrated`.
- `resetDemo()`: resets SHARED to fresh seed and writes localStorage (other tabs
  auto-sync via the storage event); keeps this tab's session (authUserId retained
  if that user still exists, else logged out; mode reset to "borrow").
- Validation guards (`isValidUser`, `isValidResource`, `isValidShared`) extended to
  the shared shape including `notifications` array.

## GOAL 2 — Notifications
Added `notifications: AppNotification[]` to shared state (init `[]`, persisted).
`notify` ignores falsy/"admin" userIds; ids are `n<seq++>`, `at = now()`, `read:false`.
Wired into: `createExchange` (owner "request" + "credit", borrower "debit"),
`approveAndHandover` (borrower "accepted"), `returnResource` (owner "returned"),
`settle`/`settleAndRate` (both parties "settled" + conditional "credit" for deposit
refund / late+damage), `rate` (both "rated"), `addFunds` (self "credit"),
`flagResource(id,true)` (owner "flagged"), `suspendUser(id,true)` (user "suspended"),
`rejectResource` (owner "rejected"). New notifications are unshifted (newest first).

## GOAL 3 — New actions
- `cancelExchange` — only Requested/Accepted; removes the exchange, refunds the
  createExchange money moves (borrower += total, owner -= borrowingCharge), and
  notifies the OTHER party ("cancelled"). Canceller = `currentUserId`.
- `respondToRequest` — pushes `{ userId: currentUserId, resourceId, note }` to the
  request's `responses` and notifies the request owner ("offer").

## NEW / CHANGED STORE API (consume verbatim)

```ts
// shared state field
notifications: AppNotification[]

// selectors / helpers
unreadCount: (userId: string) => number

// notification actions
notify: (userId: string, n: { type: NotificationType; title: string; body: string; link?: string }) => void
markNotificationsRead: (userId: string) => void

// new lifecycle / community actions
cancelExchange: (id: string) => void
respondToRequest: (requestId: string, resourceId: string, note: string) => void
```

```ts
// src/lib/types.ts
export type NotificationType =
  | "request" | "accepted" | "handover" | "returned" | "settled" | "rated"
  | "flagged" | "suspended" | "cancelled" | "rejected" | "credit" | "debit" | "offer";

export interface AppNotification {
  id: string; userId: string; type: NotificationType;
  title: string; body: string; at: number; read: boolean; link?: string;
}
```

Notification links use existing routes: `/exchanges/<id>`, `/resource/<id>`,
`/community-requests`.

All previously-exported store fields/actions remain present and unchanged in
signature and behavior.

## Verify
`npm run build` — green (Next.js 16.3.3, Compiled successfully, TypeScript finished,
13/13 static pages generated). Storage-event handler confirmed to use RAW `set`
(no `setP`) — no ping-pong re-persist.
