"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { DoneButton } from "@/components/process/done-button";
import { ideaNotes } from "@/components/ideas-step";
import { detailAnswers } from "@/lib/detail-answers";
import { PROCESS_STEPS } from "@/lib/process-steps";
import { ReplayTourButton, WelcomeTour, type TourHighlight } from "@/components/process/welcome-tour";
import { problemStatement } from "@/components/defining-the-problem-step";
import { PrototypeSwitcher } from "@/components/prototype-switcher";
import { SCRUM_VARIANTS, SprintGoalBanner, useScrumVariant } from "@/components/scrum-prototype";

const TOUR_KEY = "step-4";
const MISSION_HIGHLIGHT: TourHighlight = {
  target: '[data-tour="mission"]',
  title: "Your mission",
  content: "Pick an idea and talk it through with your team, one question at a time. Writing the answers down is optional.",
};
const DONE_HIGHLIGHT: TourHighlight = {
  target: '[data-tour="done-button"]',
  title: "Ready to move on?",
  content: "Click Done whenever you like. No need to answer everything.",
};
const TOUR_HIGHLIGHTS: TourHighlight[] = [
  MISSION_HIGHLIGHT,
  {
    target: '[data-tour="idea-chips"]',
    title: "Your ideas",
    content: "Each chip is an idea from step 3. Click one to work on it.",
  },
  {
    target: '[data-tour="ghost-notes"]',
    title: "Ghost Notes",
    content: "Each note holds a question, like \"What is this?\". Click one to answer it. Totally optional.",
  },
  DONE_HIGHLIGHT,
];
// With no ideas carried in there are no chips or Ghost Notes to point at.
const EMPTY_TOUR_HIGHLIGHTS: TourHighlight[] = [
  MISSION_HIGHLIGHT,
  {
    target: '[data-tour="no-ideas"]',
    title: "Nothing here yet",
    content: "Go back to step 3 and write an idea first.",
  },
  DONE_HIGHLIGHT,
];

// The same two Detail Questions for every idea.
export const DETAIL_QUESTIONS = ["What is this?", "How does it solve the problem?"];
// PROTOTYPE (#50): each idea written as a user story. Indexes 0 and 1 line up with the
// questions above so saved answers carry over; "As a" is new and shown first.
const SCRUM_QUESTIONS = ["I want… (what is it?)", "so that… (how does it help reach the Sprint Goal?)", "As a… (who is it for?)"];
const SCRUM_ORDER = [2, 0, 1];
const ANSWER_COLOURS = ["bg-note-2 rotate-1", "bg-note-3 -rotate-1"];

