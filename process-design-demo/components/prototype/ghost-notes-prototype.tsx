"use client";

// PROTOTYPE (throwaway, lives on branch prototype/ghost-notes, never merge to main).
// Question: how should a "ghost note" (an empty note printed with a Detail Question) look,
// and how does the visitor wake it up, without it feeling like a form?
// Three variants on the real /process/4 route, switched with ?variant=A|B|C.
// State is in memory only and is shared across variants, so you can flip and compare.
import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { ideaNotes } from "@/components/ideas-step";

const QUESTIONS = ["What is this?", "How does it solve the problem?"];
const ANSWER_COLOURS = ["bg-note-2 rotate-1", "bg-note-3 -rotate-1"];
const SAMPLE = [
  { id: "s1", text: "A lamp you control with your voice" },
  { id: "s2", text: "A plant that tweets when it is thirsty" },
  { id: "s3", text: "A shared snack drawer with an honesty jar" },
];

type Idea = { id: string; text: string };
type Answer = { text: string; x: number; y: number };
type Pos = { x: number; y: number };
const BLANK: Answer = { text: "", x: 0, y: 0 };
type Api = {
  ideas: Idea[];
  answers: Record<string, Answer>; // key: `${ideaId}:${questionIndex}`
  put: (key: string, patch: Partial<Answer>) => void;
  remove: (key: string) => void;
  // Window-level drag so it survives the element being swapped (ghost -> solid) mid-drag.
  drag: (e: React.PointerEvent, key: string, from: Pos, onClick?: () => void) => void;
};

// ---------- shared bits ----------

function Ghost(props: {
  q: number;
  hint?: string;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
  onPointerDown?: (e: React.PointerEvent) => void;
}) {
  return (
    <button
      type="button"
      data-testid="ghost-note"
      onClick={props.onClick}
      onPointerDown={props.onPointerDown}
      style={props.style}
      className={`flex flex-col items-start gap-1 rounded-sm border-2 border-dashed border-outline/60 bg-white/40 p-2 text-left text-muted-foreground transition hover:border-outline hover:bg-white/70 ${props.className ?? ""}`}
    >
      <span className="w-full truncate text-xs font-bold">{QUESTIONS[props.q]}</span>
      {props.hint && <span className="text-xs">{props.hint}</span>}
    </button>
  );
}

function SolidNote({ api, k, q, a, draggable, className = "" }: {
  api: Api; k: string; q: number; a: Answer; draggable?: boolean; className?: string;
}) {
  return (
    <div
      data-testid="answer-note"
      style={draggable ? { left: a.x, top: a.y, zIndex: 40 } : undefined}
      onPointerDown={draggable ? (e) => !(e.target as Element).closest("textarea,button") && api.drag(e, k, a) : undefined}
      className={`flex flex-col gap-1 rounded-sm border-2 border-outline p-2 shadow-hard ${draggable ? "absolute w-44 cursor-grab touch-none" : "relative"} ${ANSWER_COLOURS[q]} ${className}`}
    >
      <button type="button" aria-label="Delete answer" onClick={() => api.remove(k)} className="absolute top-1 right-1">
        <X className="size-4" />
      </button>
      <span className="pr-5 text-xs font-bold text-muted-foreground">{QUESTIONS[q]}</span>
      <textarea
        aria-label={QUESTIONS[q]}
        autoFocus={a.text === ""}
        value={a.text}
        onChange={(e) => api.put(k, { text: e.target.value })}
        onBlur={() => a.text.trim() === "" && api.remove(k)}
        className="field-sizing-content min-h-12 w-full resize-none bg-transparent text-sm font-semibold outline-none"
      />
    </div>
  );
}

// ---------- A: Spotlight. One idea at a time, big, ghosts stacked beside it. ----------

