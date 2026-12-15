"use client";

import { X } from "lucide-react";
import { type FormEvent, Fragment, useState } from "react";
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

// Priority Grid: two rows (when) x three columns (how important).
const ROWS = [
  { id: "now", name: "Now", hint: "do these this sprint" },
  { id: "later", name: "Later", hint: "after this sprint" },
] as const;

const LEVELS = [
  { id: "high", name: "High", note: "bg-note-2 rotate-1", edge: "border-lane-edge-2" },
  { id: "mid", name: "Mid", note: "bg-note-1 -rotate-1", edge: "border-lane-edge-1" },
  { id: "low", name: "Low", note: "bg-note-3 rotate-1", edge: "border-lane-edge-3" },
] as const;

const TRAY = "tray";

type Cell = { id: string; name: string; row?: string; level?: (typeof LEVELS)[number] };

// The tray comes first and spans the grid; then Now High/Mid/Low, Later High/Mid/Low.
const COLUMNS: Cell[] = [
  { id: TRAY, name: "Not sorted yet" },
  ...ROWS.flatMap((row) =>
    LEVELS.map((level) => ({ id: `${row.id}-${level.id}`, name: level.name, row: row.id, level })),
  ),
];

type PriorityNote = {
  id: string;
  name: string;
  column: string;
  /** "step-4" notes follow the step 4 Answer; "draft" notes were typed here. */
  source: "step-4" | "draft";
};

// Step 4's Answer. Whoever builds step 4 writes its kept Sticky Notes here as
// { id, name }[]; step 5 picks them up and drops new ones into the tray.
const step4Store = createLocalStore<{ id: string; name: string }>("process:step-4:answer");
// Step 5's Answer: every note with the cell it sits in (ADR-0002).
const store = createLocalStore<PriorityNote>("process:step-5:answer");

const levelOf = (column: string) => COLUMNS.find((c) => c.id === column)?.level;

export function Step5Prioritise({ onDone }: { onDone?: () => void }) {
  const stored = store.useStored();
  const fromStep4 = step4Store.useStored();
  const [draft, setDraft] = useState("");

  // Keep step 5 in line with step 4: drop notes step 4 removed, add new ones to the tray.
  const step4Ids = new Set(fromStep4.map((n) => n.id));
  const storedIds = new Set(stored.map((n) => n.id));
  const notes: PriorityNote[] = [
    ...stored.filter((n) => n.source === "draft" || step4Ids.has(n.id)),
    ...fromStep4
      .filter((n) => !storedIds.has(n.id))
      .map((n) => ({ ...n, column: TRAY, source: "step-4" as const })),
  ];

  const unsorted = notes.filter((n) => n.column === TRAY).length;
  const canFinish = notes.length > 0 && unsorted === 0;

  function addNote(event: FormEvent) {
    event.preventDefault();
    const name = draft.trim();
    if (!name) return;
    store.save([...notes, { id: crypto.randomUUID(), name, column: TRAY, source: "draft" }]);
    setDraft("");
  }

  const remove = (id: string) => store.save(notes.filter((n) => n.id !== id));

  return (
    <section className="flex flex-col gap-5">
      <header>
        <p className="font-heading text-sm font-bold text-muted-foreground">Step 5</p>
        <h2 className="font-heading text-3xl font-bold tracking-tight">Prioritise</h2>
        <p className="text-sm text-muted-foreground">
          Drag each sticky note into a box. Rows say when. Columns say how important.
        </p>
      </header>

      <form onSubmit={addNote} className="flex flex-col gap-1">
        <div className="flex gap-2">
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
        </div>
        <p className="text-xs text-muted-foreground">
          For now you can add notes here. Later they come from Step 4.
        </p>
      </form>

      <KanbanProvider
        columns={COLUMNS}
        data={notes}
        onDataChange={store.save}
        className="grid-flow-row grid-cols-3"
      >
        {(cell) => (
          <Fragment key={cell.id}>
            {cell.level?.id === "high" && (
              <div className="col-span-3 -mb-2 flex items-baseline gap-2 pt-2">
                <h3 className="font-heading text-2xl font-bold">
                  {ROWS.find((r) => r.id === cell.row)?.name}
                </h3>
                <span className="text-sm text-muted-foreground">
                  {ROWS.find((r) => r.id === cell.row)?.hint}
                </span>
              </div>
            )}
            <KanbanBoard
              id={cell.id}
              className={cn(
                "min-h-36 divide-y-0 rounded-2xl border-2 shadow-none",
                cell.id === TRAY
                  ? "col-span-3 min-h-24 border-dashed border-outline/40 bg-muted/60"
                  : cn(
                      cell.level?.edge,
                      cell.row === "now" ? "bg-white" : "border-dashed bg-white/50",
                    ),
              )}
            >
              <KanbanHeader className="font-heading text-lg font-bold">
                {cell.id === TRAY ? cell.name : `${cell.level?.name}`}{" "}
                <span className="ml-1 rounded-full bg-muted px-2 py-0.5 font-sans text-xs">
                  {notes.filter((n) => n.column === cell.id).length}
                </span>
              </KanbanHeader>
              <KanbanCards<PriorityNote>
                id={cell.id}
                className={cell.id === TRAY ? "flex-row flex-wrap" : undefined}
              >
                {(note) => (
                  <KanbanCard
                    key={note.id}
                    {...note}
                    className={cn(
                      "rounded-sm border-2 border-outline shadow-hard ring-0",
                      levelOf(note.column)?.note ?? "bg-white",
                      cell.id === TRAY && "w-44",
                    )}
                  >
                    <div className="flex items-start gap-2">
                      <p className="flex-1 text-sm font-semibold">{note.name}</p>
                      <button
                        type="button"
                        aria-label={`Delete "${note.name}"`}
                        onMouseDown={(event) => event.stopPropagation()}
                        onTouchStart={(event) => event.stopPropagation()}
                        onKeyDown={(event) => event.stopPropagation()}
                        onClick={() => remove(note.id)}
                        className="rounded-full p-0.5 hover:bg-black/10"
                      >
                        <X className="size-3.5" />
                      </button>
                    </div>
                  </KanbanCard>
                )}
              </KanbanCards>
            </KanbanBoard>
          </Fragment>
        )}
      </KanbanProvider>

      <div className="flex items-center justify-end gap-3">
        <span className="text-sm text-muted-foreground">
          {notes.length === 0
            ? "Add a sticky note to start."
            : unsorted
              ? `${unsorted} note${unsorted === 1 ? "" : "s"} still not sorted.`
              : "Every note has a box."}
        </span>
        <Button
          type="button"
          disabled={!canFinish}
          onClick={onDone}
          className="h-10 rounded-xl border-2 border-outline px-6 font-bold shadow-hard-sm"
        >
          Done
        </Button>
      </div>
    </section>
  );
}
