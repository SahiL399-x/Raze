"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useStore } from "@/store/useStore";
import { recommend, type Recommendation } from "@/lib/intent";
import { aiParseNeed, hasApiKey } from "@/lib/ai";
import NeedResults from "@/components/home/NeedResults";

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
          className="pointer-events-none absolute -right-40 -top-40 h-[38rem] w-[38rem] rounded-full opacity-50 blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(211,152,88,0.18), transparent 60%)" }}
        />
        <div className="mx-auto grid max-w-[1400px] items-center gap-8 px-5 pb-10 pt-12 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:pt-16">
          {/* left — copy + need bar */}
          <div className="relative z-10">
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
              className="reveal mt-6 max-w-md text-lg leading-relaxed text-champagne/65"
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
                className="group flex items-center gap-2 rounded-2xl border border-[color:var(--color-line-strong)] bg-coffee/80 p-2 backdrop-blur transition-colors focus-within:border-whiskey/60"
              >
                <span className="pl-3 text-whiskey">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
                    <path d="M12 3v2M12 19v2M3 12h2M19 12h2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                    <path d="M8 8l1.5 4.5L14 14l-4.5 1.5L8 20l-1.5-4.5L2 14l4.5-1.5z" fill="currentColor" opacity="0.9" transform="translate(4 -1) scale(0.7)" />
                  </svg>
                </span>
                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="I need to make a reel for my club event tomorrow…"
                  aria-label="Describe what you need"
                  className="min-w-0 flex-1 bg-transparent px-1 py-2.5 text-champagne placeholder:text-champagne/35 focus:outline-none"
                />
                <button
                  type="submit"
                  data-cursor
                  className="shrink-0 rounded-xl bg-whiskey px-5 py-2.5 font-medium text-balsamico transition-all duration-300 hover:brightness-110"
                >
                  Find
                </button>
              </form>

              <div className="mt-3 flex flex-wrap gap-2">
                {EXAMPLES.map((ex) => (
                  <button
                    key={ex}
                    data-cursor
                    onClick={() => {
                      setText(ex);
                      run(ex);
                    }}
                    className="rounded-full border border-[color:var(--color-line)] px-3 py-1.5 text-xs text-champagne/55 transition-colors hover:border-whiskey/50 hover:text-whiskey"
                  >
                    {ex.length > 42 ? ex.slice(0, 40) + "…" : ex}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* right — floating custody composition */}
          <div className="relative h-[26rem] lg:h-[34rem]" aria-hidden>
            {/* rotating custody tag */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
              <div className="h-[22rem] w-[22rem] rounded-full border border-dashed border-whiskey/20 lg:h-[28rem] lg:w-[28rem]" />
            </div>
            <svg
              className="absolute left-1/2 top-1/2 h-[26rem] w-[26rem] -translate-x-1/2 -translate-y-1/2 spin-slow lg:h-[32rem] lg:w-[32rem]"
              viewBox="0 0 300 300"
            >
              <defs>
                <path id="circle" d="M150,150 m-118,0 a118,118 0 1,1 236,0 a118,118 0 1,1 -236,0" />
              </defs>
              <text className="fill-champagne/30 font-mono uppercase" style={{ fontSize: 9, letterSpacing: 6 }}>
                <textPath href="#circle">
                  · discover · borrow · hand over · return · inspect · settle · rate ·
                </textPath>
              </text>
            </svg>

            <div className="reveal absolute bottom-6 left-2 z-10 w-[42%] max-w-[190px] lg:bottom-10" style={{ animationDelay: "820ms" }}>
              <Image src="/assets/tripod.png" alt="" width={220} height={420} className="h-auto w-full drop-shadow-2xl" priority />
            </div>
            <div className="reveal absolute right-0 top-6 z-20 w-[74%] max-w-[420px] float-y" style={{ animationDelay: "700ms" }}>
              <Image src="/assets/camera.png" alt="" width={592} height={494} className="h-auto w-full drop-shadow-2xl" priority />
            </div>

            {/* floating custody tag chip */}
            <div className="reveal absolute right-6 top-2 z-30 rotate-[6deg]" style={{ animationDelay: "980ms" }}>
              <div className="tag-card px-3 py-2">
                <span className="tag-hole -left-1 top-1/2 -translate-y-1/2" />
                <p className="stamp !text-[0.55rem]">In circulation</p>
                <p className="tnum text-sm text-champagne">28 items · 6 blocks</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {rec && <NeedResults ref={resultsRef} rec={rec} aiNote={aiNote} />}
    </>
  );
}