function Spotlight({ api }: { api: Api }) {
  const [i, setI] = useState(0);
  const idea = api.ideas[Math.min(i, api.ideas.length - 1)];
  const answered = (id: string) => QUESTIONS.filter((_, q) => api.answers[`${id}:${q}`]?.text.trim()).length;
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {api.ideas.map((n, j) => (
          <button
            key={n.id}
            type="button"
            onClick={() => setI(j)}
            className={`rounded-full border-2 border-outline px-3 py-1 text-sm font-semibold ${j === i ? "bg-note-1 shadow-hard-sm" : "bg-white/60"}`}
          >
            {n.text.slice(0, 24)} · {answered(n.id)}/{QUESTIONS.length}
          </button>
        ))}
      </div>
      <div className="flex min-h-[24rem] items-center gap-10 rounded-2xl border-2 border-dashed border-outline bg-white/50 p-8">
        <div className="w-72 shrink-0 -rotate-2 rounded-sm border-2 border-outline bg-note-1 p-5 text-xl font-bold whitespace-pre-line shadow-hard">
          {idea.text}
        </div>
        <div className="flex flex-1 flex-col gap-4">
          {QUESTIONS.map((_, q) => {
            const k = `${idea.id}:${q}`;
            const a = api.answers[k];
            return a ? (
              <SolidNote key={k} api={api} k={k} q={q} a={a} className="w-full max-w-sm" />
            ) : (
              <Ghost key={k} q={q} hint="Click to write" className="w-full max-w-sm py-4" onClick={() => api.put(k, {})} />
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ---------- B: Tethered. All ideas on a canvas, ghosts hang from each idea by a string. ----------

const col = (i: number) => 24 + i * 224;
const ROW = (q: number) => 190 + q * 130;

function Tethered({ api }: { api: Api }) {
  return (
    <div className="w-full overflow-x-auto rounded-2xl border-2 border-dashed border-outline bg-white/50">
      <div className="relative h-[34rem]" style={{ width: Math.max(api.ideas.length * 224 + 48, 720) }}>
        <svg className="pointer-events-none absolute inset-0 size-full">
          {api.ideas.flatMap((idea, i) =>
            QUESTIONS.map((_, q) => {
              const k = `${idea.id}:${q}`;
              const a = api.answers[k];
              return (
                <line
                  key={k}
                  x1={col(i) + 88} y1={24 + 112}
                  x2={(a ? a.x : col(i)) + 88} y2={a ? a.y : ROW(q)}
                  className="stroke-outline" strokeWidth={2}
                  strokeDasharray={a ? undefined : "6 6"} opacity={a ? 1 : 0.4}
                />
              );
            }),
          )}
        </svg>
        {api.ideas.map((idea, i) => (
          <div key={idea.id}>
            <div
              style={{ left: col(i), top: 24 }}
              className="absolute h-28 w-44 -rotate-1 overflow-hidden rounded-sm border-2 border-outline bg-note-1 p-2 text-sm font-bold shadow-hard"
            >
              {idea.text}
            </div>
            {QUESTIONS.map((_, q) => {
              const k = `${idea.id}:${q}`;
              const a = api.answers[k];
              return a ? (
                <SolidNote key={k} api={api} k={k} q={q} a={a} draggable />
              ) : (
                <Ghost
                  key={k} q={q} hint="Click to write"
                  style={{ left: col(i), top: ROW(q) }}
                  className="absolute h-28 w-44"
                  onClick={() => api.put(k, { x: col(i), y: ROW(q) })}
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- C: Peel off. Ghosts are tucked behind each idea; drag one out to wake it. ----------

function PeelOff({ api }: { api: Api }) {
  return (
    <div className="w-full overflow-x-auto rounded-2xl border-2 border-dashed border-outline bg-white/50">
      <div className="relative h-[34rem]" style={{ width: Math.max(api.ideas.length * 224 + 48, 720) }}>
        {api.ideas.map((idea, i) => (
          <div key={idea.id}>
            <div
              style={{ left: col(i), top: 24, zIndex: 30 }}
              className="absolute h-28 w-44 -rotate-1 overflow-hidden rounded-sm border-2 border-outline bg-note-1 p-2 text-sm font-bold shadow-hard"
            >
              {idea.text}
            </div>
            {QUESTIONS.map((_, q) => {
              const k = `${idea.id}:${q}`;
              const a = api.answers[k];
              const home = { x: col(i), y: 24 + 28 * (q + 1) };
              return a ? (
                <SolidNote key={k} api={api} k={k} q={q} a={a} draggable />
              ) : (
                <Ghost
                  key={k} q={q}
                  style={{ left: home.x, top: home.y, zIndex: 20 - q * 5 }}
                  className="absolute h-28 w-44 cursor-grab touch-none justify-end shadow-hard-sm"
                  // Drag out to peel; a plain click drops it just below the idea.
                  onPointerDown={(e) => api.drag(e, k, home, () => api.put(k, { x: col(i), y: ROW(q) }))}
                />
              );
            })}
          </div>
        ))}
        <p className="pointer-events-none absolute right-4 bottom-3 text-xs font-semibold text-muted-foreground">
          Drag a peeking note out from behind an idea
        </p>
      </div>
    </div>
  );
}

// ---------- host + switcher ----------

const VARIANTS = [
  { key: "A", name: "Spotlight", View: Spotlight },
  { key: "B", name: "Tethered", View: Tethered },
  { key: "C", name: "Peel off", View: PeelOff },
];

function Switcher({ current }: { current: number }) {
  const router = useRouter();
  const go = useCallback(
    (d: number) => router.replace(`?variant=${VARIANTS[(current + d + VARIANTS.length) % VARIANTS.length].key}`, { scroll: false }),
    [current, router],
  );
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as Element).closest?.("input,textarea,[contenteditable]")) return;
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);
  if (process.env.NODE_ENV === "production") return null;
  return (
    <div className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full bg-black px-4 py-2 text-sm font-semibold text-white shadow-lg">
      <button type="button" aria-label="Previous variant" onClick={() => go(-1)}><ChevronLeft className="size-5" /></button>
      <span>{VARIANTS[current].key} ({VARIANTS[current].name})</span>
      <button type="button" aria-label="Next variant" onClick={() => go(1)}><ChevronRight className="size-5" /></button>
    </div>
  );
}

function Host() {
  const stored = ideaNotes.useStored().filter((n) => n.text.trim());
  const ideas: Idea[] = stored.length ? stored : SAMPLE;
  const [answers, setAnswers] = useState<Api["answers"]>({});
  const wanted = useSearchParams().get("variant");
  const current = Math.max(0, VARIANTS.findIndex((v) => v.key === wanted));
  const { View } = VARIANTS[current];

  const api: Api = {
    ideas,
    answers,
    put: (key, patch) => setAnswers((p) => ({ ...p, [key]: { ...BLANK, ...p[key], ...patch } })),
    remove: (key) => setAnswers(({ [key]: _gone, ...rest }) => rest),
    drag: (e, key, from, onClick) => {
      const sx = e.clientX, sy = e.clientY;
      let moved = false;
      const move = (m: PointerEvent) => {
        const dx = m.clientX - sx, dy = m.clientY - sy;
        if (!moved && Math.hypot(dx, dy) < 6) return;
        moved = true;
        api.put(key, { x: from.x + dx, y: from.y + dy });
      };
      const up = () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        if (!moved) onClick?.();
      };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
    },
  };

  return (
    <div className="flex w-full flex-col items-start gap-4 pb-16">
      <h2 className="font-heading text-2xl font-bold">Detail the Ideas</h2>
      <p className="text-sm font-semibold text-muted-foreground">
        PROTOTYPE · flip variants with the bar below or ← → {stored.length ? "" : "· step 3 has no notes, showing sample ideas"}
      </p>
      <View api={api} />
      <details className="text-xs">
        <summary className="cursor-pointer font-semibold">state</summary>
        <pre>{JSON.stringify(answers, null, 1)}</pre>
      </details>
      <Switcher current={current} />
    </div>
  );
}

export function GhostNotesPrototype() {
  return (
    <Suspense>
      <Host />
    </Suspense>
  );
}
