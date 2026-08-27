# Task 3 — Header: Lend/Borrow toggle, bigger wordmark, auth-aware controls

## Scope
Rebuilt `src/components/Header.tsx` per Task 3 of
`docs/superpowers/plans/2026-08-27-round2-auth-lend-borrow.md`. No store changes (store already
had `isAuthed`, `mode`, `setMode` from Task 1; `AccountMenu` already existed from Task 2).

## Changes
- **Removed** the `borrower/owner/admin` role switcher: deleted `ROLES` array, the `Role` type
  import, and all `role`/`setRole` usage. Header no longer touches `s.role`/`s.setRole` (those
  selectors still exist in the store for other consumers, untouched).
- **Wordmark**: enlarged "Campus Circular" to `text-xl` on mobile scaling up to `sm:text-2xl` and
  `lg:text-[1.7rem]` on desktop, `font-display`, `tracking-tight`, `leading-none`. Kept the
  circular glyph icon (bumped slightly to `sm:h-9 sm:w-9` / 18px svg) and the `/` link. Both
  wordmark and icon are `shrink-0` so they never get squeezed by nav/right-side flex growth; text
  wraps/shrinks by breakpoint instead of overflowing the sticky bar.
- **Auth-aware right side**:
  - Guest (`!isAuthed()`): "Log in" (outline, sm) and "Sign up" (primary, sm) `Button`s, both
    linking to `/login` (page has tabs for both flows). No mode toggle, no avatar.
  - Authed (`isAuthed()`): Lend/Borrow pill toggle bound to `mode`/`setMode`, styled with the same
    `rounded-full` container + `bg-whiskey text-[#f6f0d8]` active-pill treatment the old role
    switcher used, immediately followed by `<AccountMenu />` (which now owns the avatar,
    dropdown, account switching, admin-desk link, and log out — the old direct avatar `Link` to
    `/profile/[id]` was removed).
- **Mode-aware nav**: three nav arrays —
  - `GUEST_NAV`: Browse `/browse`, Impact `/impact` (shown when not authed).
  - `BORROW_NAV` (authed, `mode==="borrow"`, default): Need Desk `/`, Browse `/browse`,
    My Borrows `/exchanges`, Requests `/community-requests`, Impact `/impact`.
  - `LEND_NAV` (authed, `mode==="lend"`): My Listings `/lend`, List an Item `/lend/new`,
    Incoming `/exchanges`, Impact `/impact`.
  Active-link highlighting logic (`pathname === "/"` special case, else `startsWith`) preserved
  unchanged, just now driven by a `nav` array selected via `!isAuthed ? GUEST_NAV : mode ===
  "lend" ? LEND_NAV : BORROW_NAV`.
  `/lend` and `/lend/new` don't exist yet (Task 4) — linked per plan instruction, no pages created.
- **Kept as-is**: demo-clock dropdown (outside-click close via `clockRef`/`devOpen` effect,
  fast-forward buttons, reset demo data), AI settings gear + `AiSettings` modal. Admin is not in
  the top bar — it now lives only inside `AccountMenu`'s dropdown ("Admin desk" link), per plan
  item 5.
- Removed now-unused imports (`Avatar`, `initials`, `type Role`) from Header; added `Button` and
  `AccountMenu` imports.

## Verification
- `npm run build` — green (Turbopack, TS strict, static generation for all 12 routes succeeded).
- Manual trace through code paths (store wiring, not a live browser check within this task):
  - Guest: `isAuthed()` false → right side renders Log in / Sign up buttons; `nav` = `GUEST_NAV`
    (Browse, Impact only). No toggle/AccountMenu rendered.
  - Authed, `mode:"borrow"` (default): right side renders Borrow/Lend pill (Borrow active) +
    AccountMenu; `nav` = `BORROW_NAV` (5 links: Need Desk, Browse, My Borrows, Requests, Impact).
  - Clicking "Lend" in the pill calls `setMode("lend")` → `nav` recomputes to `LEND_NAV` (4 links:
    My Listings, List an Item, Incoming, Impact) reactively since `mode` is a store selector.

## Concerns / follow-ups for later tasks
- `/lend` and `/lend/new` are linked but unbuilt until Task 4 — expected per plan, not a defect
  here.
- Did not touch `src/components/home/Hero.tsx`, which had a pre-existing uncommitted diff
  (decorative comment block on the hero image) unrelated to this task — left untouched and
  unstaged.
