"use client";

import { Popover } from "@base-ui/react/popover";
import { Plus, X } from "lucide-react";
import Image from "next/image";
import { type FormEvent, type SyntheticEvent, useState } from "react";
import {
  KanbanBoard,
  KanbanCard,
  KanbanCards,
  KanbanHeader,
  KanbanProvider,
} from "@/components/kibo-ui/kanban";
import { problemStatement } from "@/components/defining-the-problem-step";
import { DETAIL_QUESTIONS } from "@/components/detail-ideas-step";
import { problemNotes, useChosenProblem } from "@/components/discovering-problems-step";
import { ideaNotes } from "@/components/ideas-step";
import { usePriorityNotes } from "@/components/steps/step-5-prioritise";
import { useProcessProgress } from "@/components/process/process-shell";
import { ReplayTourButton, WelcomeTour, type TourHighlight } from "@/components/process/welcome-tour";
import { Button } from "@/components/ui/button";
import { PrototypeSwitcher } from "@/components/prototype-switcher";
import { DefinitionOfDone, SCRUM_VARIANTS, SprintGoalBanner, useScrumVariant } from "@/components/scrum-prototype";
import { detailAnswers } from "@/lib/detail-answers";
import { createLocalStore } from "@/lib/local-store";
import { PROCESS_STEPS } from "@/lib/process-steps";
import { MEMES, memeById } from "@/lib/memes";
import { buildSummaryMarkdown, downloadMarkdown, summaryFileName } from "@/lib/summary-markdown";
import { cn } from "@/lib/utils";

// Same colours as the Priority Grid on step 5, so a note keeps its look.
const LEVELS = {
  high: { name: "High", note: "bg-note-2" },
  mid: { name: "Mid", note: "bg-note-1" },
  low: { name: "Low", note: "bg-note-3" },
} as const;
type Level = keyof typeof LEVELS;
const LEVEL_ORDER: Level[] = ["high", "mid", "low"];

// Owner Lanes take their colour from their position (ADR-0003).
const LANES = [
  "bg-note-1/25 border-lane-edge-1",
  "bg-note-2/25 border-lane-edge-2",
  "bg-note-3/25 border-lane-edge-3",
];
const TILT = ["-rotate-1", "rotate-1"];

const TRAY = "tray";

// Step 6's Welcome Tour (ADR-0004). It only looks and explains.
const TOUR_KEY = "step-6";
const TOUR_HIGHLIGHTS: TourHighlight[] = [
  {
    target: '[data-tour="step-6-title"]',
    title: "What you do here",
    content: "Give every Now idea from Step 5 an owner, and say how you feel about your work.",
  },
  {
    target: '[data-tour="add-person"]',
    title: "Add your team",
    content: "Type each person's name and click Add. Everyone gets their own lane.",
  },
  {
    target: '[data-tour="owner-lanes"]',
    title: "Drag each note to its owner",
    content: "Notes wait in Not taken yet, most important first. Drag each one into the lane of the person who will do it.",
  },
  {
    target: '[data-tour="owner-lanes"]',
    title: "Stick a meme on it",
    content:
      "A note in a lane gets a Feeling button. Its owner picks a meme to show how they feel. Worried notes show up under Talk about these.",
  },
  {
    target: '[data-tour="done-button"]',
    title: "When you're done",
    content: "Once everyone has their work, click Done. You get a summary file of every step.",
  },
];

type Person = { id: string; name: string };

type OwnedNote = {
  id: string;
  name: string;
  /** "tray", or the id of the Person whose Owner Lane holds it. */
  column: string;
  level: Level;
  /** The Feeling: a meme id. It counts only while the note stays with the
   * person who picked it (`feltIn`), so moving a note clears it. */
  feeling?: string;
  feltIn?: string;
};

const peopleStore = createLocalStore<Person>("process:step-6:people");
// Step 6's Answer: every Now note with its owner and Feeling (ADR-0002).
const store = createLocalStore<OwnedNote>("process:step-6:answer");

const levelOf = (column: string) => column.split("-")[1] as Level;
const feelingOf = (note: OwnedNote) =>
  note.column !== TRAY && note.feltIn === note.column ? memeById(note.feeling) : undefined;

