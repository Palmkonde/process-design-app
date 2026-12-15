"use client";

import { Fragment, useState } from "react";
import { PrototypeSwitcher } from "@/components/prototype-switcher";
import { useScrumVariant } from "@/components/scrum-prototype";
import {
  KanbanBoard,
  KanbanCard,
  KanbanCards,
  KanbanHeader,
  KanbanProvider,
} from "@/components/kibo-ui/kanban";
import { useProcessProgress } from "@/components/process/process-shell";
import { ReplayTourButton, WelcomeTour, type TourHighlight } from "@/components/process/welcome-tour";
import { Button } from "@/components/ui/button";
import { ideaNotes } from "@/components/ideas-step";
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

// PROTOTYPE (#50): what the same grid says in each variant.
const STEP_5_VARIANTS = { now: "today", scrum: "Scrum: MoSCoW", "value-effort": "Scrum: value + effort" };
type Labels = { title?: string; intro: string; when: Record<"now" | "later", [string, string]>; levels: Record<string, string> };
const BACKLOGS: Labels["when"] = {
  now: ["Sprint Backlog", "we commit to these this sprint"],
  later: ["Product Backlog", "stays in the backlog for later"],
};
const STEP_5_LABELS: Record<string, Labels> = {
  now: {
    intro: "Drag each sticky note into a box. Rows say how important. Columns say when.",
    when: { now: ["Now", "do these this sprint"], later: ["Later", "after this sprint"] },
    levels: { high: "High", mid: "Mid", low: "Low" },
  },
  scrum: {
    title: "Order the Product Backlog",
    intro: "Drag each user story into a box. Must-haves for the Sprint Goal go in the Sprint Backlog.",
    when: BACKLOGS,
    levels: { high: "Must", mid: "Should", low: "Could" },
  },
  "value-effort": {
    title: "Order the Product Backlog",
    intro: "Rows say how much value. Click a note's effort to size it. Only pull in what the team can finish this sprint.",
    when: BACKLOGS,
    levels: { high: "High value", mid: "Mid value", low: "Low value" },
  },
};

type Cell = { id: string; name: string; when?: string; level?: (typeof LEVELS)[number] };

// The tray comes first and spans the grid; then row by row: High Now/Later,
// Mid Now/Later, Low Now/Later. Ids stay "<when>-<level>" so saved notes keep their box.
const COLUMNS: Cell[] = [
  { id: TRAY, name: "Not sorted yet" },
  ...LEVELS.flatMap((level) =>
    WHEN.map((when) => ({ id: `${when.id}-${level.id}`, name: when.name, when: when.id, level })),
  ),
];

// Step 5's Welcome Tour (ADR-0004). It only looks and explains.
const TOUR_KEY = "step-5";
const TOUR_HIGHLIGHTS: TourHighlight[] = [
  {
    target: '[data-tour="step-5-title"]',
    title: "What you do here",
    content: "Sort the ideas from Step 4: how important each one is, and whether to do it now or later.",
  },
  {
    target: '[data-tour="step-5-tray"]',
    title: "Ideas wait here",
    content: "Every idea from Step 4 starts in Not sorted yet. Drag each one into a box below.",
  },
  {
    target: '[data-tour="step-5-when"]',
    title: "Columns say when",
    content: "Now means this sprint. Later means after it.",
  },
  {
    target: '[data-tour="step-5-levels"]',
    title: "Rows say how important",
    content: "High at the top, then Mid, then Low.",
  },
  {
    target: '[data-tour="done-button"]',
    title: "When you're done",
    content: "Once every idea has a box, click Done. The Now ideas go on to Step 6.",
  },
];

// With no ideas yet there is no grid, so the tour points at the empty panel instead.
const EMPTY_TOUR_HIGHLIGHTS: TourHighlight[] = [
  TOUR_HIGHLIGHTS[0],
  {
    target: '[data-tour="step-5-empty"]',
    title: "No ideas yet",
    content: "The ideas come from Steps 3 and 4. Once there are some, you sort them here.",
  },
  TOUR_HIGHLIGHTS[TOUR_HIGHLIGHTS.length - 1],
];

export type PriorityNote = {
  id: string;
  name: string;
  column: string;
};

