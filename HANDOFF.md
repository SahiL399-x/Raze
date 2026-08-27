# Campus Circular — Resume / Handoff Plan

> Read this fully before writing code. It captures the theme, the design system, the
> architecture, the gotchas, and the **next task** (an image-forward browse catalogue).
> The project is a **frontend-only Next.js app** — no backend, no database. All state is
> mock data seeded into `localStorage`. Do not add an API, server, or DB.

---

## 0. Current state (what already works)

All 13 competition requirements are built and demo-proven end-to-end:
trust profiles · listings · discovery · natural-language need engine · smart matching +
alternatives · charges/deposit · agreement + simulated payment · before/after condition
compare · **10-state custody lifecycle** · late-fee/damage/dispute/settlement · admin panel ·
platform fee · impact dashboard. There is also an **optional Layer B LLM** (off by default).

- **Run:** `npm run dev` → http://localhost:3000
- **Build:** `npm run build` (passes clean — keep it that way)
- **Admin passcode:** `circular`
- **Demo clock + role switcher + "Reset demo data"** live in the header.

Routes: `/` `/browse` `/resource/[id]` `/request/[id]` `/exchanges` `/exchanges/[id]`
`/profile/[id]` `/community-requests` `/impact` `/admin`.

---

## 1. THE THEME — "Circulation Desk" (read this twice)

The identity is a **library circulation desk / custody ledger**: lending, borrowing, chain
of care, luggage tags, checkout slips, rubber stamps, ledger lines. Everything should feel
**physical, warm, and archival** — never generic "AI dashboard". Numbers matter (fees,
deposits, distances, trust) so they are always set in a **tabular monospace**.

### Palette (user-provided, roasted/luxury) — defined in `src/app/globals.css` `@theme`

| Token (Tailwind) | Hex | Role |
|---|---|---|
| `balsamico` | `#150C0C` | App background (deepest — the desk surface) |
| `coffee` | `#34150F` | Cards / panels / elevated surfaces |
| `coffee-2` | `#431E14` | Slightly raised surface (avatars, insets) |
| `champagne` | `#EACEA9` | Paper / primary light text |
| `whiskey` | `#D39858` | **Primary accent** — buttons, links, focus, "in custody" |
| `honey` | `#85431E` | Secondary accent — rules, stamps, scrollbar |

**Semantic colours (reserved for lifecycle meaning ONLY — never decorative):**

| Token | Hex | Meaning |
|---|---|---|
| `custody` | `#D39858` | In your custody (amber = holding) |
| `overdue` | `#B23A2E` | Late / overdue (muted brick red) |
| `settled` | `#5E7A4F` | Settled / done (dusty olive) |

Line/border tokens: `--color-line` (`rgba(234,206,169,.14)`), `--color-line-strong` (`.26`).
Text presence tokens: `--text-1/2/3` (champagne at 100/66/42%).

**Rule:** do not introduce new hues. Neutrals/brand = the 6 browns; state = the 3 semantics.
Never pure black/white.

### Typography — `src/lib/fonts.ts`

| CSS var / class | Font | Use |
|---|---|---|
| `--font-display` / `.font-display` | **Malden** (local, `src/fonts/Malden.woff`) | Hero + big page titles ONLY |
| `--font-serif` / `.font-serif-face` | Fraunces (variable) | Card titles, section sub-heads |
| `--font-body` (body default) | Space Grotesk | UI, body copy |
| `--font-mono` / `.tnum` | Space Mono | **All numbers** (money, distance, trust, dates, IDs) |

`.tnum` = mono + `tabular-nums`. Use it on every figure. Display type is set tight
(`letter-spacing:-0.02em`, `line-height:0.92`) and huge (`clamp(3.2rem,9vw,7.5rem)` on the hero).

### Signature UI classes (in `globals.css`)

- `.tag-card` — the **luggage-tag card**: coffee bg, hairline border, 14px radius. The primary
  surface for everything. Pair with `<span className="tag-hole" />` for a punched-hole detail.
- `.stamp` — a rubber-stamp label (mono, uppercase, wide tracking, whiskey). Used as eyebrows.
- `.rule` — a 1px ledger hairline.
- `.io` + `data-io` — scroll-reveal (fades/rises in via `RevealObserver`). Put on anything
  below the fold. `.reveal` (with `style={{animationDelay}}`) = load-time entrance choreography.
- `.spin-slow`, `.float-y` — ambient motion (hero custody ring, floating camera).

