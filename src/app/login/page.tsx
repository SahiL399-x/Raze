"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useStore } from "@/store/useStore";
import { Button, Stamp, Avatar } from "@/components/ui";
import { cx } from "@/lib/util";

type Tab = "login" | "signup";

const YEARS = ["FE", "SE", "TE", "BE"];

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginPageInner />
    </Suspense>
  );
}

function LoginPageInner() {
  const router = useRouter();
  const search = useSearchParams();
  const login = useStore((s) => s.login);
  const signup = useStore((s) => s.signup);
  const switchAccount = useStore((s) => s.switchAccount);
  const getUser = useStore((s) => s.getUser);

  const next = search.get("next") || "/";

  const [tab, setTab] = useState<Tab>("login");

  // login fields
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);

  // signup fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("");
  const [year, setYear] = useState(YEARS[0]);
  const [password, setPassword] = useState("");
  const [signupError, setSignupError] = useState<string | null>(null);

  function goNext() {
    router.push(next);
  }

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    const res = login(loginEmail);
    if (res.ok) {
      setLoginError(null);
      goNext();
    } else {
      setLoginError(res.error ?? "Could not log in.");
    }
  }

  function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    const res = signup({ name, email, department, year });
    if (res.ok) {
      setSignupError(null);
      goNext();
    } else {
      setSignupError(res.error ?? "Could not sign up.");
    }
  }

  function quickDemo(userId: string) {
    switchAccount(userId);
    goNext();
  }

  const aarav = getUser("u1");
  const diya = getUser("u2");

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-lg items-center px-5 py-16">
      <div className="w-full">
        <div className="text-center">
          <Stamp>Campus Circular</Stamp>
          <h1 className="mt-2 font-display text-4xl leading-none text-champagne">
            {tab === "login" ? "Welcome back" : "Join the circular"}
          </h1>
          <p className="mt-3 text-sm text-champagne/70 leading-relaxed">
            One account, both sides — borrow what you need, lend what sits idle.
          </p>
        </div>

        <div className="tag-card mt-8 p-6">
          <span className="tag-hole -left-1.5 top-8" />

          {/* tabs */}
          <div className="flex items-center rounded-full border border-[color:var(--color-line-strong)] bg-coffee-2 p-1">
            {(
              [
                ["login", "Log in"],
                ["signup", "Sign up"],
              ] as [Tab, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={cx(
                  "flex-1 rounded-full py-2 text-sm font-medium transition-all duration-300",
                  tab === key ? "bg-whiskey text-[#f6f0d8] shadow-sm" : "text-champagne/70 hover:text-champagne",
                )}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === "login" ? (
            <form className="mt-6 space-y-4" onSubmit={handleLogin}>
              <Field label="College email">
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="aarav.menon@tsec.edu.in"
                  className={inputClass}
                />
              </Field>
              <Field label="Password (demo — any password)">
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className={inputClass}
                />
              </Field>
              {loginError && <ErrorNote>{loginError}</ErrorNote>}
              <Button type="submit" size="lg" className="w-full">
                Log in
              </Button>
            </form>
          ) : (
            <form className="mt-6 space-y-4" onSubmit={handleSignup}>
              <Field label="Full name">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Priya Rao"
                  className={inputClass}
                />
              </Field>
              <Field label="College email">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="priya.rao@tsec.edu.in"
                  className={inputClass}
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Department">
                  <input
                    type="text"
                    required
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="Computer Engineering"
                    className={inputClass}
                  />
                </Field>
                <Field label="Year">
                  <select
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className={inputClass}
                  >
                    {YEARS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              <Field label="Password (demo — any password)">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={inputClass}
                />
              </Field>
              {signupError && <ErrorNote>{signupError}</ErrorNote>}
              <Button type="submit" size="lg" className="w-full">
                Create account
              </Button>
            </form>
          )}
        </div>

        {/* quick demo accounts */}
        <div className="tag-card mt-4 p-5">
          <Stamp>Quick demo accounts</Stamp>
          <p className="mt-2 text-xs text-champagne/60 leading-relaxed">
            For judges — skip the form and drop straight into a seeded account.
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {aarav && (
              <button
                type="button"
                onClick={() => quickDemo(aarav.id)}
                className="flex items-center gap-3 rounded-xl border border-[color:var(--color-line)] bg-white p-3 text-left transition-colors hover:border-whiskey"
              >
                <Avatar initials={aarav.avatar} size={36} />
                <span>
                  <span className="block text-sm font-medium text-champagne">{aarav.name}</span>
                  <span className="block text-xs text-champagne/60">borrower</span>
                </span>
              </button>
            )}
            {diya && (
              <button
                type="button"
                onClick={() => quickDemo(diya.id)}
                className="flex items-center gap-3 rounded-xl border border-[color:var(--color-line)] bg-white p-3 text-left transition-colors hover:border-whiskey"
              >
                <Avatar initials={diya.avatar} size={36} />
                <span>
                  <span className="block text-sm font-medium text-champagne">{diya.name}</span>
                  <span className="block text-xs text-champagne/60">lender</span>
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const inputClass =
  "mt-1.5 w-full rounded-xl border border-[color:var(--color-line-strong)] bg-white px-3.5 py-2.5 text-sm text-champagne placeholder:text-champagne/40 focus:border-whiskey focus:outline-none";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-champagne/70">{label}</span>
      {children}
    </label>
  );
}

function ErrorNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-xl border border-whiskey/40 bg-whiskey/10 px-3.5 py-2.5 text-sm font-medium text-whiskey">
      {children}
    </p>
  );
}
