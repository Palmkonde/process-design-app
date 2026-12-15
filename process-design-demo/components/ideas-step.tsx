"use client";

import { useState, useSyncExternalStore } from "react";
import { Plus, RefreshCw, X } from "lucide-react";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { InkLayer } from "@/components/ink-layer";
import { createLocalStore } from "@/lib/local-store";
import { detailAnswers } from "@/lib/detail-answers";
import { HINTS, otherHint } from "@/lib/ideas-hints";
import { problemStatementSentence } from "@/lib/problem-statement";
import { problemStatement } from "@/components/defining-the-problem-step";
import { useProcessProgress } from "@/components/process/process-shell";
import { ReplayTourButton, WelcomeTour, type TourHighlight } from "@/components/process/welcome-tour";

// The tour only explains: it never adds a note, so dragging is shown on the canvas.
const TOUR_KEY = "step-3";
const TOUR_HIGHLIGHTS: TourHighlight[] = [
  {
    target: '[data-tour="ideas-canvas"]',
    placement: "center",
    title: "This is your canvas",
    content: "Your ideas go here. Write as many as you like, there are no wrong ones.",
  },
  {
    target: '[data-tour="hint"]',
    title: "Need a spark?",
    content: "Stuck? Read this hint. Click it to get another one, as many times as you like.",
  },
  {
    target: '[data-tour="add-note"]',
    title: "Write an idea",
    content: "Click the + and type one idea. Click anywhere else to save it.",
  },
  {
    target: '[data-tour="ideas-canvas"]',
    placement: "center",
    title: "Move it around",
    content: "Press a note and drag it where you like. Double-click it to edit.",
  },
  {
    target: '[data-tour="ink-tools"]',
    title: "Draw on it",
    content: "Press on empty canvas to draw with the marker. Made a mess? Use Undo or Clear ink.",
  },
  {
    target: '[data-tour="done-button"]',
    title: "Ready to move on?",
    content: "Once you've written at least one idea, click Done.",
  },
];

// Shown after the canvas stop, only when there is a Problem Statement to point at.
const STATEMENT_HIGHLIGHT: TourHighlight = {
  target: '[data-tour="problem-statement"]',
  title: "Your question",
  content: "This is your Problem Statement from step 2. Come up with ideas that answer it.",
};

// A Sticky Note on step 3's canvas. x and y are canvas coordinates, ready for
// dragging; colour is a slot in NOTE_COLOURS, decoration only.
export type IdeaNote = {
  id: string;
  text: string;
  x: number;
  y: number;
  colour: number;
  createdAt: string;
};

// Step 3's Answer: later steps read the notes with `ideaNotes.useStored()`.
// Kept apart from the Sprint Board's notes (ADR-0002).
export const ideaNotes = createLocalStore<IdeaNote>("process-step-3:sticky-notes");

const NOTE_COLOURS = ["bg-note-1 -rotate-1", "bg-note-2 rotate-1", "bg-note-3 -rotate-1"];

// A new note takes the first spot, scanned row by row, that is inside the canvas and
// clear of every note. When the canvas is full it takes the first spot where no note
// starts, so notes overlap but never sit exactly on top of each other.
const NOTE_W = 176;
const NOTE_H = 130; // a little over a one-line note, so it still fits inside the canvas
function spotFor(canvas: HTMLElement, notes: IdeaNote[]) {
  const spots: { x: number; y: number }[] = [];
  for (let y = 16; y <= canvas.clientHeight - NOTE_H; y += 24)
    for (let x = 16; x <= canvas.clientWidth - NOTE_W; x += 24) spots.push({ x, y });
  const apart = (s: { x: number; y: number }, w: number, h: number) =>
    notes.every((n) => Math.abs(n.x - s.x) >= w || Math.abs(n.y - s.y) >= h);
  return spots.find((s) => apart(s, NOTE_W, NOTE_H)) ?? spots.find((s) => apart(s, 12, 12)) ?? { x: 16, y: 16 };
}

