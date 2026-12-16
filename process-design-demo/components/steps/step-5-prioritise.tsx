"use client";

import { Fragment, useState } from "react";
import {
  KanbanBoard,
  KanbanCard,
  KanbanCards,
  KanbanHeader,
  KanbanProvider,
  noDrag,
} from "@/components/kibo-ui/kanban";
import { useProcessProgress } from "@/components/process/process-shell";
import { StepHeader } from "@/components/process/step-header";
import { WelcomeTour, type TourHighlight } from "@/components/process/welcome-tour";
import { Button } from "@/components/ui/button";
import { ideaNotes } from "@/components/ideas-step";
import { createLocalStore } from "@/lib/local-store";
import {
  DEFAULT_CAPACITY,
  EFFORT_POINTS,
  PRIORITY_COLUMNS,
  PRIORITY_LEVELS,
  sprintPoints,
  type Effort,
} from "@/lib/priority-grid";
import { cn } from "@/lib/utils";

// Priority Grid: three rows (how valuable) x two columns (this sprint or later).
const HINTS = { now: "we commit to these this sprint", later: "stays in the backlog for later" };
const WHEN = PRIORITY_COLUMNS.map((column) => ({ ...column, hint: HINTS[column.id] }));

const STYLES = {
  high: { note: "bg-note-2 rotate-1", edge: "border-lane-edge-2" },
  mid: { note: "bg-note-1 -rotate-1", edge: "border-lane-edge-1" },
  low: { note: "bg-note-3 rotate-1", edge: "border-lane-edge-3" },
};
const LEVELS = PRIORITY_LEVELS.map(({ id, name }) => ({ id, name: `${name} value`, ...STYLES[id] }));

const TRAY = "tray";

type Cell = { id: string; name: string; when?: string; level?: (typeof LEVELS)[number] };

// The tray comes first and spans the grid; then row by row: High, Mid and Low value,
// each Sprint then Product Backlog. Ids stay "<when>-<level>" so saved notes keep their box.
// A box's name is what screen readers hear while dragging, so it says both.
const COLUMNS: Cell[] = [
  { id: TRAY, name: "Not sorted yet" },
  ...LEVELS.flatMap((level) =>
    WHEN.map((when) => ({ id: `${when.id}-${level.id}`, name: `${when.name}, ${level.name}`, when: when.id, level })),
  ),
];

// Step 5's Welcome Tour (ADR-0004). It only looks and explains.
const TOUR_KEY = "step-5";
const VALUE_HIGHLIGHT: TourHighlight = {
  target: '[data-tour="step-5-grid"]',
  placement: "top", // the grid is taller than a phone screen
  source: "Scrum",
  title: "Most valuable first",
  content: "Scrum teams do the most valuable work first. Drag each story into the row for how much it helps.",
};
const NEXT_HIGHLIGHT: TourHighlight = {
  target: '[data-tour="done-button"]',
  title: "What happens next",
  content: "Step 6 decides who does each story in the Sprint Backlog.",
};
const TOUR_HIGHLIGHTS: TourHighlight[] = [
  VALUE_HIGHLIGHT,
  {
    target: '[data-tour="step-5-when"]',
    source: "Scrum",
    title: "This sprint or later",
    content: "Stories you'll do now go in the Sprint Backlog. The rest wait in the Product Backlog.",
  },
  {
    target: '[data-tour="step-5-size"]',
    source: "Used with Scrum",
    title: "How big is it?",
    content: "Give each story a size: S, M or L. It's a rough guess, not a promise.",
  },
  {
    target: '[data-tour="step-5-capacity"]',
    source: "Used with Scrum",
    title: "Know your capacity",
    content: "A sprint only has room for so much. If the sizes add up to more than your capacity, you'll see a warning.",
  },
  NEXT_HIGHLIGHT,
];

// With no ideas yet there is no grid, so the tour points at the title and the empty panel.
const EMPTY_TOUR_HIGHLIGHTS: TourHighlight[] = [
  { ...VALUE_HIGHLIGHT, target: '[data-tour="step-5-title"]', placement: "auto" },
  {
    target: '[data-tour="step-5-empty"]',
    title: "No stories yet",
    content: "Write ideas in step 3 and turn them into stories in step 4. Then sort them here.",
  },
  NEXT_HIGHLIGHT,
];

export type PriorityNote = {
  id: string;
  name: string;
  column: string;
  size: Effort;
};

// Step 5's Answer (ADR-0002): every note with its box and Effort, and the Capacity
// as a 0-or-1-item list.
const store = createLocalStore<PriorityNote>("process:step-5:answer");
const capacityStore = createLocalStore<number>("process:step-5:capacity");
export const useCapacity = () => capacityStore.useStored()[0] ?? DEFAULT_CAPACITY;
const NEXT_SIZE: Record<Effort, Effort> = { S: "M", M: "L", L: "S" };

const levelOf = (column: string) => COLUMNS.find((c) => c.id === column)?.level;
const cellIds = new Set(COLUMNS.map((c) => c.id));

