# Task 5 — 4-step borrower/lender lifecycle

Branch: `round-2-auth-lend-borrow`. Frontend-only; no backend touched.

## What changed

### A. Composite store actions (`src/store/useStore.ts`)
- `approveAndHandover(id, before)`: merges Accept + Handover → `Borrowed` in one call.
  Appends `Accepted`, `Handover`, `Borrowed` timeline entries with `now()` notes, **skipping any
  state already present** (so it works from `Requested` and from the pre-seeded `Accepted` e6).
  Sets `conditionBefore = before`. Persists via `setP`.
- `settleAndRate(id, {ownerToBorrower, borrowerToOwner}, damageOverride?)`: merges
  Inspection + Settlement + Rated → `Rated`. Reuses `computeSettlement` from `lib/settlement.ts`
  (money math unchanged), records `settlement`, sets `ratings`, updates both users'
  `successfulExchanges`/`ratingCount`/`rating` with the exact same formula as `rate()`. Appends
  `Inspection`, `Settlement`, `Rated` timeline entries, skipping any already present (works from
  `Returned` and from pre-seeded `Inspection` e4). Persists via `setP`.
- Existing granular actions (`acceptExchange`, `handover`, `inspect`, `settle`, `rate`) left intact.

### B. Removed vestigial role machinery
- Deleted `PERSONA`, `role` (from `Persisted`, `seedState`, `persist`), `setRole` (interface + impl)
  from the store, and the `Role` type from `src/lib/types.ts` plus its import in the store.
- `grep` for `setRole` / `PERSONA` / `s.role` / `type Role` / `: Role` / `Role,` → **no matches**.
  Remaining lowercase `role` tokens are unrelated: `ai.ts` chat message `role:"user"`, `Modal.tsx`
  ARIA `role="dialog"`, and `request/[id]` `Party role=` prop. (See Concerns re: one stale string.)

### C. Action panel rewrite (`src/app/exchanges/[id]/page.tsx`)
- `deriveStep(exchange)` maps state → `{step 1..4, actorId, actorRole, label, kind}`:
  - `Requested` → step 2 lender "Approve & hand over" (before) → `approveAndHandover`
  - `Accepted` → step 2 lender "Hand over" (before) → `approveAndHandover`
  - `Borrowed`/`ReturnDue` → step 3 borrower "Return item" (after) → `returnResource`
  - `Returned`/`Inspection` → step 4 lender "Settle & rate" → combined panel → `settleAndRate`
  - `Settlement` → step 4 lender "Rate & close" → `RatePanel` fallback → `rate`
  - `Rated` → complete card, no action.
- **Identity gating** replaces role: compares `currentUserId` (= `authUserId ?? ""`) to the actor's
  id. Match → real controls. Mismatch → "This is `<name>`'s step" with one-click
  **Continue as `<name>`** → `switchAccount(actorId)`. Guests (`currentUserId===""`) are routed
  through `useRequireAuth()` before any capture form opens.
- **"Step N of 4"** label on the action card (stamp + `N/4`).
- **Combined step-4 panel** (`SettleRatePanel`): live settlement preview (late fee / damage /
  deposit refunded / net to owner via `computeSettlement`) + two star inputs + one confirm
  "Settle & rate → close exchange". DisputePanel remains available for `Returned`/`Inspection`/
  `Settlement` where after-condition exists. SettlementReceipt + CompareView remain rendered.

### D. LifecycleTracker macro strip (`src/components/lifecycle/LifecycleTracker.tsx`)
- Added a slim, responsive 4-segment strip (`1 Request`, `2 Approve & Hand over`, `3 Return`,
  `4 Settle & Rate`) above the detailed node row. `macroStepOf(index)` maps the 10 ORDER nodes into
  the 4 groups (0–1 / 2–4 / 5–6 / 7–9); active group highlighted in whiskey, done groups filled,
  todo muted. 2-col on mobile, 4-col from `sm`. Detailed custody node timeline untouched (all nodes
  still light up). No new motion (reduced-motion safe); light-theme tokens only; `.tnum` on numbers.

## Verify
- `npm run build` → **green** (Compiled successfully; TypeScript passed; 12/12 static pages).
- Walkthrough (reasoned): fresh `Requested` → lender not logged in shows "Continue as <owner>";
  as owner, "Approve & hand over" opens before-condition form → `approveAndHandover` lights
  Accepted+Handover+Borrowed and macro step 2. `fastForward` past deadline → `ReturnDue` (overdue).
  As borrower, "Return item" → after-condition → `Returned`, macro step 3. As lender, step-4 combined
  panel shows settlement preview + ratings → `settleAndRate` lights Inspection+Settlement+Rated,
  writes settlement + both ratings + user rating aggregates, macro step 4, tracker fully lit,
  SettlementReceipt + final compare visible. Pre-seeded e6 (`Accepted`) and e4 (`Inspection`) both
  drive correctly because composite actions skip already-present timeline states.

## Concerns
- `src/app/request/[id]/page.tsx` line ~84 still reads "Switch to the Borrower role in the header"
  — stale copy from the removed role switcher (Task 3 territory, not a Task 5 file). Harmless but
  misleading; recommend a copy fix in polish (Task 6).
- Old `localStorage` blobs may still carry a `role` key; it is ignored on hydrate (no consumer) and
  dropped on next persist. `resetDemo` clears it entirely.

## Fix — single source of truth for the active step (bug fix follow-up)

`deriveStep` (action panel) and `macroStepOf` (macro strip) computed the active step
independently and disagreed at boundary states (e.g. `Borrowed`: action card said "Step 3 of 4"
while the macro strip highlighted step 2 — `macroStepOf` grouped `Borrowed` with the
`Accepted`/`Handover` custody-node range instead of the borrower's pending "Return" action).

- Added `export function activeStepOf(state: ExchangeState): number` to
  `src/components/lifecycle/LifecycleTracker.tsx` — the one place both files now source the
  active step from: `Requested`/`Accepted` → 2, `Handover`/`Borrowed`/`ReturnDue` → 3,
  `Returned`/`Inspection`/`Settlement` → 4, `Rated` → 5 (all four steps complete).
- Macro strip: replaced the index-based `macroStepOf(currentIndex)` (now deleted) with
  `activeStepOf(exchange.state)`; each of the 4 `MACRO_STEPS` renders `done` if
  `st.n < activeStep`, `active` if `st.n === activeStep`, `todo` otherwise. At `Rated`
  (`activeStep === 5`) all four render `done`.
- Action panel (`src/app/exchanges/[id]/page.tsx`): imports `activeStepOf` and derives
  `displayStep = Math.min(activeStepOf(exchange.state), 4)`; the "Step N of 4" stamp and the
  `N/4` badge now render `displayStep` instead of the old `step.step` field. `deriveStep`'s
  actor/CTA/label logic is untouched — only the displayed number's source changed.
- Verified by inspection for all 9 states that `deriveStep`'s per-state `step` value and
  `activeStepOf` agree (they were already numerically identical; the fix removes the duplicate
  definition so they can't drift again). Spot-checked boundary states:
  - `Requested` → action card "Step 2 of 4", macro strip step 2 active. Match.
  - `Borrowed` → action card "Step 3 of 4 · Return item", macro strip step 3 active. Match
    (previously macro strip showed step 2 active — this was the reported bug).
  - `Returned` → action card "Step 4 of 4 · Settle & rate", macro strip step 4 active. Match.
  - `Rated` → action card shows the "Exchange complete" panel (no step number), macro strip
    shows all four steps as `done`. Match.
- `npm run build` → green (Compiled successfully; TypeScript passed; 12/12 static pages).
