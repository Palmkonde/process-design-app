"use client";

import { Fragment } from "react";
import {
  KanbanBoard,
  KanbanCard,
  KanbanCards,
  KanbanHeader,
  KanbanProvider,
} from "@/components/kibo-ui/kanban";
import { useProcessProgress } from "@/components/process/process-shell";
import { Button } from "@/components/ui/button";
import { createLocalStore } from "@/lib/local-store";
import { PROCESS_STEPS } from "@/lib/process-steps";
import { cn } from "@/lib/utils";

// Priority Grid: three rows (how important) x two columns (when).
const WHEN = [
  { id: "now", name: "Now", hint: "do these this sprint" },
  { id: "later", name: "Later", hint: "after this sprint" },
] as const;

const LEVELS = [
  { id: "high", name: "High", note: "bg-note-2 rotate-1", edge: "border-lane-edge-2" },
  { id: "mid", name: "Mid", note: "bg-note-1 -rotate-1", edge: "border-lane-edge-1" },
  { id: "low", name: "Low", note: "bg-note-3 rotate-1", edge: "border-lane-edge-3" },
] as const;

const TRAY = "tray";

type Cell = { id: string; name: string; when?: string; level?: (typeof LEVELS)[number] };

// The tray comes first and spans the grid; then row by row: High Now/Later,
// Mid Now/Later, Low Now/Later. Ids stay "<when>-<level>" so saved notes keep their box.
const COLUMNS: Cell[] = [
  { id: TRAY, name: "Not sorted yet" },
  ...LEVELS.flatMap((level) =>
    WHEN.map((when) => ({ id: `${when.id}-${level.id}`, name: when.name, when: when.id, level })),
  ),
];

export type PriorityNote = {
  id: string;
  name: string;
  column: string;
};

// Step 4's Answer. Whoever builds step 4 writes its kept Sticky Notes here as
// { id, name }[]. Step 5 only shows these notes: it never adds or deletes one.
const step4Store = createLocalStore<{ id: string; name: string }>("process:step-4:answer");
// Step 5's Answer: every note with the cell it sits in (ADR-0002).
const store = createLocalStore<PriorityNote>("process:step-5:answer");

const levelOf = (column: string) => COLUMNS.find((c) => c.id === column)?.level;
const cellIds = new Set(COLUMNS.map((c) => c.id));

// Step 5's notes as they stand: exactly step 4's notes, each in its saved box.
// Saved ones keep their box and order; new ones go to the tray. The name always
// comes from step 4. Step 6 reads the notes through this too, so a change made
// in step 4 reaches step 6 even before anything is dragged on step 5.
export function usePriorityNotes(): PriorityNote[] {
  const stored = store.useStored();
  const fromStep4 = step4Store.useStored();
  const step4ById = new Map(fromStep4.map((n) => [n.id, n]));
  const storedIds = new Set(stored.map((n) => n.id));
  return [
    ...stored
      .filter((n) => step4ById.has(n.id))
      .map((n) => ({
        id: n.id,
        name: step4ById.get(n.id)!.name,
        column: cellIds.has(n.column) ? n.column : TRAY,
      })),
    ...fromStep4
      .filter((n) => !storedIds.has(n.id))
      .map((n) => ({ id: n.id, name: n.name, column: TRAY })),
  ];
}

export function Step5Prioritise({ onDone }: { onDone?: () => void }) {
  const { finishStep } = useProcessProgress();
  const notes = usePriorityNotes();

  const unsorted = notes.filter((n) => n.column === TRAY).length;
  const canFinish = notes.length > 0 && unsorted === 0;

  return (
    <section className="flex flex-col gap-5">
      <header>
        <p className="font-heading text-sm font-bold text-muted-foreground">Step 5</p>
        <h2 className="font-heading text-3xl font-bold tracking-tight">{PROCESS_STEPS[5].name}</h2>
        <p className="text-sm text-muted-foreground">
          Drag each sticky note into a box. Rows say how important. Columns say when.
        </p>
      </header>

      {notes.length === 0 ? (
        <p className="rounded-2xl border-2 border-dashed border-outline/40 bg-muted/60 p-6 text-center text-sm text-muted-foreground">
          No notes from Step 4 yet. Go back to Step 4 and keep some notes.
        </p>
      ) : (
        <KanbanProvider
          columns={COLUMNS}
          data={notes}
          onDataChange={store.save}
          className="grid-flow-row grid-cols-[auto_1fr_1fr]"
        >
          {(cell) => (
            <Fragment key={cell.id}>
              {cell.id === "now-high" && (
                <>
                  <div aria-hidden />
                  {WHEN.map((when) => (
                    <div key={when.id} className="-mb-2 flex items-baseline gap-2 pt-2">
                      <h3 className="font-heading text-2xl font-bold">{when.name}</h3>
                      <span className="text-sm text-muted-foreground">{when.hint}</span>
                    </div>
                  ))}
                </>
              )}
              {cell.when === "now" && (
                <div className="flex items-center pr-1">
                  <h3 className="font-heading text-2xl font-bold">{cell.level?.name}</h3>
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
                        cell.when === "now" ? "bg-white" : "border-dashed bg-white/50",
                      ),
                )}
              >
                <KanbanHeader className="font-heading text-lg font-bold">
                  {cell.id === TRAY && `${cell.name} `}
                  <span className="rounded-full bg-muted px-2 py-0.5 font-sans text-xs">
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
                      <p className="text-sm font-semibold">{note.name}</p>
                    </KanbanCard>
                  )}
                </KanbanCards>
              </KanbanBoard>
            </Fragment>
          )}
        </KanbanProvider>
      )}

      <div className="flex items-center justify-end gap-3">
        <span className="text-sm text-muted-foreground">
          {notes.length === 0
            ? "No notes from Step 4 yet."
            : unsorted
              ? `${unsorted} note${unsorted === 1 ? "" : "s"} still not sorted.`
              : "Every note has a box."}
        </span>
        <Button
          type="button"
          disabled={!canFinish}
          onClick={onDone ?? finishStep}
          className="h-10 rounded-xl border-2 border-outline px-6 font-bold shadow-hard-sm"
        >
          Done
        </Button>
      </div>
    </section>
  );
}