// Step 5's notes as they stand: exactly the ideas step 4 details (step 3's
// Sticky Notes), each in its saved box. Step 5 never adds or deletes one.
// Saved ones keep their box and order; new ones go to the tray. The text always
// comes from step 3. Step 6 reads the notes through this too, so an idea edited
// or deleted earlier reaches step 6 even before anything is dragged on step 5.
export function usePriorityNotes(): PriorityNote[] {
  const stored = store.useStored();
  const ideas = ideaNotes
    .useStored()
    .filter((n) => n.text.trim())
    .map((n) => ({ id: n.id, name: n.text.trim() }));
  const ideaById = new Map(ideas.map((n) => [n.id, n]));
  const storedIds = new Set(stored.map((n) => n.id));
  return [
    ...stored
      .filter((n) => ideaById.has(n.id))
      .map((n) => ({
        id: n.id,
        name: ideaById.get(n.id)!.name,
        column: cellIds.has(n.column) ? n.column : TRAY,
        size: n.size ?? "S",
      })),
    ...ideas
      .filter((n) => !storedIds.has(n.id))
      .map((n) => ({ id: n.id, name: n.name, column: TRAY, size: "S" as const })),
  ];
}

export function Step5Prioritise({ onDone }: { onDone?: () => void }) {
  const { finishStep } = useProcessProgress();
  const notes = usePriorityNotes();

  const unsorted = notes.filter((n) => n.column === TRAY).length;
  const canFinish = notes.length > 0 && unsorted === 0;

  const capacity = useCapacity();
  const used = sprintPoints(notes);
  // What is being typed, so that an emptied box does not snap back mid-edit.
  const [draft, setDraft] = useState<string>();
  const resize = (id: string) =>
    store.save(notes.map((n) => (n.id === id ? { ...n, size: NEXT_SIZE[n.size] } : n)));

  return (
    <section className="flex flex-col gap-5">
      <WelcomeTour
        tourKey={TOUR_KEY}
        highlights={notes.length ? TOUR_HIGHLIGHTS : EMPTY_TOUR_HIGHLIGHTS}
      />
      <StepHeader step={5} tourKey={TOUR_KEY}>
        <p>
          Drag each sticky note into a box. Rows say how much value it has. Columns say if it is in this sprint. Click a note's size to change it.
        </p>
      </StepHeader>

      {notes.length === 0 ? (
        <p
          data-tour="step-5-empty"
          className="rounded-2xl border-2 border-dashed border-outline/40 bg-muted/60 p-6 text-center text-sm text-muted-foreground"
        >
          No ideas yet. Write some in Step 3, then detail them in Step 4.
        </p>
      ) : (
        <div>
          <div data-tour="step-5-capacity" className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-2">
            <p
              data-testid="capacity"
              role="status"
              className={cn("font-heading text-lg font-bold", used > capacity && "text-destructive")}
            >
              Sprint Backlog: {used} of {capacity} effort points
              {used > capacity && ", too much, move something to the Product Backlog"}
            </p>
            <label className="flex items-center gap-2 text-sm font-semibold">
              Capacity
              <input
                type="number"
                min={0}
                value={draft ?? capacity}
                onChange={(event) => {
                  const { value } = event.target;
                  setDraft(value);
                  if (/^\d+$/.test(value)) capacityStore.save([Number(value)]);
                }}
                onBlur={() => setDraft(undefined)}
                className="h-10 w-20 rounded-xl border-2 border-outline bg-white px-3"
              />
            </label>
          </div>
          <div data-tour="step-5-grid">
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
                      {/* One element across both columns, so the tour can highlight it. */}
                      <div data-tour="step-5-when" className="col-span-2 -mb-2 grid grid-cols-2 gap-4 pt-2">
                        {WHEN.map((when) => (
                          <div key={when.id} className="flex flex-wrap items-baseline gap-x-2">
                            <h3 className="font-heading text-lg font-bold sm:text-2xl">{when.name}</h3>
                            <span className="text-sm text-muted-foreground">{when.hint}</span>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                  {cell.when === "now" && (
                    <div className="flex items-center pr-1">
                      <h3 className="w-14 font-heading text-lg font-bold sm:w-auto sm:text-2xl">{cell.level?.name}</h3>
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
                          <div className="flex flex-col items-end gap-2 sm:flex-row sm:items-start">
                            <p className="w-full min-w-0 text-sm font-semibold wrap-break-word whitespace-pre-line">{note.name}</p>
                            <button
                              {...noDrag}
                              data-tour="step-5-size"
                              type="button"
                              aria-label={`Effort ${note.size}, ${EFFORT_POINTS[note.size]} point${note.size === "S" ? "" : "s"}. Change it`}
                              onClick={() => resize(note.id)}
                              className="size-6 shrink-0 rounded-full border-2 border-outline bg-white text-xs font-bold"
                            >
                              {note.size}
                            </button>
                          </div>
                        </KanbanCard>
                      )}
                    </KanbanCards>
                  </KanbanBoard>
                </Fragment>
              )}
            </KanbanProvider>
          </div>
        </div>
      )}

      <div className="flex items-center justify-end gap-3">
        <span className="text-sm text-muted-foreground">
          {notes.length === 0
            ? "No ideas yet."
            : unsorted
              ? `${unsorted} note${unsorted === 1 ? "" : "s"} still not sorted.`
              : "Every note has a box."}
        </span>
        <Button
          type="button"
          disabled={!canFinish}
          data-tour="done-button"
          onClick={onDone ?? finishStep}
          className="h-10 rounded-xl border-2 border-outline px-6 font-bold shadow-hard-sm"
        >
          Done
        </Button>
      </div>
    </section>
  );
}
