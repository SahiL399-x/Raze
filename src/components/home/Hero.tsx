"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useStore } from "@/store/useStore";
import { recommend, type Recommendation } from "@/lib/intent";
import { aiParseNeed, hasApiKey } from "@/lib/ai";
import NeedResults from "@/components/home/NeedResults";
import { Button } from "@/components/ui";

const EXAMPLES = [
  "I need to make a reel for my club event tomorrow",
  "Presentation for the dept seminar next week",
  "Scientific calculator and drafter for my exam",
  "Speakers and lights for the fest this weekend",
];

export default function Hero() {
  const resources = useStore((s) => s.resources);
  const getUser = useStore((s) => s.getUser);
  const now = useStore((s) => s.now());
  const mode = useStore((s) => s.mode);
  const isAuthed = useStore((s) => s.isAuthed());
  const isLendMode = isAuthed && mode === "lend";
  const [text, setText] = useState("");
  const [rec, setRec] = useState<Recommendation | null>(null);
  const [aiNote, setAiNote] = useState<string | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  function run(query: string) {
    const q = query.trim();
    if (!q) return;
    // Layer A — always runs first and renders immediately.
    const r = recommend(q, resources, getUser, now);
    setRec(r);
    setAiNote(null);
    requestAnimationFrame(() =>
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 80),
    );

    // Layer B — fires in parallel, enriches only if it returns in time.
    if (hasApiKey()) {
      aiParseNeed(q).then((ai) => {
        if (!ai) return;
        if (ai.reasoning) setAiNote(ai.reasoning);
        // if the offline parser missed an intent, retry with the model's items
        if (!r.parsed.intent && ai.items.length) {
          const enriched = recommend(q + " " + ai.items.join(" "), resources, getUser, now);
          if (enriched.parsed.intent) setRec(enriched);
        }
      });
    }
  }

  return (
    <>
      <section className="relative overflow-hidden">
        {/* ambient warmth */}
        <div
          className="pointer-events-none absolute -right-40 -top-40 h-[38rem] w-[38rem] rounded-full opacity-40 blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(176,42,41,0.18), transparent 65%)" }}
        />
        <div className="mx-auto grid max-w-[1440px] items-center gap-8 pl-5 pr-0 pb-10 pt-10 lg:grid-cols-[1.05fr_0.95fr] lg:pl-8 lg:pr-0 lg:pt-14">
          {/* left — copy + need bar (borrow) / lend pitch (lend) */}
          <div className="relative z-10 pr-5 lg:pr-4">
            {isLendMode ? (
              <>
                <p className="reveal stamp" style={{ animationDelay: "80ms" }}>
                  WebFusion 2.0 · A campus lending circle
                </p>

                <h1 className="mt-5 font-display text-champagne">
                  <span className="reveal block text-[clamp(3.2rem,9vw,7.5rem)]" style={{ animationDelay: "160ms" }}>
                    Lend what
                  </span>
                  <span
                    className="reveal block text-[clamp(3.2rem,9vw,7.5rem)] italic text-whiskey"
                    style={{ animationDelay: "300ms" }}
                  >
                    sits idle.
                  </span>
                </h1>

                <p
                  className="reveal mt-6 max-w-md text-lg leading-relaxed text-champagne/75"
                  style={{ animationDelay: "440ms" }}
                >
                  Gear that isn't moving isn't earning trust — or cash. List it in a minute,
                  keep it in circulation, and let the desk track custody and payouts for you.
                </p>

                <div className="reveal mt-8 flex flex-wrap items-center gap-4" style={{ animationDelay: "560ms" }}>
                  <Button href="/lend/new" size="lg">
                    List an item
                  </Button>
                  <Button href="/lend" variant="ghost" size="lg">
                    My listings →
                  </Button>
                </div>
              </>
            ) : (
              <>
                <p className="reveal stamp" style={{ animationDelay: "80ms" }}>
                  WebFusion 2.0 · A campus lending circle
                </p>

                <h1 className="mt-5 font-display text-champagne">
                  <span className="reveal block text-[clamp(3.2rem,9vw,7.5rem)]" style={{ animationDelay: "160ms" }}>
                    From Ownership
                  </span>
                  <span
                    className="reveal block text-[clamp(3.2rem,9vw,7.5rem)] italic text-whiskey"
                    style={{ animationDelay: "300ms" }}
                  >
                    to Access.
                  </span>
                </h1>

                <p
                  className="reveal mt-6 max-w-md text-lg leading-relaxed text-champagne/75"
                  style={{ animationDelay: "440ms" }}
                >
                  Why buy what someone nearby already has? Describe what you need — the desk
                  finds a bundle, tracks its custody, and settles it fairly.
                </p>

                {/* NEED BAR */}
                <div className="reveal mt-8" style={{ animationDelay: "560ms" }}>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      run(text);
                    }}
                    className="group flex items-center gap-2 rounded-2xl border border-[color:var(--color-line-strong)] bg-white p-2 shadow-sm transition-colors focus-within:border-whiskey"
                  >
                    <span className="pl-3 text-whiskey">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
                        <path d="M12 3v2M12 19v2M3 12h2M19 12h2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                        <path d="M8 8l1.5 4.5L14 14l-4.5 1.5L8 20l-1.5-4.5L2 14l4.5-1.5z" fill="currentColor" opacity="0.95" transform="translate(4 -1) scale(0.7)" />
                      </svg>
                    </span>
                    <input
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      placeholder="I need to make a reel for my club event tomorrow…"
                      aria-label="Describe what you need"
                      className="min-w-0 flex-1 bg-transparent px-1 py-2.5 text-champagne placeholder:text-champagne/45 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="shrink-0 rounded-xl bg-whiskey px-5 py-2.5 font-medium text-[#f6f0d8] shadow-sm transition-all duration-300 hover:brightness-110"
                    >
                      Find
                    </button>
                  </form>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {EXAMPLES.map((ex) => (
                      <button
                        key={ex}
                        onClick={() => {
                          setText(ex);
                          run(ex);
                        }}
                        className="rounded-full border border-[color:var(--color-line-strong)] bg-white/50 px-3 py-1.5 text-xs text-champagne/70 transition-colors hover:border-whiskey hover:text-whiskey"
                      >
                        {ex.length > 42 ? ex.slice(0, 40) + "…" : ex}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* right — seamlessly blended hero image */}
          <div className="relative flex h-[22rem] w-full items-center justify-end sm:h-[28rem] lg:h-[36rem]">
            <div className="relative h-full w-full overflow-hidden [mask-image:linear-gradient(to_left,black_65%,transparent_100%),linear-gradient(to_top,black_85%,transparent_100%)] [mask-composite:intersect]">
              {/* Transform wrapper — add your scale, translate-x, translate-y, etc. HERE */}
              <div className="relative h-full w-full origin-right transition-transform duration-200">
                <Image
                  src="/assets/hero-electronics-transparent.png"
                  alt="Shared campus electronics, modules, tools, and technical books"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-right mix-blend-multiply opacity-95"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {rec && <NeedResults ref={resultsRef} rec={rec} aiNote={aiNote} />}
    </>
  );
}