// Step 5's Answer: every note with the cell it sits in (ADR-0002).
const store = createLocalStore<PriorityNote>("process:step-5:answer");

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
      })),
    ...ideas
      .filter((n) => !storedIds.has(n.id))
      .map((n) => ({ id: n.id, name: n.name, column: TRAY })),
  ];
}

export function Step5Prioritise({ onDone }: { onDone?: () => void }) {
  const { finishStep } = useProcessProgress();
  const notes = usePriorityNotes();

  const unsorted = notes.filter((n) => n.column === TRAY).length;
  const canFinish = notes.length > 0 && unsorted === 0;

  // PROTOTYPE (#50): Scrum wording on the same grid. Ids stay "<when>-<level>", so step 6 still works.
  const variant = useScrumVariant();
  const labels = STEP_5_LABELS[variant] ?? STEP_5_LABELS.scrum;
  const [sizes, setSizes] = useState<Record<string, number>>({}); // effort points, in memory only
  const sizeOf = (id: string) => sizes[id] ?? 1;
  const sprintPoints = notes.filter((n) => n.column.startsWith("now-")).reduce((sum, n) => sum + sizeOf(n.id), 0);
  const [capacity, setCapacity] = useState(8);

  return (
    <section className="flex flex-col gap-5">
      <WelcomeTour
        tourKey={TOUR_KEY}
        highlights={notes.length ? TOUR_HIGHLIGHTS : EMPTY_TOUR_HIGHLIGHTS}
      />
      <PrototypeSwitcher variants={STEP_5_VARIANTS} />
      <header>
        <p className="font-heading text-sm font-bold text-muted-foreground">Step 5</p>
        <div className="flex items-center gap-2">
          <h2 data-tour="step-5-title" className="font-heading text-3xl font-bold tracking-tight">
            {labels.title ?? PROCESS_STEPS[5].name}
          </h2>
          <ReplayTourButton tourKey={TOUR_KEY} />
        </div>
        <p className="text-sm text-muted-foreground">{labels.intro}</p>
        {variant === "value-effort" && (
          <p
            className={cn(
              "mt-2 inline-flex items-center gap-2 rounded-full border-2 border-outline px-3 py-1 text-sm font-bold",
              sprintPoints > capacity ? "bg-red-200" : "bg-white",
            )}
          >
            Sprint Backlog: {sprintPoints} of
            <input
              type="number"
              min={1}
              value={capacity}
              onChange={(e) => setCapacity(Number(e.target.value))}
              aria-label="Team capacity in effort points"
              className="w-12 rounded border border-outline px-1"
            />
            effort points the team can do this sprint
            {sprintPoints > capacity && " — too much! Move something to Later."}
          </p>
        )}
      </header>

      {notes.length === 0 ? (
        <p
          data-tour="step-5-empty"
          className="rounded-2xl border-2 border-dashed border-outline/40 bg-muted/60 p-6 text-center text-sm text-muted-foreground"
        >
          No ideas yet. Write some in Step 3, then detail them in Step 4.
        </p>
      ) : (
        <div>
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
                        <div key={when.id} className="flex items-baseline gap-2">
                          <h3 className="font-heading text-2xl font-bold">{labels.when[when.id][0]}</h3>
                          <span className="text-sm text-muted-foreground">{labels.when[when.id][1]}</span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
                {cell.when === "now" && (
                  <div
                    data-tour={cell.level?.id === "high" ? "step-5-levels" : undefined}
                    className="flex items-center pr-1"
                  >
                    <h3 className="font-heading text-2xl font-bold">{cell.level && labels.levels[cell.level.id]}</h3>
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
                  <KanbanHeader
                    data-tour={cell.id === TRAY ? "step-5-tray" : undefined}
                    className="font-heading text-lg font-bold"
                  >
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
                        <p className="text-sm font-semibold whitespace-pre-line">{note.name}</p>
                        {variant === "value-effort" && (
                          <button
                            type="button"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={() => setSizes({ ...sizes, [note.id]: (sizeOf(note.id) % 3) + 1 })}
                            title="Effort: click to change"
                            className="mt-1 rounded-full border border-outline bg-white px-2 text-xs font-bold"
                          >
                            Effort {["S", "M", "L"][sizeOf(note.id) - 1]} · {sizeOf(note.id)} pt
                          </button>
                        )}
                      </KanbanCard>
                    )}
                  </KanbanCards>
                </KanbanBoard>
              </Fragment>
            )}
          </KanbanProvider>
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
