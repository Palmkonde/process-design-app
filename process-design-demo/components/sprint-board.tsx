"use client";

import { type FormEvent, useState } from "react";
import {
  KanbanBoard,
  KanbanCard,
  KanbanCards,
  KanbanHeader,
  KanbanProvider,
} from "@/components/kibo-ui/kanban";
import { Button } from "@/components/ui/button";
import { createLocalStore } from "@/lib/local-store";
import { cn } from "@/lib/utils";

// Placeholder columns until the real process is decided.
const COLUMNS = [
  { id: "todo", name: "To Do" },
  { id: "doing", name: "In Progress" },
  { id: "done", name: "Done" },
];

// Colors follow column position, not column id, so adding or renaming a
// column never loses its color. The palette repeats after three columns.
const PALETTE = [
  { note: "bg-note-1 -rotate-1", lane: "bg-note-1/25 border-lane-edge-1" },
  { note: "bg-note-2 rotate-1", lane: "bg-note-2/25 border-lane-edge-2" },
  { note: "bg-note-3 -rotate-1", lane: "bg-note-3/25 border-lane-edge-3" },
];

const paletteFor = (columnId: string) =>
  PALETTE[COLUMNS.findIndex((c) => c.id === columnId) % PALETTE.length];

type StickyNote = { id: string; name: string; column: string };

const store = createLocalStore<StickyNote>("sprint-board:sticky-notes");

export function SprintBoard() {
  const notes = store.useStored();
  const [draft, setDraft] = useState("");

  function addNote(event: FormEvent) {
    event.preventDefault();
    const name = draft.trim();
    if (!name) return;
    store.save([...notes, { id: crypto.randomUUID(), name, column: COLUMNS[0].id }]);
    setDraft("");
  }

  return (
    <div className="flex flex-col gap-4">
      <form data-tour="add" onSubmit={addNote} className="flex gap-2">
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="New sticky note"
          className="h-10 flex-1 rounded-xl border-2 border-outline bg-white px-3 text-sm outline-none"
        />
        <Button
          type="submit"
          className="h-10 rounded-xl border-2 border-outline px-5 font-bold shadow-hard-sm"
        >
          Add
        </Button>
      </form>
      <div data-tour="columns">
      <KanbanProvider columns={COLUMNS} data={notes} onDataChange={store.save}>
        {(column) => (
          <KanbanBoard
            id={column.id}
            key={column.id}
            className={cn(
              "divide-y-0 rounded-2xl border-2 border-dashed shadow-none",
              paletteFor(column.id).lane,
            )}
          >
            <KanbanHeader className="font-heading text-lg font-bold">
              {column.name}{" "}
              <span className="ml-1 rounded-full bg-white px-2 py-0.5 font-sans text-xs">
                {notes.filter((note) => note.column === column.id).length}
              </span>
            </KanbanHeader>
            <KanbanCards<StickyNote> id={column.id}>
              {(note) => (
                <KanbanCard
                  key={note.id}
                  {...note}
                  className={cn(
                    "rounded-sm border-2 border-outline shadow-hard ring-0",
                    paletteFor(note.column).note,
                  )}
                >
                  <p className="text-sm font-semibold">{note.name}</p>
                </KanbanCard>
              )}
            </KanbanCards>
          </KanbanBoard>
        )}
      </KanbanProvider>
      </div>
    </div>
  );
}
