"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useStore } from "@/store/useStore";
import { useRequireAuth } from "@/lib/useRequireAuth";
import { CATEGORY_SWATCH } from "@/data/seed";
import { Button, Stamp } from "@/components/ui";
import { cx } from "@/lib/util";
import type { Category, Condition, Resource } from "@/lib/types";

const CATEGORIES: Category[] = [
  "Photography",
  "Computing",
  "Audio & Music",
  "Sports",
  "Academics",
  "Tools",
  "Events",
];

const CONDITIONS: Condition[] = ["Excellent", "Good", "Fair"];

const IMAGE_OPTIONS = [
  { src: "/assets/camera.png", label: "Camera" },
  { src: "/assets/tripod.png", label: "Tripod" },
  { src: "/assets/microphone.png", label: "Microphone" },
  { src: "/assets/laptop.jpg", label: "Laptop" },
  { src: "/assets/ps5.webp", label: "Console" },
  { src: "/assets/books.webp", label: "Books" },
  { src: "/assets/calculator.jpg", label: "Calculator" },
  { src: "/assets/ringlight.jpg", label: "Ring light" },
];

export default function ListItemPage() {
  const router = useRouter();
  const requireAuth = useRequireAuth();
  const hydrated = useStore((s) => s.hydrated);
  const isAuthed = useStore((s) => s.isAuthed());
  const currentUserId = useStore((s) => s.currentUserId);
  const getUser = useStore((s) => s.getUser);
  const resources = useStore((s) => s.resources);
  const addResource = useStore((s) => s.addResource);

  useEffect(() => {
    if (hydrated && !isAuthed) requireAuth("/lend/new");
  }, [hydrated, isAuthed, requireAuth]);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Category>("Photography");
  const [condition, setCondition] = useState<Condition>("Good");
  const [rate, setRate] = useState("");
  const [deposit, setDeposit] = useState("");
  const [description, setDescription] = useState("");
  const [accessories, setAccessories] = useState("");
  const [conditions, setConditions] = useState("");
  const [image, setImage] = useState<string>(IMAGE_OPTIONS[0].src);
  const [submitting, setSubmitting] = useState(false);

  if (!hydrated || !isAuthed) return null;

  const rateNum = parseFloat(rate);
  const canSubmit = title.trim().length > 0 && rateNum > 0;

  function submit() {
    if (!canSubmit || submitting) return;
    const owner = getUser(currentUserId);
    if (!owner) return;
    setSubmitting(true);

    const depositNum = parseFloat(deposit) || 0;
    const accessoriesList = accessories
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const conditionsList = conditions
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const tags = Array.from(
      new Set(
        (title + " " + category)
          .toLowerCase()
          .split(/[^a-z0-9]+/)
          .filter(Boolean),
      ),
    );

    const resource: Resource = {
      id: "l" + Date.now().toString(36),
      ownerId: currentUserId,
      title: title.trim(),
      category,
      image,
      swatch: image ? undefined : CATEGORY_SWATCH[category],
      description: description.trim() || `${title.trim()} — listed by ${owner.name}.`,
      condition,
      accessories: accessoriesList,
      availability: { status: "Available", unavailableDates: [] },
      location: owner.location,
      pricing: {
        model: "daily",
        rate: rateNum,
        minimumCharge: rateNum,
        deposit: depositNum,
        lateFeePerHour: Math.round(rateNum / 6) || 1,
        replacementValue: rateNum * 40,
      },
      borrowingConditions: conditionsList,
      rating: 0,
      usageHistory: [],
      status: "pending_approval",
      tags,
    };

    addResource(resource);
    router.push("/lend");
  }

  return (
    <div className="mx-auto max-w-[1000px] px-5 py-10 lg:px-8">
      <Stamp>New listing</Stamp>
      <h1 className="mt-2 font-display text-5xl leading-none text-champagne md:text-6xl">List an item</h1>
      <p className="mt-3 max-w-xl text-champagne/75 leading-relaxed">
        A few details and it goes to the circulation desk for a quick approval, then it's live for the campus to borrow.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        {/* left — form fields */}
        <div className="space-y-6">
          <div className="tag-card p-5">
            <Stamp>What is it</Stamp>
            <div className="mt-4 space-y-4">
              <Field label="Title" hint={!title.trim() ? "Required" : undefined}>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Canon EOS 90D DSLR Camera"
                  className="w-full rounded-xl border border-[color:var(--color-line-strong)] bg-white px-4 py-2.5 text-sm text-champagne placeholder:text-champagne/40 focus:border-whiskey focus:outline-none"
                />
              </Field>

              <div className="grid grid-cols-2 gap-4">
                <Field label="Category">
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Category)}
                    className="w-full rounded-xl border border-[color:var(--color-line-strong)] bg-white px-4 py-2.5 text-sm text-champagne focus:border-whiskey focus:outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Condition">
                  <select
                    value={condition}
                    onChange={(e) => setCondition(e.target.value as Condition)}
                    className="w-full rounded-xl border border-[color:var(--color-line-strong)] bg-white px-4 py-2.5 text-sm text-champagne focus:border-whiskey focus:outline-none"
                  >
                    {CONDITIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>

              <Field label="Description">
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Condition, what's included, anything a borrower should know."
                  className="w-full resize-none rounded-xl border border-[color:var(--color-line-strong)] bg-white px-4 py-2.5 text-sm text-champagne placeholder:text-champagne/40 focus:border-whiskey focus:outline-none"
                />
              </Field>
            </div>
          </div>

          <div className="tag-card p-5">
            <Stamp>Pricing</Stamp>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <Field label="Daily rate (₹)" hint={!(rateNum > 0) ? "Required" : undefined}>
                <input
                  type="number"
                  min={0}
                  value={rate}
                  onChange={(e) => setRate(e.target.value)}
                  placeholder="e.g. 150"
                  className="tnum w-full rounded-xl border border-[color:var(--color-line-strong)] bg-white px-4 py-2.5 text-sm text-champagne placeholder:text-champagne/40 focus:border-whiskey focus:outline-none"
                />
              </Field>
              <Field label="Refundable deposit (₹)">
                <input
                  type="number"
                  min={0}
                  value={deposit}
                  onChange={(e) => setDeposit(e.target.value)}
                  placeholder="e.g. 1000"
                  className="tnum w-full rounded-xl border border-[color:var(--color-line-strong)] bg-white px-4 py-2.5 text-sm text-champagne placeholder:text-champagne/40 focus:border-whiskey focus:outline-none"
                />
              </Field>
            </div>
          </div>

          <div className="tag-card p-5">
            <Stamp>Details</Stamp>
            <div className="mt-4 space-y-4">
              <Field label="Accessories included" hintNeutral="comma-separated">
                <input
                  value={accessories}
                  onChange={(e) => setAccessories(e.target.value)}
                  placeholder="e.g. Charger, Carrying case, Extra battery"
                  className="w-full rounded-xl border border-[color:var(--color-line-strong)] bg-white px-4 py-2.5 text-sm text-champagne placeholder:text-champagne/40 focus:border-whiskey focus:outline-none"
                />
              </Field>
              <Field label="Borrowing conditions" hintNeutral="comma-separated">
                <input
                  value={conditions}
                  onChange={(e) => setConditions(e.target.value)}
                  placeholder="e.g. Return fully charged, No third-party lending"
                  className="w-full rounded-xl border border-[color:var(--color-line-strong)] bg-white px-4 py-2.5 text-sm text-champagne placeholder:text-champagne/40 focus:border-whiskey focus:outline-none"
                />
              </Field>
            </div>
          </div>
        </div>

        {/* right — image picker + submit */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="tag-card p-5">
            <Stamp>Photo</Stamp>
            <div className="mt-4 grid grid-cols-3 gap-2.5">
              {IMAGE_OPTIONS.map((opt) => (
                <button
                  key={opt.src}
                  type="button"
                  onClick={() => setImage(opt.src)}
                  className={cx(
                    "relative aspect-square overflow-hidden rounded-xl border bg-coffee-2 transition-all",
                    image === opt.src ? "border-whiskey ring-2 ring-whiskey/30" : "border-[color:var(--color-line-strong)] hover:border-whiskey/50",
                  )}
                  title={opt.label}
                >
                  <Image src={opt.src} alt={opt.label} fill sizes="96px" className="object-contain p-1.5" />
                </button>
              ))}
              <button
                type="button"
                onClick={() => setImage("")}
                className={cx(
                  "relative aspect-square overflow-hidden rounded-xl border transition-all",
                  image === "" ? "border-whiskey ring-2 ring-whiskey/30" : "border-[color:var(--color-line-strong)] hover:border-whiskey/50",
                )}
                title="No image (use swatch)"
              >
                <div
                  className="absolute inset-0 grid place-items-center"
                  style={{ background: `radial-gradient(120% 120% at 30% 20%, ${CATEGORY_SWATCH[category]}, var(--color-coffee-2))` }}
                >
                  <span className="text-[0.6rem] text-champagne/50">No image</span>
                </div>
              </button>
            </div>
          </div>

          <Button size="lg" className="mt-5 w-full" disabled={!canSubmit || submitting} onClick={submit}>
            {submitting ? "Listing…" : "Submit for approval"}
          </Button>
          <p className="mt-2 text-center text-xs text-champagne/50">
            Goes to the circulation desk for a quick approval before it's visible on Browse.
          </p>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  hint,
  hintNeutral,
  children,
}: {
  label: string;
  hint?: string;
  hintNeutral?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="flex items-center justify-between text-xs font-medium uppercase tracking-wide text-champagne/60">
        {label}
        {hint && <span className="text-whiskey">{hint}</span>}
        {!hint && hintNeutral && <span className="normal-case text-champagne/35">{hintNeutral}</span>}
      </span>
      <div className="mt-1.5">{children}</div>
    </label>
  );
}
