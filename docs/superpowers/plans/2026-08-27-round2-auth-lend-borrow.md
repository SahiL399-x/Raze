# Round 2 Plan — Auth wall · Lend/Borrow · 4-step lifecycle · polish

Campus Circular advanced past hackathon round 1. Round-2 mentor feedback + owner requests:
add a real login wall, `.edu.in`-gated student signup, replace the owner/borrower/admin
switcher with a **Lend / Borrow** mode, cut the borrower↔lender flow to **4 steps** (keeping
authenticity), enlarge the wordmark, and polish out AI-slop with the `impeccable` skill.

Frontend-only Next.js (App Router) + Zustand + localStorage. **No backend/API/DB.**

---

## Global Constraints (bind every task)

1. **Frontend-only.** No server routes, API, or DB. All state in the Zustand store, persisted to
   `localStorage`. Auth is fully simulated (no real password check).
2. **Theme = light warm-editorial (already in `globals.css`).** Use existing Tailwind tokens —
   `balsamico` = cream ground `#F6F0D8`, `coffee` = white card, `champagne` = Cool-Blue text
   `#113047`, `whiskey` = Redwood accent `#B02A29`, `honey` = Burnt Umber, `slate` = `#7390B9`.
   Never reintroduce a dark theme or new hues.
3. **Reuse primitives** in `src/components/ui.tsx` (`Button`, `Stamp`, `Avatar`, `Stars`,
   `ConditionPill`, `StateBadge`) and classes `tag-card`, `.stamp`, `.tnum`, `.io`/`data-io`,
   `.reveal`. Match the existing quiet editorial altitude.
4. **No emojis in UI.** Custom easings only (`--ease-expo`). Respect `prefers-reduced-motion`.
   Visible focus rings. Tabular figures (`.tnum`) on every number.
5. `npm run build` MUST stay green. TypeScript strict — no `any` leaks.
6. **Seed/localStorage gotcha:** seed changes only reload after "Reset demo data". After changing
   `seed.ts`, note it; the store `resetDemo()` re-seeds.
7. **Demo must stay two-sided and fast.** A logged-in student is one account; provide instant
   **account switching** (seeded students, no password) so a judge can play borrower then lender
   without a real logout/login cycle.

---

## Store interface contract (Task 1 establishes; later tasks consume verbatim)

Add to `useStore` (replacing `role`/`setRole`/`PERSONA`):

```ts
// state
authUserId: string | null;      // logged-in student id, or null (guest)
mode: "borrow" | "lend";        // UX mode toggle (default "borrow")
// currentUserId stays as a string: equals authUserId ?? "" (keeps existing consumers working)

// selectors/helpers
isAuthed: () => boolean;         // authUserId !== null

// actions  (all persist)
login: (email: string) => { ok: boolean; error?: string };     // match seeded user by email (case-insensitive); no password check
signup: (input: { name: string; email: string; department: string; year: string })
        => { ok: boolean; error?: string };                    // email MUST end ".edu.in" (case-insensitive) & be unique; creates a User, logs in
logout: () => void;
switchAccount: (userId: string) => void;                       // demo convenience: set authUserId directly
setMode: (mode: "borrow" | "lend") => void;
```

- `User` gains an `email: string` field (`src/lib/types.ts`); every seeded user gets a
  `<first>.<last>@tsec.edu.in` address; `ADMIN_USER` too (admin stays separate).
- New signups default: `verified:false, trustScore:50, rating:0, ratingCount:0,
  successfulExchanges:0, lateReturns:0, disputes:0, location:{block:"Campus",distanceMeters:200}`.