const day = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export function IdeasStep() {
  const { finishStep } = useProcessProgress();
  const notes = ideaNotes.useStored();
  const answers = detailAnswers.useStored();
  const [fields] = problemStatement.useStored();
  const statement = fields ? problemStatementSentence(fields) : "";
  const highlights = statement
    ? [TOUR_HIGHLIGHTS[0], STATEMENT_HIGHLIGHT, ...TOUR_HIGHLIGHTS.slice(1)]
    : TOUR_HIGHLIGHTS;
  // Pointer and note position at the start of a drag, like Meme Stickers.
  const canvas = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: string; px: number; py: number; x: number; y: number } | null>(null);
  // The note whose text has focus. Any other note is only dragged; double-click to edit.
  const [editing, setEditing] = useState<string | null>(null);
  // Picked after hydration so the server and the browser render the same HTML.
  const [pick] = useState(() => {
    let hint = "";
    return () => (hint ||= HINTS[Math.floor(Math.random() * HINTS.length)]);
  });
  const firstHint = useSyncExternalStore(() => () => {}, pick, () => "");
  // The Hint a click picked; until then, the one picked on open.
  const [clicked, setClicked] = useState<string>();
  const hint = clicked ?? firstHint;

  function addNote() {
    const last = notes.at(-1);
    ideaNotes.save([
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
    ideaNotes.save(notes.map((n) => (n.id === id ? { ...n, text } : n)));
  // Deleting an idea also deletes its step 4 notes, so later steps never read orphans.
  const remove = (id: string) => {
    ideaNotes.save(notes.filter((n) => n.id !== id));
    detailAnswers.save(answers.filter((a) => a.ideaId !== id));
  };

  return (
    <div className="flex flex-col items-start gap-4">
      <WelcomeTour tourKey={TOUR_KEY} highlights={highlights} />
      <div className="flex items-center gap-2">
        <h2 className="font-heading text-2xl font-bold">Give us some Ideas</h2>
        <ReplayTourButton tourKey={TOUR_KEY} />
      </div>
      {statement && (
        <p
          data-testid="problem-statement"
          data-tour="problem-statement"
          className="max-w-full rounded-xl border-2 border-outline bg-note-1 px-3 py-2 font-heading text-lg font-bold shadow-hard-sm"
        >
          {statement}?
        </p>
      )}
      <button
        type="button"
        data-testid="hint"
        data-tour="hint"
        onClick={() => setClicked((c) => otherHint(c ?? firstHint))}
        className="flex min-h-6 max-w-full cursor-pointer items-center gap-2 text-left font-semibold text-muted-foreground hover:text-foreground"
      >
        {hint}
        <RefreshCw aria-hidden className="size-4 shrink-0" />
      </button>
      <div
        ref={canvas}
        data-tour="ideas-canvas"
        className="relative min-h-[28rem] w-full rounded-2xl border-2 border-dashed border-outline bg-white/50"
      >
        <Button
          aria-label="Add Sticky Note"
          data-tour="add-note"
          onClick={addNote}
          className="absolute top-3 right-3 z-10 size-10 rounded-full border-2 border-outline shadow-hard-sm"
        >
          <Plus />
        </Button>
        <InkLayer />
        {notes.map((note) => (
          <div
            key={note.id}
            data-testid="sticky-note"
            style={{ left: note.x, top: note.y }}
            onPointerDown={(e) => {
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
              ideaNotes.save(notes.map((n) => (n.id === note.id ? { ...n, x, y } : n)));
            }}
            onPointerUp={() => (drag.current = null)}
            onDoubleClick={(e) => e.currentTarget.querySelector("textarea")!.focus()}
            className={`absolute cursor-grab touch-none active:cursor-grabbing ${editing === note.id ? "" : "select-none"} flex w-44 flex-col gap-1 rounded-sm border-2 border-outline p-2 shadow-hard ${NOTE_COLOURS[note.colour]}`}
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
            <span className="self-end text-xs text-muted-foreground">{day(note.createdAt)}</span>
          </div>
        ))}
      </div>
      <Button data-tour="done-button" onClick={finishStep} disabled={!notes.some((n) => n.text.trim())}>
        Done
      </Button>
    </div>
  );
}
