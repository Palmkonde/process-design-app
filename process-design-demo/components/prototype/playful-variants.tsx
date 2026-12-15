"use client";

// PROTOTYPE: three looks for the Sprint Board (question: what should the
// playful design be, and does coloring Sticky Notes by column work?).
// Notes are seeded in memory; colors come from the column, never stored.
// Light mode only. Throwaway.

import { type FormEvent, useState } from "react";
import {
  KanbanBoard,
  KanbanCard,
  KanbanCards,
  KanbanHeader,
  KanbanProvider,
} from "@/components/kibo-ui/kanban";
import { MemeStickers } from "@/components/prototype/meme-stickers";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const COLUMNS = [
  { id: "todo", name: "To Do" },
  { id: "doing", name: "In Progress" },
  { id: "done", name: "Done" },
];

type StickyNote = { id: string; name: string; column: string };
type ByColumn = Record<string, string>;

const SEED: StickyNote[] = [
  { id: "1", name: "Write the sprint goal", column: "todo" },
  { id: "2", name: "Estimate the backlog", column: "todo" },
  { id: "3", name: "Argue about story points", column: "todo" },
  { id: "4", name: "Set up the board", column: "doing" },
  { id: "5", name: "Pick the team color", column: "doing" },
  { id: "6", name: "Standup at 10:00", column: "done" },
];

function useNotes() {
  const [notes, setNotes] = useState(SEED);
  const [draft, setDraft] = useState("");
  function add(event: FormEvent) {
    event.preventDefault();
    const name = draft.trim();
    if (!name) return;
    setNotes([...notes, { id: crypto.randomUUID(), name, column: "todo" }]);
    setDraft("");
  }
  return { notes, setNotes, draft, setDraft, add };
}

