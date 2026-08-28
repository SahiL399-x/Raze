# Campus Circular

A campus lending platform where students discover, borrow, and lend equipment and gear —
built as a frontend-only Next.js app with a fully simulated backend (mock data, `localStorage`
persistence, no external services required).

## Features

- **Trust profiles** — verified badges, trust score, ratings, exchange history, late returns
  and disputes for every member.
- **Need-based discovery** — describe what you need in plain language and get back a matched
  bundle of items, with a transparent "why this match" score breakdown and automatic
  alternatives when the best-fit item is unavailable.
- **Resource listings** — browse, filter, and preview items with accessories, borrowing
  conditions, and usage history.
- **Charges & deposits** — clear borrowing charge / platform fee / refundable deposit
  breakdown, with an explicit borrowing agreement and simulated payment flow.
- **Full custody lifecycle** — a 10-state tracker (Requested → Accepted → Handover → Borrowed →
  Return Due → Returned → Inspection → Settlement → Rated) with before/after condition capture,
  photo tags, and a compare view.
- **Late fees, damage & disputes** — automatic settlement computation (late fee, damage
  deduction, deposit refund) with a dispute flow.
- **Community requests** — post an open "wanted" request when nothing in the catalogue
  matches, and let other members offer items directly.
- **Campus wallet** — top up and pay with an in-app wallet, including a cross-device demo flow
  (scan a QR from a phone to top up on a laptop).
- **Live notifications** — a notification center for requests, approvals, handovers,
  settlements, and wallet activity.
- **Admin panel** — resource approvals, overdue/dispute queues, a transaction ledger, and
  member moderation.
- **Impact dashboard** — campus-wide stats: money saved, on-time return rate, most-shared
  categories, and platform fees collected.
- **Optional AI enrichment** — an opt-in setting to enrich free-form need parsing and generate
  an AI damage assessment; the app works fully offline without it.

## Tech stack

- [Next.js](https://nextjs.org) (App Router) + React 19 + TypeScript
- [Zustand](https://github.com/pmndrs/zustand) for client-side state, persisted to
  `localStorage`
- Tailwind CSS v4
- [Lenis](https://github.com/darkroomengineering/lenis) for smooth scroll
- `qrcode` for the wallet top-up QR flow

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

- **Borrower / Owner** roles are switched instantly from the header — no signup required.
- **Admin panel** (`/admin`) passcode: `circular`
- Use the demo clock in the header to fast-forward time and exercise overdue returns and
  settlement without waiting in real time.
- **Reset demo data** (in the same header menu) wipes `localStorage` and reloads the original
  seed data.

## Project structure

```
src/
  app/            Routes (App Router) — home, browse, resource/exchange detail, admin, etc.
  components/     UI components, including the lifecycle tracker and lender/borrower flows
  lib/            Domain logic — pricing, matching/intent engine, settlement, condition scoring
  store/          Zustand store (state + localStorage persistence)
  data/           Seed data
```

## Build

```bash
npm run build
```