// Step 4 (Spotlight layout): one step 3 Sticky Note big, a chip per idea to switch, a Ghost Note per question.
export function DetailIdeasStep() {
  const notes = ideaNotes.useStored();
  const answers = detailAnswers.useStored();
  const [pickedId, setPickedId] = useState<string>();
  // View state only: the first idea until a chip is clicked, or if the picked idea is gone.
  const idea = notes.find((n) => n.id === pickedId) ?? notes[0];

  const find = (ideaId: string, question: number) =>
    answers.find((a) => a.ideaId === ideaId && a.question === question);
  const scrum = useScrumVariant() !== "now";
  const questions = scrum ? SCRUM_QUESTIONS : DETAIL_QUESTIONS;
  const order = scrum ? SCRUM_ORDER : [0, 1];
  const statement = problemStatement.useStored();
  const story = (ideaId: string) => {
    const t = (q: number) => find(ideaId, q)?.text.trim();
    return [t(2) && `As a ${t(2)}`, t(0) && `I want ${t(0)}`, t(1) && `so that ${t(1)}`].filter(Boolean).join(", ");
  };
  const written = (ideaId: string) =>
    questions.filter((_, q) => find(ideaId, q)?.text.trim()).length;
  const edit = (question: number, text: string) =>
    detailAnswers.save(
      answers.map((a) => (a.ideaId === idea.id && a.question === question ? { ...a, text } : a)),
    );
  const remove = (question: number) =>
    detailAnswers.save(answers.filter((a) => !(a.ideaId === idea.id && a.question === question)));

  return (
    <div className="flex flex-col items-start gap-4">
      <WelcomeTour tourKey={TOUR_KEY} highlights={idea ? TOUR_HIGHLIGHTS : EMPTY_TOUR_HIGHLIGHTS} />
      <PrototypeSwitcher variants={SCRUM_VARIANTS} />
      <div className="flex items-center gap-2">
        <h2 className="font-heading text-2xl font-bold">{scrum ? "Write the Product Backlog" : PROCESS_STEPS[4].name}</h2>
        <ReplayTourButton tourKey={TOUR_KEY} />
      </div>
      {scrum ? (
        <>
          <SprintGoalBanner fields={statement[0]} />
          <p data-tour="mission" className="font-semibold text-muted-foreground">
            Mission: turn each idea into a user story for the Product Backlog.
            <br />
            Fill in who it's for, what they want, and why it helps reach the Sprint Goal.
          </p>
        </>
      ) : (
      <p data-testid="mission" data-tour="mission" className="font-semibold text-muted-foreground">
        Mission: talk each idea through with your team.
        <br />
        Open its Ghost Notes and discuss the two questions.
        <br />
        Writing is optional.
      </p>
      )}
      {idea ? (
        <>
          <div data-tour="idea-chips" className="flex flex-wrap gap-2">
            {notes.map((n) => (
              <button
                key={n.id}
                type="button"
                data-testid="idea-chip"
                aria-current={n.id === idea.id}
                onClick={() => setPickedId(n.id)}
                className={`rounded-full border-2 border-outline px-3 py-1 text-sm font-semibold ${n.id === idea.id ? "bg-note-1 shadow-hard-sm" : "bg-white/60"}`}
              >
                {n.text.slice(0, 24)} · {written(n.id)}/{questions.length}
              </button>
            ))}
          </div>
          <div className="flex min-h-[24rem] w-full items-center gap-10 rounded-2xl border-2 border-dashed border-outline bg-white/50 p-8">
            <div
              data-testid="big-note"
              className="w-72 shrink-0 -rotate-2 rounded-sm border-2 border-outline bg-note-1 p-5 text-xl font-bold whitespace-pre-line shadow-hard"
            >
              {idea.text}
              {scrum && story(idea.id) && (
                <p className="mt-3 border-t-2 border-outline/30 pt-2 text-sm font-semibold italic">
                  {story(idea.id)}.
                </p>
              )}
            </div>
            <div data-tour="ghost-notes" className="flex flex-1 flex-col gap-4">
              {order.map((i) => {
                const q = questions[i];
                const a = find(idea.id, i);
                return a ? (
                  <div
                    key={q}
                    className={`relative flex w-full max-w-sm flex-col gap-1 rounded-sm border-2 border-outline p-2 shadow-hard ${ANSWER_COLOURS[i]}`}
                  >
                    <button
                      type="button"
                      aria-label="Delete answer"
                      onClick={() => remove(i)}
                      className="absolute top-1 right-1"
                    >
                      <X className="size-4" />
                    </button>
                    <span className="pr-5 text-xs font-bold text-muted-foreground">{q}</span>
                    <textarea
                      aria-label={q}
                      autoFocus={a.text === ""}
                      value={a.text}
                      onChange={(e) => edit(i, e.target.value)}
                      onBlur={() => a.text.trim() === "" && remove(i)}
                      className="field-sizing-content min-h-12 w-full resize-none bg-transparent text-sm font-semibold outline-none"
                    />
                  </div>
                ) : (
                  <button
                    key={q}
                    type="button"
                    data-testid="ghost-note"
                    onClick={() => detailAnswers.save([...answers, { ideaId: idea.id, question: i, text: "" }])}
                    className="flex w-full max-w-sm flex-col items-start gap-1 rounded-sm border-2 border-dashed border-outline/60 bg-white/40 p-2 py-4 text-left text-muted-foreground transition hover:border-outline hover:bg-white/70"
                  >
                    <span className="text-xs font-bold">{q}</span>
                    <span className="text-xs">Click to write</span>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      ) : (
        <p data-tour="no-ideas">Write some ideas in step 3 first.</p>
      )}
      <DoneButton />
    </div>
  );
}
