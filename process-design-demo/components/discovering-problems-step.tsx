"use client";

import { useRef, useState } from "react";
import { Check, Plus, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { PrototypeSwitcher } from "@/components/prototype-switcher";
import { createLocalStore } from "@/lib/local-store";
import { useProcessProgress } from "@/components/process/process-shell";
import { ReplayTourButton, WelcomeTour, type TourHighlight } from "@/components/process/welcome-tour";

const TOUR_KEY = "step-1";
const TOUR_HIGHLIGHTS: TourHighlight[] = [
  {
    target: '[data-tour="process-step-bar"]',
    title: "The Process Step Bar",
    content:
      "This shows every step. A step you've already reached is clickable; done ones get a check, locked ones you can't open yet.",
  },
  {
    target: '[data-tour="step-prompt"]',
    title: "What you're doing here",
    content: "Write down anything that's been bothering you lately — we'll sort it out together.",
  },
  {
    target: '[data-tour="quadrants"]',
    title: "Four buckets",
    content: "Drag a note into whichever quadrant fits best: Bottleneck, Annoyance, Discomfort or Complication.",
  },
];

// PROTOTYPE (#43): three ways to pick the one problem to carry into step 2, via ?variant=.
const VARIANTS = { A: "Check button on each note", B: "Pick list under the board", C: "Pick mode after adding" };
const CARRY_STOP: Record<string, TourHighlight> = {
  A: {
    target: '[data-tour="carry"]',
    title: "Carry one problem forward",
    content: "Talk it over, then click Carry this one on the note your team wants to work on. Only one can be carried.",
  },
  B: {
    target: '[data-tour="carry"]',
    title: "Carry one problem forward",
    content: "Once your notes are up, pick the one your team wants to work on from this list. It goes on to step 2.",
  },
  C: {
    target: '[data-tour="done-button"]',
    title: "Then pick one",
    content: "When everyone has added their notes, click Next: pick one, then click the note your team wants to carry into step 2.",
  },
};
const DONE_STOP: TourHighlight = {
  target: '[data-tour="done-button"]',
  title: "When you're done",
  content: "Done turns on once you've picked the one problem to carry into step 2.",
};

// A Sticky Note on step 1's board. x and y are canvas coordinates, ready for
// dragging; colour is a slot in NOTE_COLOURS, decoration only. A note's
// Quadrant is whichever zone it currently sits over — nothing is stored
// about that beyond the position itself.
export type ProblemNote = {
  id: string;
  text: string;
  x: number;
  y: number;
  colour: number;
  createdAt: string;
};

// Step 1's Answer: later steps can read the notes with `problemNotes.useStored()`.
// Kept apart from step 3's notes (ADR-0002).
export const problemNotes = createLocalStore<ProblemNote>("process-step-1:sticky-notes");

const NOTE_COLOURS = ["bg-note-1 -rotate-1", "bg-note-2 rotate-1", "bg-note-3 -rotate-1"];

const QUADRANTS = [
  { name: "Bottleneck", blurb: "Slows the whole process down." },
  { name: "Annoyance", blurb: "Happens again and again, and it bothers you." },
  { name: "Discomfort", blurb: "Makes you feel bad, in your mind or body." },
  { name: "Complication", blurb: "Extra steps, approvals, red tape." },
];

// A new note takes the first spot, scanned row by row, that is inside the canvas and
// clear of every note. When the canvas is full it takes the first spot where no note
// starts, so notes overlap but never sit exactly on top of each other.
const NOTE_W = 176;
const NOTE_H = 130; // a little over a one-line note, so it still fits inside the canvas
function spotFor(canvas: HTMLElement, notes: ProblemNote[]) {
  const spots: { x: number; y: number }[] = [];
  for (let y = 16; y <= canvas.clientHeight - NOTE_H; y += 24)
    for (let x = 16; x <= canvas.clientWidth - NOTE_W; x += 24) spots.push({ x, y });
  const apart = (s: { x: number; y: number }, w: number, h: number) =>
    notes.every((n) => Math.abs(n.x - s.x) >= w || Math.abs(n.y - s.y) >= h);
  return spots.find((s) => apart(s, NOTE_W, NOTE_H)) ?? spots.find((s) => apart(s, 12, 12)) ?? { x: 16, y: 16 };
}

const day = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export function DiscoveringProblemsStep() {
  const { finishStep } = useProcessProgress();
  const notes = problemNotes.useStored();
  // Pointer and note position at the start of a drag, like step 3.
  const canvas = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: string; px: number; py: number; x: number; y: number } | null>(null);
  // The note whose text has focus. Any other note is only dragged; double-click to edit.
  const [editing, setEditing] = useState<string | null>(null);

  const param = useSearchParams().get("variant");
  const variant = param && param in VARIANTS ? param : "A";
  // PROTOTYPE: the pick lives in memory only; the real ticket stores it like an Answer.
  const [chosen, setChosen] = useState<string | null>(null);
  const [picking, setPicking] = useState(false); // variant C's second phase
  const filled = notes.filter((n) => n.text.trim());
  const chosenNote = filled.find((n) => n.id === chosen);
  const pick = (id: string) => setChosen(chosen === id ? null : id);
  const highlights =
    variant === "C" ? [...TOUR_HIGHLIGHTS, CARRY_STOP.C] : [...TOUR_HIGHLIGHTS, CARRY_STOP[variant], DONE_STOP];

  function addNote() {
    const last = notes.at(-1);
    problemNotes.save([
      ...notes,
      {
        id: crypto.randomUUID(),
        text: "",
        ...spotFor(canvas.current!, notes),
        colour: last ? (last.colour + 1) % NOTE_COLOURS.length : 0,
        createdAt: new Date().toISOString(),
      },
    ]);
  }

  const edit = (id: string, text: string) =>
    problemNotes.save(notes.map((n) => (n.id === id ? { ...n, text } : n)));
  const remove = (id: string) => problemNotes.save(notes.filter((n) => n.id !== id));

  return (
    <div className="flex flex-col items-start gap-4">
      <WelcomeTour key={variant} tourKey={TOUR_KEY} highlights={highlights} />
      <PrototypeSwitcher variants={VARIANTS} />
      <div className="flex items-center gap-2">
        <h2 data-tour="step-prompt" className="font-heading text-2xl font-bold">
          The thing I feel ..., in my daily life.
        </h2>
        <ReplayTourButton tourKey={TOUR_KEY} />
      </div>
      <p data-tour={variant === "A" ? "carry" : undefined} className="text-sm font-medium text-muted-foreground">
        Once you've added your notes, pick just one to carry into the next step.
      </p>
      {variant === "C" && picking && (
        <p className="w-full rounded-xl border-2 border-outline bg-note-1 p-3 font-heading font-bold shadow-hard-sm">
          Click the one problem your team wants to carry into step 2.
        </p>
      )}
      <div ref={canvas} className="relative min-h-[28rem] w-full rounded-2xl border-2 border-dashed border-outline bg-white/50">
        <div
          data-tour="quadrants"
          className="pointer-events-none absolute inset-0 grid grid-cols-2 grid-rows-2 divide-x-2 divide-y-2 divide-dashed divide-outline/30"
        >
          {QUADRANTS.map((q) => (
            <div key={q.name} className="p-3">
              <p className="font-heading text-sm font-bold">{q.name}</p>
              <p className="text-xs text-muted-foreground">{q.blurb}</p>
            </div>
          ))}
        </div>
        <Button
          aria-label="Add Sticky Note"
          onClick={addNote}
          className="absolute top-3 right-3 z-10 size-10 rounded-full border-2 border-outline shadow-hard-sm"
        >
          <Plus />
        </Button>
        {notes.map((note) => (
          <div
            key={note.id}
            data-testid="sticky-note"
            style={{ left: note.x, top: note.y }}
            onPointerDown={(e) => {
              if (variant === "C" && picking) {
                if (note.text.trim()) pick(note.id);
                return;
              }
              // A press on the text being edited is for the caret and text selection, not a drag.
              if (e.target === document.activeElement) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = { id: note.id, px: e.clientX, py: e.clientY, x: note.x, y: note.y };
            }}
            onPointerMove={(e) => {
              const d = drag.current;
              if (d?.id !== note.id) return;
              const canvas = e.currentTarget.parentElement!;
              // Keep the note inside the canvas.
              const x = Math.min(Math.max(0, d.x + e.clientX - d.px), canvas.clientWidth - e.currentTarget.offsetWidth);
              const y = Math.min(Math.max(0, d.y + e.clientY - d.py), canvas.clientHeight - e.currentTarget.offsetHeight);
              problemNotes.save(notes.map((n) => (n.id === note.id ? { ...n, x, y } : n)));
            }}
            onPointerUp={() => (drag.current = null)}
            onDoubleClick={(e) => !picking && e.currentTarget.querySelector("textarea")!.focus()}
            className={`absolute ${picking && variant === "C" ? "cursor-pointer" : "cursor-grab active:cursor-grabbing"} touch-none ${editing === note.id ? "" : "select-none"} flex w-44 flex-col gap-1 rounded-sm border-2 border-outline p-2 shadow-hard transition ${NOTE_COLOURS[note.colour]} ${chosenNote?.id === note.id ? "z-20 scale-105 ring-4 ring-outline ring-offset-2" : chosenNote ? "opacity-50" : ""}`}
          >
            <button
              type="button"
              aria-label="Delete Sticky Note"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => remove(note.id)}
              className="absolute top-1 right-1"
            >
              <X className="size-4" />
            </button>
            <textarea
              aria-label="Sticky Note"
              autoFocus={note.text === ""}
              value={note.text}
              onChange={(e) => edit(note.id, e.target.value)}
              onFocus={() => setEditing(note.id)}
              onBlur={() => {
                setEditing(null);
                if (note.text.trim() === "") remove(note.id);
              }}
              readOnly={editing !== note.id}
              className={`${editing === note.id ? "" : "pointer-events-none "}field-sizing-content min-h-20 w-full resize-none bg-transparent pr-5 text-sm font-semibold outline-none`}
            />
            {variant === "A" ? (
              <button
                type="button"
                aria-pressed={chosen === note.id}
                disabled={!note.text.trim()}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => pick(note.id)}
                className="flex items-center gap-1 self-start rounded-full border-2 border-outline bg-white/80 px-2 py-0.5 text-xs font-bold disabled:opacity-40 aria-pressed:bg-outline aria-pressed:text-white"
              >
                <Check className="size-3" />
                {chosen === note.id ? "Carrying" : "Carry this one"}
              </button>
            ) : (
              <span className="self-end text-xs text-muted-foreground">{day(note.createdAt)}</span>
            )}
            {chosenNote?.id === note.id && variant !== "A" && (
              <span className="absolute -top-3 left-2 rounded-full border-2 border-outline bg-white px-2 text-xs font-bold">
                ✓ Carrying to step 2
              </span>
            )}
          </div>
        ))}
      </div>
      {variant === "B" && (
        <fieldset data-tour="carry" className="w-full rounded-2xl border-2 border-outline bg-white p-4 shadow-hard-sm">
          <legend className="px-1 font-heading font-bold">Which problem do we carry into step 2?</legend>
          {filled.length === 0 && <p className="text-sm text-muted-foreground">Add a note first.</p>}
          <div className="flex flex-wrap gap-2">
            {filled.map((n) => (
              <label
                key={n.id}
                className={`flex cursor-pointer items-center gap-2 rounded-lg border-2 px-3 py-2 text-sm font-semibold ${chosen === n.id ? "border-outline bg-note-1" : "border-outline/30"}`}
              >
                <input type="radio" name="carry" checked={chosen === n.id} onChange={() => setChosen(n.id)} />
                {n.text}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <div className="flex items-center gap-3">
        {variant === "C" && !picking ? (
          <Button data-tour="done-button" onClick={() => setPicking(true)} disabled={!filled.length}>
            Next: pick one
          </Button>
        ) : (
          <>
            {variant === "C" && (
              <Button variant="outline" onClick={() => setPicking(false)}>
                Back to adding
              </Button>
            )}
            <Button data-tour="done-button" onClick={finishStep} disabled={!chosenNote}>
              Done
            </Button>
          </>
        )}
        <span className="text-sm text-muted-foreground">
          {chosenNote ? `Carrying: “${chosenNote.text}”` : filled.length ? "Pick one problem to carry." : ""}
        </span>
      </div>
    </div>
  );
}