### Motion & craft (non-negotiable, already wired)

- **Custom easings only:** `--ease-expo (0.16,1,0.3,1)`, `--ease-quart`, `--ease-expo-io`.
  No `ease`/`linear`.
- **Lenis smooth scroll** (`SmoothScroll.tsx`), **custom cursor** (`Cursor.tsx`, whiskey ring
  that grows over `[data-cursor]`), **branded `::selection`**, visible focus rings.
- `prefers-reduced-motion` fully respected (kills animations, forces `.io`/`.reveal` visible).
- Add `data-cursor` to every new interactive element so the cursor enlarges over it.

**When building anything new: reach for `tag-card`, `stamp`, `.tnum`, the `Button`/`Stamp`/
`Avatar`/`Stars`/`ConditionPill`/`StateBadge` primitives in `src/components/ui.tsx`.** Match
the existing altitude — quiet everywhere, boldness spent only on the lifecycle tracker + hero.

---

## 2. Architecture map

```
src/
  app/                    # routes (all client components — 'use client')
    layout.tsx            # fonts, providers (SmoothScroll, Cursor, RevealObserver, StoreGate, Header, Footer)
    page.tsx              # Home = Hero + ImpactStrip + Featured
    browse/…              # ← catalogue grid (the page you'll extend)
    resource/[id]/…       # item preview + trust card + charges
    request/[id]/…        # agreement → simulated payment
    exchanges/…           # list + [id] detail (LIFECYCLE TRACKER lives here)
    profile/[id]/…        # trust profile + listings + history
    community-requests/…  # "wanted" posts
    impact/…              # campus impact dashboard
    admin/…               # separate login + dashboard
  components/
    ui.tsx                # Button, Stamp, Stars, Avatar, ConditionPill, StateBadge, TrustMeter, Reveal
    ResourceCard.tsx      # the card used in browse/featured/results  ← image logic here
    Header.tsx Footer.tsx TrustCard.tsx ExchangeRow.tsx ChargesBreakdown.tsx Modal.tsx
    home/                 # Hero, NeedResults, ImpactStrip, Featured
    lifecycle/            # LifecycleTracker, ConditionForm, CompareView, SettlementReceipt, DisputePanel, RatePanel, AiDamageAssessment
  data/seed.ts            # ← ALL mock data (users, resources, exchanges, requests, config)
  store/useStore.ts       # Zustand store + localStorage persist + simulated clock + all actions
  lib/
    types.ts intent.ts settlement.ts pricing.ts impact.ts condition.ts util.ts fonts.ts ai.ts
  fonts/Malden.woff
public/assets/            # camera.png, tripod.png, ringlight.jpg  ← put new equipment images here
```

- **State:** one Zustand store (`useStore`). Every mutation persists to `localStorage`
  (key `campus-circular-v1`). SSR renders the deterministic seed, then `StoreGate` hydrates
  from localStorage on mount → no hydration mismatch.
- **Simulated clock:** `useStore.now()` = `BASE_TIME + clockOffsetMs`. Never use `Date.now()`
  for domain logic. `fastForward(h)` advances it and auto-flips overdue borrows to `ReturnDue`.
- **Money math:** `lib/pricing.ts` (`Charge + Platform Fee + Deposit = Total`), `lib/settlement.ts`
  (late fee, damage from checklist, refund, net-to-owner).

### ⚠️ The #1 gotcha — seed vs. localStorage

`src/data/seed.ts` only re-seeds when localStorage is empty. **After editing seed data you will
NOT see changes until you click "Reset demo data"** (in the header clock dropdown) or clear
localStorage. Always reset after editing the catalogue.

---

## 3. The `Resource` model & how images render (critical for your task)

Defined in `src/lib/types.ts`. Each resource has EITHER a real image OR a colour swatch:

```ts
Resource {
  id, ownerId, title, category,          // category ∈ 7 fixed values (see types.ts)
  image: string,                          // "/assets/foo.png"  (empty "" → use swatch)
  swatch?: string,                        // tint used when image === ""
  description, condition,                 // 'Excellent' | 'Good' | 'Fair'
  accessories[], availability, location,
  pricing: { model:'daily'|'hourly', rate, minimumCharge, deposit, lateFeePerHour, replacementValue },
  borrowingConditions[], rating, usageHistory[],
  status: 'pending_approval'|'approved'|'flagged',
  tags: string[],                         // ← powers the natural-language intent engine
}
```