- `createExchange` etc. keep using `currentUserId` (= authUserId).
- Persist `authUserId` and `mode` alongside existing persisted slices. `resetDemo` resets
  `mode:"borrow"` but **keeps the user logged in** (don't yank them to guest mid-demo) — actually
  reset should return `authUserId:null`? NO: keep current auth so a reset mid-demo doesn't log you
  out. Set `mode:"borrow"`, leave `authUserId` untouched on reset.

---

## Task 1 — Auth foundation (store + types + seed emails)

**Files:** `src/lib/types.ts`, `src/store/useStore.ts`, `src/data/seed.ts`.

- Add `email` to `User`; add emails to all seeded users + `ADMIN_USER` (`admin@campuscircular.edu.in`).
- Implement the store interface above. Remove `Role`/`role`/`setRole`/`PERSONA` (the `Role` type in
  types.ts may stay only if unused elsewhere — otherwise delete it).
- `currentUserId` derived: initialise `authUserId:null`, `currentUserId:""`. Whenever auth changes,
  set `currentUserId = authUserId ?? ""`.
- `login`: trim+lowercase email; find seeded user; ok/set or `{ok:false,error:"No account for that email"}`.
- `signup`: validate `.edu.in` suffix → else `{ok:false,error:"Use your college email ending in .edu.in"}`;
  duplicate email → error; else push new User (id `s<seq>`), log in, `{ok:true}`.
- Persist `authUserId`, `mode`. Update `Persisted` interface + `persist()` + `hydrate()` + `seedState()`.

**Verify:** `npm run build` green. In a scratch node check or brief manual reasoning, confirm
`signup({email:"x@y.com"})` → error, `signup({email:"x@tsec.edu.in"})` → ok.

## Task 2 — Login/Signup page + auth wall + account menu

**Files:** new `src/app/login/page.tsx`, new `src/lib/useRequireAuth.ts` (hook),
new `src/components/AccountMenu.tsx`; touch call sites that start interactions.

- `/login`: two tabs — **Log in** (email + password field [password ignored, note "demo"],
  submit → `login`) and **Sign up** (name, college email, department, year, password → `signup`;
  show the `.edu.in` error inline). Honour `?next=<path>` → redirect there on success. Include a
  small **"Quick demo accounts"** row: buttons for Aarav Menon (borrower persona) and Diya Kapoor
  (lender persona) calling `switchAccount` then routing to `next` or `/`.
- `useRequireAuth()`: returns `(next?: string) => boolean` — if authed returns true; else routes to
  `/login?next=…` and returns false. Interactive entry points must call it first:
  `resource/[id]` "Request to borrow", `request/[id]` confirm, `community-requests` post/offer,
  exchange lifecycle actions, dispute raise, rating. (Guests may still VIEW pages.)
- `AccountMenu` (header, when authed): avatar → dropdown with name+email, **Switch account**
  (lists seeded students, one-click `switchAccount`), **Admin desk** link (`/admin`), **Log out**.

**Verify:** guest clicking "Request to borrow" lands on `/login?next=/request/r1`; after login,
returns and can proceed. Build green.

## Task 3 — Header: Lend/Borrow toggle, bigger wordmark, auth-aware controls

**Files:** `src/components/Header.tsx` (+ use `AccountMenu`).

- Remove the `borrower/owner/admin` switcher entirely.
- **Wordmark:** enlarge "Campus Circular" — use `font-display` at a notably larger, eye-catching
  size (≈`text-2xl`→`text-[1.7rem]` lockup, tight tracking), keep the circular glyph, ensure it
  still fits the sticky bar and mobile. Make it the clear visual anchor top-left.
- When **authed:** show a **Lend / Borrow** pill toggle (`mode`) + `AccountMenu`. When **guest:**
  show "Log in" and "Sign up" buttons (link to `/login`), no toggle/account.
- Nav adapts to `mode`:
  - **borrow:** Need Desk `/`, Browse `/browse`, My Borrows `/exchanges`, Requests
    `/community-requests`, Impact `/impact`.
  - **lend:** My Listings `/lend`, List an Item `/lend/new`, Incoming `/exchanges`, Impact `/impact`.
- Keep the demo clock control. Move Admin out of the top bar (into AccountMenu).

**Verify:** toggling Lend/Borrow swaps nav; guest sees Log in/Sign up. Build green.

## Task 4 — Lend/Borrow experience + "List an item" flow

**Files:** new `src/app/lend/page.tsx` (my listings + incoming requests summary), new
`src/app/lend/new/page.tsx` (list-an-item form), touch `src/app/page.tsx` / `home/Hero.tsx` to
reflect `mode` on the landing hero primary CTA (borrow → Need Bar; lend → "List an item").

- `/lend`: for the authed user — their listed resources (reuse `ResourceCard`), and a compact list
  of **incoming requests** (exchanges where they are `ownerId` and state is early) linking to the
  exchange. Empty states invite listing.
- `/lend/new`: a form (title, category select, condition, daily rate, deposit, description,
  accessories, borrowing conditions, pick an image from `public/assets` OR leave swatch) → builds a
  `Resource` (owner = authUserId, `status:"pending_approval"`) via a new store action `addResource`
  (already exists — reuse) and routes to `/lend`. Gate behind `useRequireAuth`.
- Home hero: when `mode==="lend"`, swap the Need Bar headline/CTA to a lend-oriented hero ("Lend
  what sits idle") with a primary "List an item" button; keep borrow hero for `mode==="borrow"`.

**Verify:** in lend mode, list an item → appears under My Listings. Build green.

## Task 5 — 4-step borrower↔lender lifecycle

**Files:** `src/store/useStore.ts` (composite actions), `src/app/exchanges/[id]/page.tsx`
(action panel), `src/components/lifecycle/LifecycleTracker.tsx` (macro-step strip).

- Keep the 9-state machine + granular tracker (authenticity). Collapse **user actions to 4**:
  1. **Request & Pay** — borrower (`createExchange`, already one step incl. payment).
  2. **Approve & Hand over** — lender: new `approveAndHandover(id, before)` sets Accepted→Handover→
     Borrowed in one action, appending all three timeline entries + `conditionBefore`.
  3. **Return** — borrower (`returnResource(id, after)`; unchanged, Returned).
  4. **Settle & Rate** — lender: new `settleAndRate(id, {ownerToBorrower, borrowerToOwner},
     damageOverride?)` runs Inspection→Settlement→Rated in one action (compute settlement + record
     ratings + close).
- Exchange detail action panel: label the current action as **Step N of 4** with the names above,
  and **gate by identity** — compare `authUserId` to `exchange.ownerId`/`borrowerId` (NOT the old
  `role`). If the authed user isn't the actor, show "Switch to <name>'s account to continue" with a
  one-click account switch (via store `switchAccount`) instead of the old role hint.
- Add a slim **4-step macro strip** above/inside the tracker mapping the 10 nodes to the 4 steps
  (e.g. brackets or a 4-dot header), so judges see "4 steps" at a glance while the detailed custody
  timeline remains.
- Keep before/after condition capture, settlement math, dispute, ratings all intact.

**Verify:** drive request→approve&handover→(fast-forward)→return→settle&rate end-to-end; tracker
fully lights; settlement receipt + ratings correct. Build green.

## Task 6 — Impeccable polish + build + rehearsal (controller-run, not a subagent)

- Run `impeccable detect src/` and invoke the `impeccable` **skill** for design judgment on the new
  surfaces (login, header/wordmark, lend flow, 4-step panel). Fix any slop/inconsistencies.
- `npm run build` green; Playwright rehearsal of the new gated flow + 4-step lifecycle.
- Then `superpowers:finishing-a-development-branch`.

---

## Notes / decisions

- **Account (who) vs Mode (what):** `authUserId` is identity; `mode` is a view toggle. This lets one
  student both lend and borrow, and keeps the two-sided demo fast via account switching.
- **Admin** stays a separate `/admin` passcode desk (unchanged), linked from AccountMenu — not part
  of the Lend/Borrow toggle.
- **Seed exchanges** keep their existing owner/borrower ids (u1..u10) so the pre-seeded lifecycle
  stages still render.
