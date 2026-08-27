# Campus Circular — Demo Walkthrough

> A script for the live judging demo. Target: **2 minutes**, every numbered requirement
> touched at least once. Rehearse this exact path once before presenting — it has been
> tested end-to-end with zero dead ends.

---

## Login credentials / access

**No signup or login is needed for Borrower/Owner** — this is a frontend simulation, so
identity is switched instantly with the **role switcher** in the header (Borrower / Owner /
Admin pills, top right).

| Role | How to access | Acts as |
|---|---|---|
| **Borrower** | Click "Borrower" in the header (default on load) | Aarav Menon — Computer Engineering, TE |
| **Owner** | Click "Owner" in the header | Diya Kapoor — Electronics & Telecom, BE |
| **Admin** | Go to `/admin` → enter passcode | Circulation Desk (administrator) |

**Admin passcode:** `circular`

Two more header controls you'll use live:
- **Demo clock** (the clock-icon pill, next to the role switcher) — click it to **fast-forward
  time** (+6h / +1d / +3d). This is how overdue returns, late fees and settlement get
  demonstrated without waiting in real time.
- **Reset demo data** — inside the same clock dropdown. Wipes localStorage and reloads the
  original seed. Run this once right before you go on stage, and again if a rehearsal run
  leaves the data in a mid-demo state.

Everything else (payments, approvals, settlements) is simulated — there are no real
transactions, and no external accounts are required.

---

## Before you go on stage

1. Open `/`, click the clock icon → **Reset demo data**. This guarantees you're demoing from
   a clean, deterministic seed (28 resources, 10 members, 6 pre-seeded exchanges at different
   lifecycle stages).
2. Confirm you're on the **Borrower** role (default).
3. Keep the browser at reasonably wide width — the lifecycle tracker's horizontal timeline
   is the most impressive on desktop.

---

## The 2-minute script

### 1. Land on Home — the Need Bar (Req. 4, 5, 13)
Say: *"Instead of a search bar, students describe what they need."*
Type into the Need Bar:
> **"I need to make a reel for my club event tomorrow"**

Click **Find**. Point out:
- The engine returns a **4-item bundle**: Camera, Tripod, Microphone, Lighting — not a
  single item.
- Each card shows a **"Why this match"** breakdown (suitability, availability, distance,
  trust, condition, cost) — a transparent, weighted score, not a black box.
- The **Lighting** slot shows the best-suited item (the ring light) is **unavailable**, and
  the engine automatically offers the **LED Softbox as an alternative** — this is the
  "smart matching + alternatives" requirement in action (Req. 5).
- Scroll down briefly to the **Impact strip** — live campus stats (money saved, on-time
  rate, active members) update as exchanges complete.

### 2. Open the camera → trust, charges, deposit (Req. 1, 2, 6)
Click into the **Canon EOS 90D DSLR** card.
- Point out the **owner trust card** on the right: verified badge, trust score meter,
  rating, exchange history, late returns, disputes — this is the full trust profile
  (Req. 1).
- Point out the **charges breakdown**: borrowing charge vs. **refundable security deposit**,
  clearly separated (Req. 6).
- Scroll to show **included accessories**, **borrowing conditions**, and **previous
  circulation** (usage history) — full item preview (Req. 2).

### 3. Request → agreement → payment (Req. 6, 7, 12)
Click **Request to borrow**.
- Show the **agreement summary**: resource, owner ↔ borrower, duration (adjustable), and
  responsibilities — must be explicitly confirmed (Req. 7).
- Point at the equation: **Borrowing Charge + Platform Fee + Deposit = Total** (Req. 12).
- Check the agreement checkbox, click **Confirm & pay** — a brief simulated payment spinner,
  then a receipt with an exchange ID.
- Click **Track this exchange →**.

### 4. Owner side — accept + hand over (Req. 8, 9)
Switch the header role to **Owner**.
Say: *"Judges want to see both sides — no logging out."*
- Click **Accept request**.
- Click **Hand over** → a modal opens: **log the before-condition** (checklist, star rating,
  a photo tag). Confirm.