function AddNote({
  api,
  className,
  buttonClassName,
}: {
  api: ReturnType<typeof useNotes>;
  className?: string;
  buttonClassName?: string;
}) {
  return (
    <form onSubmit={api.add} className="flex gap-2">
      <input
        value={api.draft}
        onChange={(e) => api.setDraft(e.target.value)}
        placeholder="New sticky note"
        className={cn("h-10 flex-1 px-3 text-sm outline-none", className)}
      />
      <button type="submit" className={cn("h-10 px-5 text-sm font-bold", buttonClassName)}>
        Add
      </button>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* A: sticky-note pastel — wall of tilted notes, dashed pastel lanes   */
/* ------------------------------------------------------------------ */

const A_NOTE: ByColumn = {
  todo: "bg-yellow-200 -rotate-1",
  doing: "bg-pink-200 rotate-1",
  done: "bg-emerald-200 -rotate-1",
};
const A_LANE: ByColumn = {
  todo: "bg-yellow-50 border-yellow-400",
  doing: "bg-pink-50 border-pink-400",
  done: "bg-emerald-50 border-emerald-400",
};

// Stand-in for other screens: shows what shared shadcn Button/Card look like.
function UiSampler() {
  return (
    <section className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-dashed border-stone-400 p-4">
      <span className="text-xs font-bold uppercase text-stone-500">
        Sampler: shared Button + Card (other screens)
      </span>
      <Button>Default</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="secondary">Secondary</Button>
      <Card className="w-48 p-3 text-sm">A shared Card</Card>
    </section>
  );
}

// hardUi = variant D: same as A, plus the hard outline/shadow on every shared
// Button and Card (via [data-hard-ui] in globals.css).
export function VariantA({ hardUi = false }: { hardUi?: boolean }) {
  const api = useNotes();
  return (
    <main
      data-hard-ui={hardUi || undefined}
      className="min-h-screen bg-amber-50 [background-image:radial-gradient(#e7d9b8_1.5px,transparent_1.5px)] [background-size:22px_22px] p-6 text-stone-800"
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-5">
        <header className="flex items-center gap-4">
          <div className="flex size-20 rotate-3 items-center justify-center rounded-2xl border-2 border-stone-800 bg-sky-200 text-center text-[10px] font-bold leading-tight shadow-[4px_4px_0_0_#292524]">
            TEAM
            <br />
            MEME
            <br />
            HERE
          </div>
          <div className="flex-1">
            <h1 className="font-heading text-4xl font-bold tracking-tight">Sprint Board</h1>
            <p className="text-sm text-stone-600">plan the sprint, one sticky note at a time</p>
          </div>
          <MemeStickers
            trayClassName="rounded-full border-2 border-stone-800 bg-white p-1.5 shadow-[3px_3px_0_0_#292524]"
            buttonClassName="rounded-full"
            frameClassName="rounded-2xl border-2 border-stone-800 shadow-[4px_4px_0_0_#292524]"
          />
        </header>
        <AddNote
          api={api}
          className="rounded-xl border-2 border-stone-800 bg-white"
          buttonClassName="rounded-xl border-2 border-stone-800 bg-yellow-300 shadow-[3px_3px_0_0_#292524]"
        />
        <KanbanProvider columns={COLUMNS} data={api.notes} onDataChange={api.setNotes}>
          {(column) => (
            <KanbanBoard
              id={column.id}
              key={column.id}
              className={cn(
                "divide-y-0 rounded-2xl border-2 border-dashed shadow-none",
                A_LANE[column.id],
              )}
            >
              <KanbanHeader className="font-heading text-lg font-bold">
                {column.name}{" "}
                <span className="ml-1 rounded-full bg-white px-2 py-0.5 text-xs">
                  {api.notes.filter((n) => n.column === column.id).length}
                </span>
              </KanbanHeader>
              <KanbanCards<StickyNote> id={column.id}>
                {(note) => (
                  <KanbanCard
                    key={note.id}
                    {...note}
                    className={cn(
                      "rounded-sm border-2 border-stone-800 ring-0 shadow-[4px_4px_0_0_#292524]",
                      A_NOTE[note.column],
                    )}
                  >
                    <p className="text-sm font-semibold">{note.name}</p>
                  </KanbanCard>
                )}
              </KanbanCards>
            </KanbanBoard>
          )}
        </KanbanProvider>
        <UiSampler />
      </div>
    </main>
  );
}

export const VariantD = () => <VariantA hardUi />;

/* ------------------------------------------------------------------ */
/* B: neo-brutalist — stacked lanes, notes flow in rows, thick black   */
/* ------------------------------------------------------------------ */

const B_HEAD: ByColumn = {
  todo: "bg-yellow-300",
  doing: "bg-pink-400",
  done: "bg-lime-300",
};

export function VariantB() {
  const api = useNotes();
  return (
    <main className="min-h-screen bg-white text-black">
      <header className="flex flex-wrap items-center gap-6 border-b-4 border-black bg-yellow-300 px-6 py-4">
        <h1 className="text-5xl font-black uppercase tracking-tighter">Sprint Board</h1>
        <div className="flex size-16 items-center justify-center border-4 border-black bg-white text-[10px] font-black uppercase leading-tight">
          meme
          <br />
          here
        </div>
        <div className="ml-auto flex items-center gap-3 font-black uppercase">
          Add meme
          <MemeStickers
            trayClassName="gap-3"
            buttonClassName="border-4 border-black shadow-[3px_3px_0_0_#000]"
            frameClassName="border-4 border-black shadow-[6px_6px_0_0_#000]"
          />
        </div>
      </header>
      <div className="mx-auto flex max-w-6xl flex-col gap-6 p-6">
        <AddNote
          api={api}
          className="border-4 border-black bg-white font-bold"
          buttonClassName="border-4 border-black bg-pink-400 font-black uppercase shadow-[4px_4px_0_0_#000]"
        />
        <KanbanProvider
          columns={COLUMNS}
          data={api.notes}
          onDataChange={api.setNotes}
          className="grid-flow-row auto-rows-auto grid-cols-1 gap-8"
        >
          {(column) => (
            <KanbanBoard
              id={column.id}
              key={column.id}
              className="min-h-32 divide-y-4 divide-black rounded-none border-4 border-black bg-white ring-0 shadow-[8px_8px_0_0_#000]"
            >
              <KanbanHeader
                className={cn("flex items-center gap-3 p-3 text-2xl font-black uppercase", B_HEAD[column.id])}
              >
                {column.name}
                <span className="border-2 border-black bg-white px-2 text-base">
                  {api.notes.filter((n) => n.column === column.id).length}
                </span>
              </KanbanHeader>
              <KanbanCards<StickyNote> id={column.id} className="flex-row flex-wrap gap-4 p-4">
                {(note) => (
                  <KanbanCard
                    key={note.id}
                    {...note}
                    className={cn(
                      "w-56 rounded-none border-4 border-black ring-0 shadow-[4px_4px_0_0_#000]",
                      B_HEAD[note.column],
                    )}
                  >
                    <p className="text-sm font-black uppercase">{note.name}</p>
                  </KanbanCard>
                )}
              </KanbanCards>
            </KanbanBoard>
          )}
        </KanbanProvider>
      </div>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/* C: internet-y — gradient wash, glass lanes, glowing rounded notes   */
/* ------------------------------------------------------------------ */

const C_NOTE: ByColumn = {
  todo: "from-yellow-200 to-orange-200 shadow-orange-300/60",
  doing: "from-pink-200 to-fuchsia-200 shadow-fuchsia-300/60",
  done: "from-emerald-200 to-sky-200 shadow-sky-300/60",
};

export function VariantC() {
  const api = useNotes();
  return (
    <main className="min-h-screen bg-gradient-to-br from-violet-200 via-pink-200 to-sky-200 p-6 text-slate-800">
      <MemeStickers
        trayClassName="fixed left-4 top-1/2 z-30 -translate-y-1/2 flex-col rounded-full bg-white/70 p-2 shadow-xl backdrop-blur"
        buttonClassName="rounded-full"
        frameClassName="rounded-[2rem] shadow-2xl ring-4 ring-white/80"
      />
      <div className="mx-auto flex max-w-5xl flex-col gap-6">
        <header className="flex flex-col items-center gap-3 text-center">
          <div className="flex size-24 items-center justify-center rounded-full bg-white/70 text-xs font-bold shadow-xl ring-4 ring-white">
            team meme
          </div>
          <h1 className="bg-gradient-to-r from-fuchsia-600 via-violet-600 to-sky-600 bg-clip-text text-6xl font-black tracking-tight text-transparent">
            Sprint Board
          </h1>
        </header>
        <div className="mx-auto w-full max-w-xl">
          <AddNote
            api={api}
            className="rounded-full bg-white/80 px-5 shadow-lg backdrop-blur"
            buttonClassName="rounded-full bg-gradient-to-r from-fuchsia-500 to-violet-500 text-white shadow-lg"
          />
        </div>
        <KanbanProvider columns={COLUMNS} data={api.notes} onDataChange={api.setNotes}>
          {(column) => (
            <KanbanBoard
              id={column.id}
              key={column.id}
              className="divide-y-0 rounded-[2rem] border-white/70 bg-white/40 shadow-xl backdrop-blur-md"
            >
              <KanbanHeader className="p-4 text-center text-lg font-extrabold">
                <span className="rounded-full bg-white/80 px-4 py-1 shadow">
                  {column.name} · {api.notes.filter((n) => n.column === column.id).length}
                </span>
              </KanbanHeader>
              <KanbanCards<StickyNote> id={column.id}>
                {(note) => (
                  <KanbanCard
                    key={note.id}
                    {...note}
                    className={cn(
                      "rounded-2xl border-0 bg-gradient-to-br ring-0 shadow-lg",
                      C_NOTE[note.column],
                    )}
                  >
                    <p className="text-sm font-bold">{note.name}</p>
                  </KanbanCard>
                )}
              </KanbanCards>
            </KanbanBoard>
          )}
        </KanbanProvider>
      </div>
    </main>
  );
}
