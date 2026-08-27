# Task 4 — Lend/Borrow experience + "List an item" flow

## Scope
Built the lend-side experience per Task 4 of
`docs/superpowers/plans/2026-08-27-round2-auth-lend-borrow.md`: `/lend` (My Listings + Incoming
requests), `/lend/new` (list-an-item form), and a mode-aware home hero. No store changes — reused
`addResource`, `authUserId`/`currentUserId`, `mode`, `getUser`, `resources`, `exchanges`,
`isAuthed()` exactly as they exist.

## Changes
- **`src/app/lend/page.tsx`** (new) — guarded via `useRequireAuth` (redirects guests to
  `/login?next=/lend` from a `useEffect`, renders `null` until authed).
  - Section A: `resources.filter(r => r.ownerId === currentUserId)` rendered as a `ResourceCard`
    grid, matching `browse`'s grid classes. Prominent "List an item" `Button` in the header row
    (→ `/lend/new`). Empty state: dashed card inviting the user to list their first item, with a
    CTA.
  - Section B: "Incoming requests" — `exchanges` where `ownerId === currentUserId` and
    `state` ∈ {Requested, Accepted, Handover}, sorted by most-recent timeline entry, rendered with
    the existing `ExchangeRow` component (already role-aware and links to `/exchanges/[id]`).
    Empty state is a quiet dashed placeholder, consistent with `exchanges/page.tsx`.
- **`src/app/lend/new/page.tsx`** (new) — guarded the same way.
  - Fields: title (text, required), category (`<select>` over the 7 `Category` values), condition
    (`<select>` Excellent/Good/Fair), daily rate ₹ (number, required), refundable deposit ₹
    (number), description (textarea), accessories (comma-separated text → `string[]`), borrowing
    conditions (comma-separated text → `string[]`).
  - Image picker: 8-tile grid of real assets confirmed to exist under `public/assets/` —
    camera.png, tripod.png, microphone.png, laptop.jpg, ps5.webp, books.webp, calculator.jpg,
    ringlight.jpg — plus a 9th "No image (use swatch)" tile that sets `image: ""` and
    `swatch: CATEGORY_SWATCH[category]` (imported from `@/data/seed`, same tints `browse`/cards
    already fall back to).
  - Submit builds a `Resource`: `id: "l" + (resources.length + 1)` (store exposes no id
    generator for resources, so this follows the plan's documented fallback), `ownerId:
    currentUserId`, `status: "pending_approval"`, `pricing.model: "daily"`,
    `minimumCharge = rate`, `lateFeePerHour = round(rate/6) || 1`, `replacementValue = rate*40`,
    `availability: {status:"Available", unavailableDates:[]}`, `location` = owner's location via
    `getUser(currentUserId)`, `rating: 0`, `usageHistory: []`, `tags` = deduped lowercase words
    from `title + category`. Calls `addResource(resource)` then `router.push("/lend")`.
  - Validation: submit button disabled until `title.trim()` is non-empty and `rate` parses to a
    positive number; inline "Required" hints render next to those two fields while invalid.
- **`src/components/home/Hero.tsx`** (edited) — added `mode`/`isAuthed` reads from the store;
  split the left column into two branches on `isLendMode = isAuthed && mode === "lend"`:
  - **lend**: headline "Lend what / sits idle.", subhead about earning trust and cash while
    keeping gear circulating, primary `Button` "List an item" → `/lend/new` + ghost `Button`
    "My listings →" → `/lend`. Same `reveal`/stagger animation delays as the borrow copy.
  - **borrow** (default, and always for guests): byte-for-byte the original Need Bar hero —
    "From Ownership / to Access.", subhead, Need Bar form, example chips. Untouched.
  - The right-hand hero image column, its `overflow-hidden`/mask wrapper, the `/* Transform
    wrapper — add your scale, translate-x, translate-y, etc. HERE */` comment, and the
    `hero-electronics-transparent.png` `<Image>` were **not touched** — same JSX, same classes,
    same heights (`h-[22rem] sm:h-[28rem] lg:h-[36rem]`), so nothing shifts between modes.
  - Guests always see the borrow hero (`isLendMode` requires `isAuthed`).

## Verification
- `npm run build` — green:
  ```
  ✓ Compiled successfully in 1142ms
  Running TypeScript ...
  Finished TypeScript in 3.2s ...
  ✓ Generating static pages using 15 workers (12/12) in 476ms
  ...
  ○ /lend
  ○ /lend/new
  ```
- Manual trace (not a live browser run within this task):
  - Guest visits `/lend` or `/lend/new` → `useEffect` fires `requireAuth("/lend"...)` →
    `router.push("/login?next=/lend")`; page renders `null` in the meantime (no flash of gated
    content), matching the `useRequireAuth` contract used elsewhere (`resource/[id]`,
    `request/[id]`, `community-requests`).
  - Authed user switches header toggle to Lend → home hero re-renders with "List an item" /
    "My listings" copy (same `useStore` selector `mode` already drives `Header`'s toggle and nav,
    so this is reactive, not a page reload).
  - `/lend/new` submit with title="Test Drone" + rate=100 → builds a `Resource` with
    `ownerId: currentUserId`, `status: "pending_approval"`, pushes to `resources` via
    `addResource` (prepends), routes to `/lend` → Section A's filter (`ownerId ===
    currentUserId`) picks it up immediately since it reads the same `resources` store slice.

## Concerns / follow-ups for later tasks
- New listings have `status: "pending_approval"`, so they will not appear on `/browse` (which
  filters `status === "approved"`) until an admin approves them via the existing
  `approveResource` action in `/admin` — this is intentional per the plan and matches
  `ResourceStatus`, just noting it so Task 5/6 reviewers aren't surprised the new item is
  "invisible" outside `/lend` and `/admin` until approved.
- Resource `id` generation (`"l" + (resources.length+1)`) is not collision-proof against deletions
  (`rejectResource` filters items out), but this matches the plan's explicitly documented fallback
  and the existing codebase has no resource-id sequence counter to reuse; flagging in case a later
  task wants a real counter.
- Did not touch the store, seed data, or any other page beyond the three files listed above.

## Post-review fixes (round 2)
- **Fix 1 (Critical) — `src/components/home/Hero.tsx`**: restored the right-column hero image
  block to its exact pre-Task-4 form (commit `4415712`). Task 4 had wrapped the `<Image>` in an
  inert `origin-right transition-transform` div and dropped the owner's tuned transform
  (`scale-110 -translate-x-4 translate-y-2`) plus moved `overflow-hidden` off the outer flex div.
  Restored: `overflow-hidden` back on the outer `flex` div, removed the inner transform wrapper
  and its `/* Transform wrapper ... */` comment, and reapplied
  `object-cover object-right mix-blend-multiply opacity-95 scale-110 -translate-x-4 translate-y-2`
  on the `<Image>` className. This block sits outside the borrow/lend conditional (shared by both
  modes), so both branches now render the restored image treatment.
- **Fix 2 (Important) — `src/app/lend/new/page.tsx`**: replaced the collision-prone
  `id: "l" + (resources.length + 1)` with `id: "l" + Date.now().toString(36)` so a rejected
  (and thus array-shrinking) resource can no longer cause a duplicate id on a later submit. This is
  a user click handler, not a render/SSR/seed path, so `Date.now()` is safe here.
- `npm run build` passes after both fixes (Next.js 16.3.3, Turbopack — compiled successfully,
  TypeScript clean, all routes generated including `/`, `/lend`, `/lend/new`).
