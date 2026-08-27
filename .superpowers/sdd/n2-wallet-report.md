# N2 — Campus Budget Wallet

## What was built
- `User.balance: number` added to `src/lib/types.ts`.
- `src/data/seed.ts`: every seeded user (u1–u10) given a distinct starting
  balance in the 800–4000 range; `ADMIN_USER.balance = 0`.
- `src/store/useStore.ts`:
  - `STORAGE_KEY` bumped to `campus-circular-v10` (schema change — old
    localStorage payloads lack `balance`, so a bump forces a clean reseed
    instead of leaving users with `balance: undefined`).
  - `signup()` now defaults new accounts to `balance: 500`.
  - New `addFunds(amount)` action: credits the *current* user (by
    `currentUserId`) and no-ops on non-positive amounts. Persists via `setP`.
  - `createExchange()` (the payment moment): now also debits the borrower's
    `charges.total` and credits the owner's `charges.borrowingCharge` in the
    same `users` array mutation, in the same `setP` call as the exchange
    write. Platform fee is retained by the platform (not credited anywhere);
    the deposit is escrow (not credited to the owner at payment time).
  - `settle()` and `settleAndRate()` (the settlement moment): credit the
    borrower's `settlement.depositRefunded` and the owner's
    `settlement.lateFee + settlement.damageDeduction`. In `settleAndRate`
    this is merged into the existing per-user rating-update map so each user
    object is only touched once.
  - Settlement math itself (`computeSettlement` in `src/lib/settlement.ts`)
    was **not touched** — only balance movements were added alongside it.
- `src/components/Wallet.tsx` (new): a `Modal`-based "Add money to campus
  wallet" dialog — current balance, ₹100/₹500/₹1000 chips + custom amount
  input, a UPI QR (generated client-side via `qrcode`'s `toDataURL` from
  `upi://pay?pa=campuscircular@upi&pn=Campus%20Circular&am=<amount>&cu=INR`,
  regenerated on amount change via a `useEffect` keyed on `[open, amount]`),
  a placeholder box shown if QR generation fails/is pending, and a primary
  "I've paid — add ₹<amount>" button that calls `addFunds` and shows a brief
  success state before auto-closing.
- `src/components/AccountMenu.tsx`: dropdown now shows the current user's
  wallet balance in a `.tnum` line plus an "Add money" button that opens the
  `Wallet` modal (rendered outside the dropdown's conditional block so it
  survives the dropdown closing).
- `src/app/request/[id]/page.tsx`: confirm/pay step now shows the borrower's
  wallet balance, computes `insufficientBalance = borrower.balance <
  charges.total`, disables the "Confirm & pay" button and shows an
  "Insufficient balance — add money" panel with a button that opens the
  `Wallet` modal when true. The success ("done") panel notes the new wallet
  balance.
- `package.json` / `package-lock.json`: added `qrcode` (dependency) and
  `@types/qrcode` (devDependency).

## Money trace for one borrow (worked example, e1-style: borrowingCharge
220, platformFee 15, deposit 2500, total 2735; settlement with no late fee,
no damage → depositRefunded 2500)
1. **Payment** (`createExchange`): borrower balance `-= 2735`; owner balance
   `+= 220`. Platform fee (15) and deposit (2500) are not credited to
   anyone at this point — fee is platform revenue, deposit is escrow.
2. **Settlement** (`settle` / `settleAndRate`): borrower balance `+= 2500`
   (deposit refund); owner balance `+= lateFee + damageDeduction` (0 in the
   clean case, or the respective non-zero amounts if late/damaged).
3. Net effect in the clean case: borrower is down exactly `total -
   depositRefunded` = platformFee + borrowingCharge (220 + 15 = 235, i.e.
   what they actually paid for the rental); owner is up exactly
   borrowingCharge (220).

## Insufficient-balance path
`src/app/request/[id]/page.tsx` computes `insufficientBalance` from the
live `borrower.balance` vs `charges.total`. When true: the "Confirm & pay"
button is disabled and a redwood-accented panel appears with copy
"Insufficient balance — add money" and an "Add money" button that opens the
`Wallet` modal (same component used from `AccountMenu`). Topping up via the
modal updates `balance` in the store immediately; since `getUser` is called
fresh in the render body (not memoized), the next render re-evaluates
`insufficientBalance` and un-disables the button without a page reload.

## Build
`npm run build` — compiled and typechecked clean, all 13 routes generated
(9 static, 4 dynamic incl. `/request/[id]`). No `any` used; `qrcode`'s
bundled types cover the `toDataURL` call.

## Notes / concerns
- QR generation runs client-side only (`import("qrcode")` inside a
  `useEffect`), so it never touches SSR/build; on failure it falls back to
  a dashed placeholder box with explanatory copy, and the "I've paid" flow
  still works regardless of QR success (fully simulated, no real network
  call).
- Bumping `STORAGE_KEY` means any existing demo `localStorage` state from
  before this change is discarded on next load (falls through to fresh
  seed) rather than crashing on a missing `balance` field.