**`ResourceCard.tsx` rendering (already handles both):**
- If `image` is set → `<Image … className="object-contain p-6">` on a `balsamico` panel.
  `object-contain` means **transparent PNG cutouts** and normal photos both look right.
- If `image === ""` → a radial-gradient swatch card showing the first word of the title in
  display type (the current placeholder look).

**`tags` matter:** the Need Bar (`lib/intent.ts`) matches a resource to a need-bundle by tag.
When you add a camera, tag it `["camera","dslr","video","reel","shoot","photography", …]`.
See `INTENTS` in `intent.ts` for the tag vocabulary each bundle expects.

---

## 4. NEXT TASK — Image-forward Browse catalogue

**Goal:** replace the swatch placeholders with real equipment photos so `/browse` reads as a
proper rental catalogue, and (optionally) make the grid more image-forward.

### 4a. Preparing images (match the existing pipeline)

Two kinds of source image, two treatments — both already proven in this repo:

1. **Transparent product cutout** (preferred for hero-y items like camera/tripod). If the source
   PNG has a real/checkerboard background, restore true transparency so it floats on the palette.
   The working script is `scripts/dechecker.py` (flood-fill or `global` mode). It:
   - keys out light-grey checkerboard, trims to content bbox, outputs a clean RGBA PNG.
   - Usage: `py dechecker.py in.jpg out.png [global]` (`global` also removes checker trapped
     inside enclosed shapes, e.g. between tripod legs — safe for dark subjects).
   Then drop the PNG in `public/assets/` and set `image: "/assets/<name>.png"`.
2. **Real photo with a background** (like `ringlight.jpg`). Keep it as-is; `object-contain`
   frames it fine. Use for items where a cutout isn't worth the effort.

Optimise: keep PNGs reasonably small; `next/image` handles responsive sizing. All assets must
be **local** (frontend-only, no remote image hosts).

### 4b. Adding catalogue items

For each new equipment image, either **attach it to an existing resource** (set its `image`)
or **add a new `Resource`** to the `RESOURCES` array in `src/data/seed.ts`. When adding new ones:
- Give a real `ownerId` (u1–u10), sensible `pricing`, `condition`, `location`, `accessories`,
  `borrowingConditions`, `usageHistory`, and **accurate `tags`**.
- Keep `status: "approved"` so it shows in Browse (or `pending_approval` to demo admin approval).
- **Then click "Reset demo data"** to re-hydrate localStorage (see §2 gotcha).

### 4c. (Optional) Make Browse more image-forward

If you want a richer catalogue feel, edit `src/app/browse/page.tsx` / `ResourceCard.tsx`:
- Taller image area, a subtle hover zoom (already `group-hover:scale-105`), maybe a masonry or
  larger hero row for featured gear.
- Keep the luggage-tag aesthetic: `tag-card`, category chip top-left, condition pill, `.tnum`
  price, refundable-deposit sub-line. Don't break the altitude — quiet, archival, tabular.

### 4d. Definition of done

- `npm run build` still passes.
- Every catalogue card shows a real image (or an intentional swatch), correct price/deposit/owner.
- New items are tagged so the Need Bar can still bundle them.
- The reel demo path (§ below) still works after "Reset demo data".

---

## 5. Don't break these

- **Frontend-only.** No API/server/DB. Direct browser LLM call is the only network allowance
  (`lib/ai.ts`, opt-in via the gear → key, 4s timeout, silent fallback).
- **The demo path** (home → reel need → camera → request → pay → switch to Owner → accept →
  hand over → fast-forward → return-with-damage → inspect → settle → rate → admin → impact).
  The reel bundle deliberately has the **ring light unavailable → LED softbox offered** beat;
  keep the lighting slot's fit-ranking intact if you touch seed/intent logic.
- **Deterministic seed** (`BASE_TIME` anchor) — don't introduce `Date.now()`/`Math.random()`
  into seed or render paths.
- Keep tabular figures (`.tnum`), custom easings, `data-cursor`, and reduced-motion support on
  anything new.

---

## 6. Quick verification (Playwright is installed as a devDep)

The dev-only scripts `_shot.mjs` (screenshot) and `_rehearse.mjs` (drives the full lifecycle)
are gitignored. Re-run the rehearsal after big changes:
`node _rehearse.mjs <scratchpad-dir>` — it should print `REHEARSAL COMPLETE` with no errors.