- Point at the **lifecycle tracker** — this is the signature element: 10 custody states,
  the current one pulsing, a **condition photo tag hanging off the Handover node** (Req. 8, 9).

### 5. Fast-forward → overdue → return with damage (Req. 9, 10)
Click the **clock icon** → **+3d**.
- The exchange automatically flips to **Return Due**, and the tracker's custody segment
  turns **overdue red**.
Switch role to **Borrower**.
- Click **Confirm return** → in the modal, **uncheck one checklist item** (simulating a
  scratch) → Confirm.
- Point at the **before/after compare view** that appears — side by side, the changed item
  is flagged (Req. 8, 10).

### 6. Owner — inspect, settle, rate (Req. 10, 12)
Switch role to **Owner**.
- Click **Inspect return**, then **Compute settlement**.
- Point at the **settlement receipt**: late fee (hours × rate), damage deduction, deposit
  refunded, **net to owner** — all computed live (Req. 10).
- (Optional) Point at **Raise dispute** if you want to show the dispute flow instead of/after
  settlement — it's available right below the receipt.
- Scroll to **Rate each other** → submit ratings → exchange closes (state: **Rated**).

### 7. Admin — monitoring + fees (Req. 11, 12)
Go to `/admin`, enter passcode **`circular`**.
- **Overview** tab: KPIs — listed resources, total exchanges, overdue count, open disputes,
  platform fees collected.
- **Approvals** tab: a pending listing waiting for admin approval/rejection.
- **Overdue** / **Disputes** tabs: live queues (the pre-seeded overdue cricket kit and the
  disputed JBL speaker will already be here even without your live run).
- **Transactions** tab: full ledger — every exchange's charge / platform fee / deposit / total,
  proving the platform fee is tracked centrally (Req. 12).
- **Members** tab: suspend/reinstate a member — shows moderation power.

### 8. Close on Impact (Req. 13)
Go to `/impact`.
- **Money saved**, **on-time return rate**, **most-shared categories**, **platform fees
  collected** — the "why this matters" close.

---

## If you have extra time (stretch talking points)

- **Community requests** (`/community-requests`): when nothing matches a need, students post
  an open "wanted" request instead of hitting a dead end (Req. 5).
- **AI enrichment (optional, off by default)**: the gear icon in the header opens a settings
  panel for an Anthropic API key. If pasted, it enriches free-form need parsing and adds an
  **AI damage assessment** button on the condition-compare view — entirely additive, the app
  works fully offline without it. Good to mention if asked "is AI actually used," but **don't
  rely on network access during the live demo**.
- **Reset demo data** — show it live if you want to prove nothing is hard-coded per-view;
  it wipes and re-seeds instantly.

---

## Quick reference — what maps to which requirement

| # | Requirement | Where to show it |
|---|---|---|
| 1 | User & Trust Profile | Resource detail (owner card) · `/profile/[id]` |
| 2 | Resource Listing & Preview | `/resource/[id]` |
| 3 | Resource Discovery | `/browse` (search, filter, sort) |
| 4 | Need-Based / AI-Assisted Discovery | Home Need Bar |
| 5 | Smart Matching & Alternatives | Need results (bundle + alternative offer) · `/community-requests` |
| 6 | Charges & Security Deposit | Resource detail + `/request/[id]` |
| 7 | Borrowing Agreement | `/request/[id]` |
| 8 | Before & After Condition Tracking | Exchange detail — condition modal + compare view |
| 9 | Borrowing Lifecycle | Exchange detail — lifecycle tracker |
| 10 | Late Return, Damage & Settlement | Exchange detail — settlement receipt + dispute panel |
| 11 | Admin Panel | `/admin` |
| 12 | Platform Fee | `/request/[id]` breakdown + `/admin` → Transactions |
| 13 | Campus Impact Dashboard | `/impact` |
