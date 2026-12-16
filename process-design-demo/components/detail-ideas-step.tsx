"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { DoneButton } from "@/components/process/done-button";
import { StepHeader } from "@/components/process/step-header";
import { ideaNotes } from "@/components/ideas-step";
import { DETAIL_QUESTIONS, detailAnswers, userStorySentence } from "@/lib/detail-answers";
import { SprintGoalLine } from "@/components/sprint-goal-line";
import { WelcomeTour, type TourHighlight } from "@/components/process/welcome-tour";

const TOUR_KEY = "step-4";
const STORY_HIGHLIGHT: TourHighlight = {
  target: '[data-tour="mission"]',
  source: "Used with Scrum",
  title: "User stories",
  content: "A user story says who wants something and why: “As a…, I want…, so that…”. It keeps each idea about real people.",
};
const BACKLOG_HIGHLIGHT: TourHighlight = {
  target: '[data-tour="done-button"]',
  source: "Scrum",
  title: "Your Product Backlog",
  content: "All your stories together are the Product Backlog: the team's list of possible work. Step 5 puts it in order.",
};
const TOUR_HIGHLIGHTS: TourHighlight[] = [
  STORY_HIGHLIGHT,
  {
    target: '[data-tour="idea-chips"]',
    title: "Your ideas",
    content: "Each chip is an idea from step 3. Click one to write its story.",
  },
  {
    target: '[data-tour="ghost-notes"]',
    title: "Three parts",
    content: "Click a dashed note to write that part. The “so that” should help reach your Sprint Goal.",
  },
  BACKLOG_HIGHLIGHT,
];
// With no ideas carried in there are no chips or Ghost Notes to point at.
const EMPTY_TOUR_HIGHLIGHTS: TourHighlight[] = [
  STORY_HIGHLIGHT,
  {
    target: '[data-tour="no-ideas"]',
    title: "Nothing here yet",
    content: "Write some ideas in step 3 first, then come back.",
  },
  BACKLOG_HIGHLIGHT,
];

// By saved question id, so an old answer keeps its colour.
const ANSWER_COLOURS = ["bg-note-2 rotate-1", "bg-note-3 -rotate-1", "bg-note-1 -rotate-1"];

// Step 4 (Spotlight layout): one step 3 Sticky Note big, a chip per idea to switch, a Ghost Note per question.
export function DetailIdeasStep() {
  const notes = ideaNotes.useStored();
  const answers = detailAnswers.useStored();
  const [pickedId, setPickedId] = useState<string>();
  // View state only: the first idea until a chip is clicked, or if the picked idea is gone.
  const idea = notes.find((n) => n.id === pickedId) ?? notes[0];

  const find = (ideaId: string, question: number) =>
    answers.find((a) => a.ideaId === ideaId && a.question === question);
  const written = (ideaId: string) =>
    DETAIL_QUESTIONS.filter((q) => find(ideaId, q.id)?.text.trim()).length;
  const story = idea ? userStorySentence(answers, idea.id) : "";
  const edit = (question: number, text: string) =>
    detailAnswers.save(
      answers.map((a) => (a.ideaId === idea.id && a.question === question ? { ...a, text } : a)),
    );
  const remove = (question: number) =>
    detailAnswers.save(answers.filter((a) => !(a.ideaId === idea.id && a.question === question)));

  return (
    <div className="flex flex-col items-start gap-4">
      <WelcomeTour tourKey={TOUR_KEY} highlights={idea ? TOUR_HIGHLIGHTS : EMPTY_TOUR_HIGHLIGHTS} />
      <StepHeader step={4} tourKey={TOUR_KEY}>
        <p data-testid="mission" data-tour="mission">
          Mission: write each idea as a user story with your team.
          <br />
          Open its dashed notes and discuss who it is for, what it is and how it helps reach the Sprint Goal.
          <br />
          Writing is optional.
        </p>
      </StepHeader>
      <SprintGoalLine />
      {idea ? (
        <>
          <div data-tour="idea-chips" className="flex flex-wrap gap-2">
            {notes.map((n) => (
              <button
                key={n.id}
                type="button"
                data-testid="idea-chip"
                aria-current={n.id === idea.id}
                title={n.text}
                onClick={() => setPickedId(n.id)}
                className={`flex max-w-full rounded-full border-2 border-outline px-3 py-1 text-sm font-semibold ${n.id === idea.id ? "bg-note-1 shadow-hard-sm" : "bg-white/60"}`}
              >
                <span className="max-w-48 truncate">{n.text}</span>
                <span className="shrink-0 whitespace-pre">
                  {" "}· {written(n.id)}/{DETAIL_QUESTIONS.length}
                </span>
              </button>
            ))}
          </div>
          <div className="flex min-h-[24rem] w-full flex-col items-start gap-6 rounded-2xl border-2 border-dashed border-outline bg-white/50 p-4 sm:flex-row sm:items-center sm:gap-10 sm:p-8">
            <div
              data-testid="big-note"
              className="w-full max-w-72 shrink-0 -rotate-2 sm:w-72 rounded-sm border-2 border-outline bg-note-1 p-5 text-xl font-bold whitespace-pre-line shadow-hard"
            >
              {idea.text}
              {story && (
                <p data-testid="story" className="mt-3 border-t-2 border-outline/30 pt-3 text-sm whitespace-normal">
                  {story}.
                </p>
              )}
            </div>
            <div data-tour="ghost-notes" className="flex w-full flex-col gap-4 sm:w-auto sm:flex-1">
              {DETAIL_QUESTIONS.map(({ id, label: q }) => {
                const a = find(idea.id, id);
                return a ? (
                  <div
                    key={q}
                    className={`relative flex w-full max-w-sm flex-col gap-1 rounded-sm border-2 border-outline p-2 shadow-hard ${ANSWER_COLOURS[id]}`}
                  >
                    <button
                      type="button"
                      aria-label="Delete answer"
                      onClick={() => remove(id)}
                      className="absolute top-1 right-1"
                    >
                      <X className="size-4" />
                    </button>
                    <span className="pr-5 text-xs font-bold text-muted-foreground">{q}</span>
                    <textarea
                      aria-label={q}
                      autoFocus={a.text === ""}
                      value={a.text}
                      onChange={(e) => edit(id, e.target.value)}
                      onBlur={() => a.text.trim() === "" && remove(id)}
                      className="field-sizing-content min-h-12 w-full resize-none bg-transparent text-sm font-semibold outline-none"
                    />
                  </div>
                ) : (
                  <button
                    key={q}
                    type="button"
                    data-testid="ghost-note"
                    onClick={() => detailAnswers.save([...answers, { ideaId: idea.id, question: id, text: "" }])}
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
