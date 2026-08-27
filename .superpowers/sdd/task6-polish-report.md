# Task 6 — Polish fixes report

## Fix 1 — hydration race on /lend and /lend/new
- `src/app/lend/page.tsx`: added `const hydrated = useStore((s) => s.hydrated);`, guard effect now `if (hydrated && !isAuthed) requireAuth("/lend");` with `hydrated` in deps, and render gate `if (!hydrated || !isAuthed) return null;`.
- `src/app/lend/new/page.tsx`: same pattern — `hydrated` read, effect condition `hydrated && !isAuthed`, deps `[hydrated, isAuthed, requireAuth]`, render gate `if (!hydrated || !isAuthed) return null;`.
- Click-time guards in `resource/[id]`, `request/[id]`, `community-requests` (via `useRequireAuth`) left untouched — they run post-hydration on user interaction and were already correct.
- Reasoning check: on a full reload of `/lend` with `authUserId` persisted in localStorage, the page now renders `null` until `hydrated` flips true (set by `StoreGate`'s effect), then re-evaluates `isAuthed` as true and renders My Listings — no redirect to `/login` fires.

## Fix 2 — bigger wordmark
- `src/components/Header.tsx`: wordmark span classes changed from `text-xl ... sm:text-2xl lg:text-[1.7rem]` to `whitespace-nowrap font-display text-2xl leading-none tracking-tight text-champagne sm:text-[1.8rem] lg:text-[2.1rem]`.
- Glyph icon bumped from 18x18 to 20x20 SVG inside the existing `h-8 w-8 sm:h-9 sm:w-9` circle to stay proportional.
- Verified header layout doesn't wrap/overflow via build; nav/menu/account controls unaffected.

## Fix 3 — stale role-switcher copy
- `src/app/request/[id]/page.tsx` line ~84: replaced "You're viewing this as the owner. Switch to the **Borrower** role in the header to request it." with "This is your own listing — you can't borrow from yourself. Switch to another account to request it." Same styling/placement retained.

## Build
`npm run build` — compiled successfully, TypeScript passed, all routes generated (see commit for full log tail).
