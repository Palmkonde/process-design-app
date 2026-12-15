"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { DoneButton } from "@/components/process/done-button";
import { ideaNotes } from "@/components/ideas-step";
import { createLocalStore } from "@/lib/local-store";
import { PROCESS_STEPS } from "@/lib/process-steps";

// The same two Detail Questions for every idea.
const DETAIL_QUESTIONS = ["What is this?", "How does it solve the problem?"];
const ANSWER_COLOURS = ["bg-note-2 rotate-1", "bg-note-3 -rotate-1"];

// A written Ghost Note: its idea (by id), its Detail Question (by position) and the text.
export type DetailAnswer = { ideaId: string; question: number; text: string };

// Step 4's Answer: later steps read the written notes with `detailAnswers.useStored()`.
// Kept apart from step 3's notes and the Sprint Board's (ADR-0002).
export const detailAnswers = createLocalStore<DetailAnswer>("process-step-4:answers");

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
    DETAIL_QUESTIONS.filter((_, q) => find(ideaId, q)?.text.trim()).length;
  const edit = (question: number, text: string) =>
    detailAnswers.save(
      answers.map((a) => (a.ideaId === idea.id && a.question === question ? { ...a, text } : a)),
    );
  const remove = (question: number) =>
    detailAnswers.save(answers.filter((a) => !(a.ideaId === idea.id && a.question === question)));

  return (
    <div className="flex flex-col items-start gap-4">
      <h2 className="font-heading text-2xl font-bold">{PROCESS_STEPS[4].name}</h2>
      {idea ? (
        <>
          <div className="flex flex-wrap gap-2">
            {notes.map((n) => (
              <button
                key={n.id}
                type="button"
                data-testid="idea-chip"
                aria-current={n.id === idea.id}
                onClick={() => setPickedId(n.id)}
                className={`rounded-full border-2 border-outline px-3 py-1 text-sm font-semibold ${n.id === idea.id ? "bg-note-1 shadow-hard-sm" : "bg-white/60"}`}
              >
                {n.text.slice(0, 24)} · {written(n.id)}/{DETAIL_QUESTIONS.length}
              </button>
            ))}
          </div>
          <div className="flex min-h-[24rem] w-full items-center gap-10 rounded-2xl border-2 border-dashed border-outline bg-white/50 p-8">
            <div
              data-testid="big-note"
              className="w-72 shrink-0 -rotate-2 rounded-sm border-2 border-outline bg-note-1 p-5 text-xl font-bold whitespace-pre-line shadow-hard"
            >
              {idea.text}
            </div>
            <div className="flex flex-1 flex-col gap-4">
              {DETAIL_QUESTIONS.map((q, i) => {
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
        <p>Write some ideas in step 3 first.</p>
      )}
      <DoneButton />
    </div>
  );
}
