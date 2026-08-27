# Task 2 — Login/Signup page + auth wall + account menu

## Files added
- `src/app/login/page.tsx` — client page, wrapped in `<Suspense>` (required for `useSearchParams`
  to build cleanly under Next 16 App Router static generation). Two tabs (Log in / Sign up) inside
  a `tag-card`, matching the luggage-tag editorial language (`Stamp`, `tag-hole`, warm tokens).
  - Log in: college email + password field labelled "(demo — any password)". Calls `login(email)`;
    on failure shows the store's own `error` string inline (no custom copy) via an `ErrorNote`.
  - Sign up: name, college email, department, year (select FE/SE/TE/BE), password. Calls
    `signup({name,email,department,year})`; displays the store's `.edu.in` / duplicate-email error
    verbatim on failure.
  - Honors `?next=<path>` (default `/`) via `useSearchParams()`, redirects with `router.push(next)`
    on any successful login/signup/quick-demo action.
  - "Quick demo accounts" row: two buttons, Aarav Menon (`u1`, labelled "borrower") and Diya Kapoor
    (`u2`, labelled "lender") — ids confirmed against `src/data/seed.ts`. Each calls
    `switchAccount(id)` then redirects to `next`.
- `src/lib/useRequireAuth.ts` — hook returning `(next?: string) => boolean`. Reads `isAuthed()` and
  current `pathname` from `next/navigation`; if authed returns `true` immediately; else
  `router.push('/login?next='+encodeURIComponent(next ?? pathname))` and returns `false`.
- `src/components/AccountMenu.tsx` — client component, avatar button (current authed user) opening
  a `tag-card`-styled dropdown: name + email header, "Switch account" list (maps `users`, one-click
  `switchAccount`, highlights the active user), "Admin desk" link to `/admin`, and "Log out"
  (`logout()` then `router.push('/')`). Closes on outside-click using the same
  mousedown-listener-on-ref pattern as the clock dropdown in `Header.tsx`. Returns `null` when no
  authed user (guest) — Header (Task 3) is expected to only render it when authed. Header.tsx
  itself was **not** touched, per the task boundary (Task 3's job).

## Files touched (gating interactive entry points; views remain open to guests)
- `src/app/resource/[id]/page.tsx` — "Request to borrow" changed from `Button href=...` to
  `Button onClick=...` that calls `requireAuth(target)` before `router.push(target)`. Guests are
  routed to `/login?next=/request/<id>`.
- `src/app/request/[id]/page.tsx` — `confirm()` now calls `requireAuth('/request/<id>')` and bails
  if it returns false, before calling `createExchange`. (Note: this page already fails gracefully
  for a guest with "Item not found" because `borrower = getUser(currentUserId)` is `undefined` when
  `currentUserId === ""` for a logged-out user — pre-existing behavior once auth exists; the guard
  is defense-in-depth for the direct-URL case.)
- `src/app/community-requests/page.tsx` — "Post to campus" button now calls
  `requireAuth('/community-requests')` before `addCommunityRequest`. There is no "Offer to lend"
  control in this file yet (grepped the codebase — it doesn't exist anywhere); that affordance is
  introduced by the Task 4/5 lend flow, not present in Task 2's starting code, so nothing to gate
  there today.
- Did **not** touch `src/app/exchanges/[id]/page.tsx` (lifecycle action panel) — explicitly reserved
  for a later task per the prompt.
- Did **not** touch `src/components/Header.tsx` or the store.

## Verify
- `npm run build` — green (Next 16.3.3 / Turbopack). Tail:
  ```
  ✓ Compiled successfully in 1295ms
  Running TypeScript ...
  Finished TypeScript in 3.2s ...
  ✓ Generating static pages using 15 workers (10/10) in 1131ms
  Route (app)
  ...
  ├ ○ /login
  ├ ƒ /request/[id]
  └ ƒ /resource/[id]
  ```
  `/login` prerenders as static (○) thanks to the `<Suspense>` wrap around the
  `useSearchParams()`-using inner component.
- Reasoned flow: guest on `/resource/r1` clicks "Request to borrow" → `requireAuth('/request/r1')`
  sees `isAuthed()` false → `router.push('/login?next=%2Frequest%2Fr1')` → lands on
  `/login?next=/request/r1`. On the login tab, submitting a valid seeded email (e.g.
  `aarav.menon@tsec.edu.in`) calls `login(email)` → `{ok:true}` → `router.push('/request/r1')`,
  landing back on the request page, now authed, able to confirm & pay. Same reasoning applies via
  Sign up or the Quick demo account buttons.

## Concerns / follow-ups for later tasks
- `Header.tsx` still renders the old `role`/`setRole` switcher (Task 3 removes it and wires in
  `AccountMenu` + the Lend/Borrow toggle) — left untouched as instructed.
- `community-requests` currently has no "Offer to lend" control; Task 4/5 should gate it with
  `useRequireAuth` when it's introduced.
