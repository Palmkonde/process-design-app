"use client";

// PROTOTYPE (throwaway, no tests): what should the Process Step Bar look like?
// Three structurally different variants, switchable with ?variant=A|B|C or the arrow keys.
// The bar is controlled: `current` and `reached` come from here. Step labels are placeholders.
// Rule (Q2/Q6): a step is clickable if the visitor has reached it, or it is the very next one.

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, ChevronLeft, ChevronRight, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const STEPS = ["Plan", "Estimate", "Commit", "Build", "Review", "Retro"];
const NOTE = ["bg-note-1", "bg-note-2", "bg-note-3"];

type BarProps = { steps: string[]; current: number; reached: number; onSelect: (i: number) => void };
type StepState = "done" | "current" | "open" | "locked";

// done = passed, current = showing now, open = clickable but not done, locked = not yet allowed.
function stateOf(i: number, current: number, reached: number): StepState {
  if (i === current) return "current";
  if (i < reached) return "done";
  return i <= reached + 1 ? "open" : "locked";
}

/* ---------- A: sticky-note row joined by a line ---------- */
function VariantA({ steps, current, reached, onSelect }: BarProps) {
  return (
    <ol className="relative flex items-center gap-4 overflow-x-auto px-3 py-6">
      <div className="absolute inset-x-8 top-1/2 -z-10 h-1 -translate-y-1/2 rounded bg-outline/30" />
      {steps.map((label, i) => {
        const s = stateOf(i, current, reached);
        return (
          <li key={label} className="flex-1 shrink-0">
            <button
              type="button"
              disabled={s === "locked"}
              aria-current={s === "current" ? "step" : undefined}
              onClick={() => onSelect(i)}
              className={cn(
                "mx-auto flex min-w-24 flex-col items-center gap-1 rounded-xl border-2 border-outline px-3 py-2 font-heading transition-transform",
                i % 2 ? "rotate-2" : "-rotate-2",
                s === "current" && "scale-110 -rotate-3 bg-primary shadow-hard",
                s === "done" && cn(NOTE[i % 3], "shadow-hard-sm"),
                s === "open" && "bg-card shadow-hard-sm hover:-translate-y-1",
                s === "locked" && "border-dashed bg-muted text-muted-foreground opacity-60",
              )}
            >
              <span className="flex items-center gap-1 text-lg font-bold">
                {s === "done" ? <Check className="size-4" /> : s === "locked" ? <Lock className="size-4" /> : null}
                {i + 1}
              </span>
              <span className="text-xs font-medium">{label}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

/* ---------- B: dotted path with a moving marker ---------- */
function VariantB({ steps, current, reached, onSelect }: BarProps) {
  const last = steps.length - 1;
  return (
    <div className="px-6 py-8">
      <ol className="relative grid" style={{ gridTemplateColumns: `repeat(${steps.length}, 1fr)` }}>
        {/* dotted track, and a solid fill up to the furthest reached step */}
        <div className="absolute top-5 right-[8.33%] left-[8.33%] border-t-4 border-dotted border-outline/40" />
        <div
          className="absolute top-5 left-[8.33%] h-1 rounded bg-outline transition-all duration-500"
          style={{ width: `${(Math.min(reached, last) / last) * 83.33}%` }}
        />
        {/* the marker slides to the current step */}
        <div
          className="pointer-events-none absolute top-0 z-10 size-10 rounded-full border-4 border-outline bg-primary shadow-hard-sm transition-all duration-500"
          style={{ left: `calc(${(current / steps.length) * 100}% + ${100 / steps.length / 2}% - 1.25rem)` }}
        />
        {steps.map((label, i) => {
          const s = stateOf(i, current, reached);
          return (
            <li key={label} className="relative z-20 flex flex-col items-center gap-2">
              <button
                type="button"
                disabled={s === "locked"}
                aria-current={s === "current" ? "step" : undefined}
                onClick={() => onSelect(i)}
                className={cn(
                  "grid size-10 place-items-center rounded-full border-2 border-outline font-heading font-bold",
                  s === "done" && "bg-note-3",
                  s === "current" && "bg-transparent",
                  s === "open" && "bg-card hover:bg-note-1",
                  s === "locked" && "bg-muted text-muted-foreground opacity-50",
                )}
              >
                {s === "done" ? <Check className="size-5" /> : i + 1}
              </button>
              <span className={cn("text-xs", s === "current" ? "font-bold" : "text-muted-foreground")}>{label}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/* ---------- C: one compact pill; only the current step shows its label ---------- */
function VariantC({ steps, current, reached, onSelect }: BarProps) {
  return (
    <ol className="mx-auto flex w-fit max-w-full items-center gap-1 rounded-full border-2 border-outline bg-card p-1 shadow-hard">
      {steps.map((label, i) => {
        const s = stateOf(i, current, reached);
        return (
          <li key={label}>
            <button
              type="button"
              disabled={s === "locked"}
              aria-current={s === "current" ? "step" : undefined}
              aria-label={`Step ${i + 1}: ${label}`}
              onClick={() => onSelect(i)}
              className={cn(
                "flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-bold transition-all",
                s === "current" && "bg-primary px-4",
                s === "done" && "bg-note-3",
                s === "open" && "hover:bg-note-1",
                s === "locked" && "text-muted-foreground opacity-40",
              )}
            >
              {s === "done" ? <Check className="size-4" /> : i + 1}
              {s === "current" && <span className="font-heading">{label}</span>}
            </button>
          </li>
        );
      })}
    </ol>
  );
}

const VARIANTS = {
  A: { name: "Sticky-note row", Bar: VariantA },
  B: { name: "Dotted path", Bar: VariantB },
  C: { name: "Compact pill", Bar: VariantC },
} as const;
type Key = keyof typeof VARIANTS;
const KEYS = Object.keys(VARIANTS) as Key[];

export function Prototype() {
  const router = useRouter();
  const param = useSearchParams().get("variant");
  const variant: Key = KEYS.includes(param as Key) ? (param as Key) : "A";
  const [current, setCurrent] = useState(0);
  const [reached, setReached] = useState(0);

  const select = (i: number) => {
    setCurrent(i);
    setReached((r) => Math.max(r, i));
  };
  const cycle = (d: number) =>
    router.replace(`?variant=${KEYS[(KEYS.indexOf(variant) + d + KEYS.length) % KEYS.length]}`);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, [contenteditable]")) return;
      if (e.key === "ArrowLeft") cycle(-1);
      if (e.key === "ArrowRight") cycle(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const { Bar, name } = VARIANTS[variant];
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-6 pb-24">
      <header>
        <p className="text-xs font-bold tracking-widest text-muted-foreground uppercase">
          Prototype · throwaway
        </p>
        <h1 className="font-heading text-3xl font-bold">Process Step Bar</h1>
        <p className="text-sm text-muted-foreground">
          Which look do you want? Click the steps, or use Back / Next. Locked steps can&apos;t be clicked.
        </p>
      </header>

      <Bar steps={STEPS} current={current} reached={reached} onSelect={select} />

      <div className="flex items-center gap-3">
        <Button variant="outline" disabled={current === 0} onClick={() => select(current - 1)}>
          Back
        </Button>
        <Button disabled={current === STEPS.length - 1} onClick={() => select(current + 1)}>
          Next
        </Button>
        <code className="ml-auto text-xs text-muted-foreground">
          current={current} reached={reached} variant={variant}
        </code>
      </div>

      {process.env.NODE_ENV !== "production" && (
        <div className="fixed bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-foreground px-2 py-1.5 text-background shadow-lg">
          <Button size="icon-sm" variant="ghost" aria-label="Previous variant" onClick={() => cycle(-1)}>
            <ChevronLeft />
          </Button>
          <span className="min-w-40 text-center text-sm font-medium">
            {variant} ({name})
          </span>
          <Button size="icon-sm" variant="ghost" aria-label="Next variant" onClick={() => cycle(1)}>
            <ChevronRight />
          </Button>
        </div>
      )}
    </main>
  );
}