// Keeps a click on the Feeling picker from starting a drag. Events from the
// popover's portal bubble through React to the card, so this wraps it all.
const stop = (event: SyntheticEvent) => event.stopPropagation();
const noDrag = {
  onMouseDown: stop,
  onTouchStart: stop,
  onPointerDown: stop,
  onKeyDown: stop,
};

export function Step6WhoDoesWhat({ onDone }: { onDone?: () => void }) {
  const { finishStep } = useProcessProgress();
  const fromStep5 = usePriorityNotes();
  const people = peopleStore.useStored();
  const stored = store.useStored();
  const [draft, setDraft] = useState("");
  // Every step's Answer, for the Summary File that Done downloads.
  const problems = problemNotes.useStored();
  const chosenProblem = useChosenProblem();
  const statement = problemStatement.useStored();
  const scrum = useScrumVariant() !== "now"; // PROTOTYPE (#50)
  const ideas = ideaNotes.useStored();
  const answers = detailAnswers.useStored();

  // Keep step 6 in line with step 5: only Now notes come in. Drop notes that
  // left Now, refresh names and levels, and add new ones to the tray.
  const nowNotes = fromStep5
    .filter((n) => n.column.startsWith("now-"))
    .sort((a, b) => LEVEL_ORDER.indexOf(levelOf(a.column)) - LEVEL_ORDER.indexOf(levelOf(b.column)));
  const laterNotes = fromStep5.filter((n) => n.column.startsWith("later-"));
  const nowById = new Map(nowNotes.map((n) => [n.id, n]));
  const storedIds = new Set(stored.map((n) => n.id));
  const personIds = new Set(people.map((p) => p.id));
  const notes: OwnedNote[] = [
    ...stored
      .filter((n) => nowById.has(n.id))
      .map((n) => {
        const source = nowById.get(n.id)!;
        const column = n.column === TRAY || personIds.has(n.column) ? n.column : TRAY;
        return { ...n, name: source.name, level: levelOf(source.column), column };
      }),
    ...nowNotes
      .filter((n) => !storedIds.has(n.id))
      .map((n) => ({ id: n.id, name: n.name, column: TRAY, level: levelOf(n.column) })),
  ];

  const columns = [{ id: TRAY, name: "Not taken yet" }, ...people];
  const nameOf = (id: string) => people.find((p) => p.id === id)?.name ?? "";

  function addPerson(event: FormEvent) {
    event.preventDefault();
    const name = draft.trim();
    if (!name) return;
    peopleStore.save([...people, { id: crypto.randomUUID(), name }]);
    setDraft("");
  }

  function removePerson(id: string) {
    store.save(notes.map((n) => (n.column === id ? { ...n, column: TRAY } : n)));
    peopleStore.save(people.filter((p) => p.id !== id));
  }

  function setFeeling(id: string, meme: string) {
    store.save(notes.map((n) => (n.id === id ? { ...n, feeling: meme, feltIn: n.column } : n)));
  }

  const untaken = notes.filter((n) => n.column === TRAY).length;
  const noFeeling = notes.filter((n) => n.column !== TRAY && !feelingOf(n)).length;
  const worries = notes.filter((n) => feelingOf(n)?.worry);
  const canFinish = people.length > 0 && notes.length > 0 && untaken === 0 && noFeeling === 0;
  const plural = (n: number) => `${n} note${n === 1 ? "" : "s"}`;
  const status =
    notes.length === 0
      ? "No work to share yet."
      : people.length === 0
        ? "Add a person to start."
        : untaken
          ? `${plural(untaken)} not taken yet.`
          : noFeeling
            ? `${plural(noFeeling)} still need${noFeeling === 1 ? "s" : ""} a feeling.`
            : "Everyone has their work. Done saves a summary of every step.";

  // Done on the last step downloads the Summary File, then hands on as usual.
  function finish() {
    const date = new Date();
    const markdown = buildSummaryMarkdown({
      date,
      problems,
      chosenProblemId: chosenProblem?.id,
      statement: statement[0],
      ideas,
      detailQuestions: DETAIL_QUESTIONS,
      detailAnswers: answers,
      priorities: fromStep5,
      people,
      owned: notes.map((n) => ({
        ...n,
        feeling: feelingOf(n)?.feeling,
        worry: feelingOf(n)?.worry,
      })),
    });
    downloadMarkdown(summaryFileName(date), markdown);
    (onDone ?? finishStep)();
  }

  return (
    <section className="flex flex-col gap-5">
      <WelcomeTour tourKey={TOUR_KEY} highlights={TOUR_HIGHLIGHTS} />
      <PrototypeSwitcher variants={SCRUM_VARIANTS} />
      <header>
        <p className="font-heading text-sm font-bold text-muted-foreground">Step 6</p>
        <div className="flex items-center gap-2">
          <h2 data-tour="step-6-title" className="font-heading text-3xl font-bold tracking-tight">
            {scrum ? "Sprint Planning: who does what" : PROCESS_STEPS[6].name}
          </h2>
          <ReplayTourButton tourKey={TOUR_KEY} />
        </div>
        <p className="text-sm text-muted-foreground">
          {scrum
            ? "Each person pulls Sprint Backlog items they will do. Stick a meme on to say how you feel. Then agree what “done” means."
            : "Drag each note to the person who will do it. Then stick a meme on it to show how you feel about it."}
        </p>
      </header>
      {scrum && <SprintGoalBanner fields={statement[0]} />}

      <div className="flex flex-wrap items-center gap-2">
        <form data-tour="add-person" onSubmit={addPerson} className="flex min-w-64 flex-1 gap-2">
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Add a person"
            className="h-10 flex-1 rounded-xl border-2 border-outline bg-white px-3 text-sm outline-none"
          />
          <Button
            type="submit"
            className="h-10 rounded-xl border-2 border-outline px-5 font-bold shadow-hard-sm"
          >
            Add
          </Button>
        </form>
        <ul className="flex flex-wrap gap-2">
          {people.map((person, i) => (
            <li
              key={person.id}
              className={cn(
                "flex items-center gap-1 rounded-full border-2 py-1 pr-1 pl-3 text-sm font-semibold",
                LANES[i % LANES.length],
              )}
            >
              {person.name}
              <button
                type="button"
                aria-label={`Remove ${person.name}`}
                onClick={() => removePerson(person.id)}
                className="rounded-full p-0.5 hover:bg-black/10"
              >
                <X className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      </div>

      {nowNotes.length === 0 ? (
        <p
          data-tour="owner-lanes"
          className="rounded-2xl border-2 border-dashed border-outline/40 bg-muted/60 p-6 text-center text-sm text-muted-foreground"
        >
          No Now notes yet. Go back to Step 5 and put some notes in a Now box.
        </p>
      ) : (
        <div data-tour="owner-lanes">
          <KanbanProvider
            columns={columns}
            data={notes}
            onDataChange={store.save}
            className="grid-flow-row grid-cols-[repeat(auto-fill,minmax(14rem,1fr))]"
          >
            {(column) => {
              const lane = people.findIndex((p) => p.id === column.id);
              return (
                <KanbanBoard
                  key={column.id}
                  id={column.id}
                  className={cn(
                    "min-h-40 divide-y-0 rounded-2xl border-2 shadow-none",
                    column.id === TRAY
                      ? "col-span-full min-h-24 border-dashed border-outline/40 bg-muted/60"
                      : LANES[lane % LANES.length],
                  )}
                >
                  <KanbanHeader className="font-heading text-lg font-bold">
                    {column.name}{" "}
                    <span className="ml-1 rounded-full bg-muted px-2 py-0.5 font-sans text-xs">
                      {notes.filter((n) => n.column === column.id).length}
                    </span>
                  </KanbanHeader>
                  <KanbanCards<OwnedNote>
                    id={column.id}
                    className={column.id === TRAY ? "flex-row flex-wrap" : undefined}
                  >
                    {(note) => (
                      <KanbanCard
                        key={note.id}
                        {...note}
                        className={cn(
                          "rounded-sm border-2 border-outline shadow-hard ring-0",
                          LEVELS[note.level].note,
                          TILT[note.name.length % TILT.length],
                          column.id === TRAY && "w-48",
                        )}
                      >
                        <span className="w-fit rounded-full border border-outline/40 bg-white/70 px-2 text-[10px] font-bold uppercase tracking-wide">
                          {LEVELS[note.level].name}
                        </span>
                        <p className="text-sm font-semibold whitespace-pre-line">{note.name}</p>
                        {note.column !== TRAY && (
                          <FeelingPicker
                            note={note}
                            onPick={(meme) => setFeeling(note.id, meme)}
                          />
                        )}
                      </KanbanCard>
                    )}
                  </KanbanCards>
                </KanbanBoard>
              );
            }}
          </KanbanProvider>
        </div>
      )}

      {laterNotes.length > 0 && (
        <details className="rounded-2xl border-2 border-dashed border-outline/30 px-4 py-3 text-sm">
          <summary className="cursor-pointer font-heading text-lg font-bold">
            Not this sprint ({laterNotes.length})
          </summary>
          <ul className="mt-2 flex flex-wrap gap-2">
            {laterNotes.map((n) => (
              <li key={n.id} className="rounded-sm border border-outline/30 bg-white/60 px-2 py-1">
                {n.name}
              </li>
            ))}
          </ul>
        </details>
      )}

      {worries.length > 0 && (
        <section className="rounded-2xl border-2 border-outline bg-white p-4 shadow-hard-sm">
          <h3 className="font-heading text-xl font-bold">Talk about these</h3>
          <p className="text-sm text-muted-foreground">
            Someone is not sure about this work. Ask what they need before you start.
          </p>
          <ul className="mt-3 flex flex-col gap-2">
            {worries.map((n) => {
              const meme = feelingOf(n)!;
              return (
                <li key={n.id} className="flex items-center gap-3 text-sm">
                  <Image
                    src={meme.src}
                    alt={meme.label}
                    width={32}
                    height={32}
                    className="size-8 rounded-lg border-2 border-outline"
                  />
                  <span>
                    <b>{nameOf(n.column)}:</b> {n.name}{" "}
                    <span className="text-muted-foreground">({meme.feeling})</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {scrum && <DefinitionOfDone />}

      <div className="flex items-center justify-end gap-3">
        <span className="text-sm text-muted-foreground">{status}</span>
        <Button
          type="button"
          disabled={!canFinish}
          data-tour="done-button"
          onClick={finish}
          className="h-10 rounded-xl border-2 border-outline px-6 font-bold shadow-hard-sm"
        >
          Done
        </Button>
      </div>
    </section>
  );
}

function FeelingPicker({ note, onPick }: { note: OwnedNote; onPick: (meme: string) => void }) {
  const [open, setOpen] = useState(false);
  const chosen = feelingOf(note);

  return (
    <div {...noDrag} className="-mt-2 flex justify-end">
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger
          aria-label={chosen ? `Feeling: ${chosen.feeling}. Change it` : "Pick a feeling"}
          className={cn(
            "flex items-center justify-center overflow-hidden border-2 border-outline bg-white shadow-hard-sm transition-transform hover:scale-110",
            chosen ? "size-12 rotate-6 rounded-xl" : "h-8 gap-1 rounded-full px-2 text-xs font-bold",
          )}
        >
          {chosen ? (
            <Image src={chosen.src} alt={chosen.label} width={48} height={48} />
          ) : (
            <>
              <Plus className="size-3.5" /> Feeling
            </>
          )}
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner sideOffset={8} className="z-50">
            <Popover.Popup className="rounded-2xl border-2 border-outline bg-white p-3 shadow-hard">
              <Popover.Title className="mb-2 font-heading text-sm font-bold">
                How do you feel about it?
              </Popover.Title>
              <div className="grid grid-cols-2 gap-2">
                {MEMES.map((meme) => (
                  <button
                    key={meme.id}
                    type="button"
                    onClick={() => {
                      onPick(meme.id);
                      setOpen(false);
                    }}
                    className={cn(
                      "flex w-24 flex-col items-center gap-1 rounded-xl border-2 p-2 text-xs font-semibold hover:bg-muted",
                      chosen?.id === meme.id ? "border-outline bg-muted" : "border-transparent",
                    )}
                  >
                    <Image
                      src={meme.src}
                      alt=""
                      width={56}
                      height={56}
                      className="size-14 rounded-lg"
                    />
                    {meme.feeling}
                  </button>
                ))}
              </div>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </div>
  );
}
