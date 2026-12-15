"use client";

import { type FormEvent, useMemo, useState, useSyncExternalStore } from "react";
import {
  KanbanBoard,
  KanbanCard,
  KanbanCards,
  KanbanHeader,
  KanbanProvider,
} from "@/components/kibo-ui/kanban";
import { Button } from "@/components/ui/button";

// Placeholder columns until the real process is decided.
const COLUMNS = [
  { id: "todo", name: "To Do" },
  { id: "doing", name: "In Progress" },
  { id: "done", name: "Done" },
];

type StickyNote = { id: string; name: string; column: string };

const STORAGE_KEY = "sprint-board:sticky-notes";

// localStorage is browser-only: the server renders an empty board and the
// client swaps in the saved notes after hydration.
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const getSnapshot = () => localStorage.getItem(STORAGE_KEY) ?? "[]";
const getServerSnapshot = () => "[]";

function saveNotes(notes: StickyNote[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  listeners.forEach((listener) => listener());
}

export function SprintBoard() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const notes: StickyNote[] = useMemo(() => JSON.parse(snapshot), [snapshot]);
  const [draft, setDraft] = useState("");

  function addNote(event: FormEvent) {
    event.preventDefault();
    const name = draft.trim();
    if (!name) return;
    saveNotes([...notes, { id: crypto.randomUUID(), name, column: COLUMNS[0].id }]);
    setDraft("");
  }

  return (
    <div className="flex flex-col gap-4">
      <form onSubmit={addNote} className="flex gap-2">
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="New sticky note"
          className="h-8 flex-1 rounded-lg border bg-transparent px-2.5 text-sm"
        />
        <Button type="submit">Add</Button>
      </form>
      <KanbanProvider columns={COLUMNS} data={notes} onDataChange={saveNotes}>
        {(column) => (
          <KanbanBoard id={column.id} key={column.id}>
            <KanbanHeader>{column.name}</KanbanHeader>
            <KanbanCards<StickyNote> id={column.id}>
              {(note) => (
                <KanbanCard key={note.id} {...note}>
                  <p className="text-sm">{note.name}</p>
                </KanbanCard>
              )}
            </KanbanCards>
          </KanbanBoard>
        )}
      </KanbanProvider>
    </div>
  );
}
