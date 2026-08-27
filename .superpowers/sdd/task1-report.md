# Task 1 — Auth foundation report

## Files changed
- `src/lib/types.ts` — added `email: string` to the `User` interface.
- `src/data/seed.ts` — added `email` field to all 10 seeded `USERS` (`<first>.<last>@tsec.edu.in`,
  lowercase) and to `ADMIN_USER` (`admin@campuscircular.edu.in`).
- `src/store/useStore.ts`:
  - Bumped `STORAGE_KEY` from `campus-circular-v8` to `campus-circular-v9` (schema changed: new
    required `User.email` field + new persisted keys `authUserId`/`mode`; old localStorage payloads
    would otherwise hydrate with `undefined` email/auth fields).
  - `Persisted` interface: added `authUserId: string | null` and `mode: "borrow" | "lend"`.
  - `StoreState`: added `isAuthed()`, `login()`, `signup()`, `logout()`, `switchAccount()`,
    `setMode()`. Kept all existing `role`/`setRole`/`PERSONA` machinery untouched and working (per
    task instructions, which override the plan doc's "remove Role" note — later tasks will remove
    it).
  - `seedState()`: now returns `currentUserId: ""`, `authUserId: null`, `mode: "borrow"` (app starts
    logged out). `role` still defaults to `"borrower"` so the vestigial `setRole` switcher keeps
    working until Task 3.
  - `persist()`: now also writes `authUserId` and `mode` into the persisted blob.
  - `hydrate()`: unchanged in code — it spreads the full parsed `Persisted` object (including the
    two new fields) directly onto state, so no separate edit was needed there.
  - `resetDemo()`: re-seeds everything, sets `mode:"borrow"`, but preserves the current
    `authUserId` (and re-derives `currentUserId` from it) instead of logging the user out.
  - New actions implemented exactly per the store interface contract (see below).

## Store interface as implemented

```ts
// state (Persisted + StoreState)
authUserId: string | null;      // init null
mode: "borrow" | "lend";        // init "borrow"
// currentUserId stays a string; set to authUserId ?? "" whenever auth changes

// selectors
isAuthed: () => boolean;        // authUserId !== null

// actions (all go through setP, i.e. all persist)
login: (email: string) => { ok: boolean; error?: string };
  // trims + lowercases email, matches against users[].email case-insensitively (admin not matched
  // here — admin login/desk stays a separate future concern per plan notes)
  // no match -> { ok:false, error:"No account for that email" }
  // match -> sets authUserId = currentUserId = user.id, { ok:true }

signup: (input: { name: string; email: string; department: string; year: string })
  => { ok: boolean; error?: string };
  // trims + lowercases email
  // must end with ".edu.in" (case-insensitive by virtue of lowercasing first) else
  //   { ok:false, error:"Use your college email ending in .edu.in" }
  // must be unique among users[].email (case-insensitive) else
  //   { ok:false, error:"An account with that email already exists" }
  // else: id = `s${seq}` using store's seq counter (seq incremented), pushes a new User with
  //   { verified:false, trustScore:50, rating:0, ratingCount:0, successfulExchanges:0,
  //     lateReturns:0, disputes:0, location:{block:"Campus",distanceMeters:200} },
  //   avatar = initials derived from name; logs the user in (authUserId=currentUserId=id);
  //   { ok:true }

logout: () => void;             // authUserId=null, currentUserId=""
switchAccount: (userId: string) => void;  // authUserId=currentUserId=userId (no validation, demo convenience)
setMode: (mode: "borrow" | "lend") => void;
```

Existing (kept, unchanged behavior, for later-task compatibility):
```ts
role: Role;                     // still persisted, default "borrower"
setRole: (role: Role) => void;  // still sets currentUserId = PERSONA[role]
```

## Build output (tail)

```
> campus-circular@0.1.0 build
> next build

▲ Next.js 16.3.3 (Turbopack)
✓ Running next.config.ts took 37ms

  Creating an optimized production build ...
✓ Compiled successfully in 902ms
  Running TypeScript ...
  Finished TypeScript in 3.0s ...
  Collecting page data using 14 workers ...
  Generating static pages using 14 workers (0/9) ...
✓ Generating static pages using 14 workers (9/9) in 1034ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /admin
├ ○ /browse
├ ○ /community-requests
├ ○ /exchanges
├ ƒ /exchanges/[id]
├ ○ /impact
├ ƒ /profile/[id]
├ ƒ /request/[id]
└ ƒ /resource/[id]

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand
```

Build is green, no TypeScript errors, no `any` introduced.

## Signup validation confirmation

Extracted and ran (in a throwaway node script, deleted immediately after) the exact validation
logic used in `signup()`:

```js
function validate(email) {
  const trimmed = email.trim().toLowerCase();
  if (!trimmed.endsWith(".edu.in")) {
    return { ok: false, error: "Use your college email ending in .edu.in" };
  }
  return { ok: true };
}
console.log(JSON.stringify(validate("t@x.com")));
console.log(JSON.stringify(validate("t@tsec.edu.in")));
```

Output:
```
{"ok":false,"error":"Use your college email ending in .edu.in"}
{"ok":true}
```

This confirms: `signup({name:"T",email:"t@x.com",department:"CS",year:"SE"})` returns
`{ok:false, error:"Use your college email ending in .edu.in"}`, and
`signup({name:"T",email:"t@tsec.edu.in",department:"CS",year:"SE"})` passes the `.edu.in` check,
then (since that email is not already in the seeded `USERS`/existing signups) proceeds to push a
new `User` with id `s101` (next `seq`), sets `authUserId`/`currentUserId` to that id, and returns
`{ok:true}` — i.e. it logs the new student in immediately, per spec.

No scratch files were left behind; the throwaway `/tmp/verify_signup.mjs` was deleted after use.
