# Round 2 — SDD progress ledger

Branch: round-2-auth-lend-borrow
Plan: docs/superpowers/plans/2026-08-27-round2-auth-lend-borrow.md
Base commit (branch start): 3c9ece5

- Task 1: Auth foundation (store+types+seed emails) — complete (commits ec2e6dc..92f280e, review clean after 1 fix). Store API: authUserId, mode, isAuthed(), login(email)->{ok,error}, signup({name,email,department,year})->{ok,error}, logout(), switchAccount(id), setMode(m). currentUserId=authUserId??"". Starts logged-out. role/setRole/PERSONA still present (remove in Task 3/5). Signup dup-email error string: "An account with that email already exists". STORAGE_KEY now v9.
- Task 2: Login/Signup page + auth wall + account menu — complete (commit 0717d71, review clean; only Minors). Built: /login (Suspense-wrapped), src/lib/useRequireAuth.ts hook, src/components/AccountMenu.tsx (exported, NOT yet in Header), gated resource/[id]+request/[id]+community-requests. Minor(final-triage): dead fallback strings in login page; redundant guard in request page.
- Task 3: Header Lend/Borrow toggle + bigger wordmark — complete (commit 65ffc55, review clean). Header now: guest→Log in/Sign up + Browse/Impact nav; authed→Lend/Borrow pill (mode/setMode)+AccountMenu+mode-aware nav. role switcher removed from Header (store still exports role/setRole; Task 5 removes last usage in exchanges/[id]). Housekeeping commits after: Hero WIP (owner) + plan/ledger. Current HEAD 4415712.
- Task 4: Lend/Borrow experience + List-an-item flow — complete (commits b0c0427..4e94e41, review clean after 1 fix). Built /lend (my listings + incoming), /lend/new (list form → addResource, status pending_approval, id "l"+Date.now().toString(36)), mode-aware Hero (lend→"List an item"; borrow unchanged, image transforms restored). Minor(final-triage): /lend incoming sort assumes non-empty timeline.
- Task 5: 4-step borrower/lender lifecycle — pending
- Task 6: Impeccable polish + build + rehearsal — pending
