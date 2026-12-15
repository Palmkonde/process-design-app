"use client";

import { useState, useSyncExternalStore } from "react";
import { Plus, X } from "lucide-react";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { InkLayer } from "@/components/ink-layer";
import { createLocalStore } from "@/lib/local-store";
import type { ProcessStepProps } from "@/components/process-steps";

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

// Hints for step 3: one is picked at random each time the step opens.
const HINTS = [
  "What should the idea solve?",
  "Who would use this idea?",
  "What is the smallest version you could try?",
  "What would make this idea fail?",
  "What do you wish already existed?",
];

const NOTE_COLOURS = ["bg-note-1 -rotate-1", "bg-note-2 rotate-1", "bg-note-3 -rotate-1"];

// New notes fill the canvas in a grid so they do not land on top of each other.
const spotFor = (index: number) => ({ x: 16 + (index % 4) * 200, y: 16 + Math.floor(index / 4) * 190 });

const day = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export function IdeasStep({ onDone }: ProcessStepProps) {
  const notes = ideaNotes.useStored();
  // Pointer and note position at the start of a drag, like Meme Stickers.
  const drag = useRef<{ id: string; px: number; py: number; x: number; y: number } | null>(null);
  // Picked after hydration so the server and the browser render the same HTML.
  const [pick] = useState(() => {
    let hint = "";
    return () => (hint ||= HINTS[Math.floor(Math.random() * HINTS.length)]);
  });
  const hint = useSyncExternalStore(() => () => {}, pick, () => "");

  function addNote() {
    const last = notes.at(-1);
    ideaNotes.save([
      ...notes,
      {
        id: crypto.randomUUID(),
        text: "",
        ...spotFor(notes.length),
        colour: last ? (last.colour + 1) % NOTE_COLOURS.length : 0,
        createdAt: new Date().toISOString(),
      },
    ]);
  }

  const edit = (id: string, text: string) =>
    ideaNotes.save(notes.map((n) => (n.id === id ? { ...n, text } : n)));
  const remove = (id: string) => ideaNotes.save(notes.filter((n) => n.id !== id));

  return (
    <div className="flex flex-col items-start gap-4">
      <h2 className="font-heading text-2xl font-bold">Give us some Ideas</h2>
      <p data-testid="hint" className="min-h-6 font-semibold text-muted-foreground">{hint}</p>
      <div className="relative min-h-[28rem] w-full rounded-2xl border-2 border-dashed border-outline bg-white/50">
        <Button
          aria-label="Add Sticky Note"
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
            className={`absolute cursor-grab touch-none active:cursor-grabbing flex w-44 flex-col gap-1 rounded-sm border-2 border-outline p-2 shadow-hard ${NOTE_COLOURS[note.colour]}`}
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
              onBlur={() => note.text.trim() === "" && remove(note.id)}
              className="field-sizing-content min-h-20 w-full resize-none bg-transparent pr-5 text-sm font-semibold outline-none"
            />
            <span className="self-end text-xs text-muted-foreground">{day(note.createdAt)}</span>
          </div>
        ))}
      </div>
      <Button onClick={onDone} disabled={!notes.some((n) => n.text.trim())}>
        Done
      </Button>
    </div>
  );
}
