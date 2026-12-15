"use client";

import { useState } from "react";
import { DoneButton } from "@/components/process/done-button";
import { ideaNotes } from "@/components/ideas-step";
import { PROCESS_STEPS } from "@/lib/process-steps";

// The same two Detail Questions for every idea.
const DETAIL_QUESTIONS = ["What is this?", "How does it solve the problem?"];

// Step 4 (Spotlight layout): one step 3 Sticky Note big, a chip per idea to switch, a Ghost Note per question.
export function DetailIdeasStep() {
  const notes = ideaNotes.useStored();
  const [pickedId, setPickedId] = useState<string>();
  // View state only: the first idea until a chip is clicked, or if the picked idea is gone.
  const idea = notes.find((n) => n.id === pickedId) ?? notes[0];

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
                {n.text.slice(0, 24)}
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
              {DETAIL_QUESTIONS.map((q) => (
                <div
                  key={q}
                  data-testid="ghost-note"
                  className="w-full max-w-sm rounded-sm border-2 border-dashed border-outline/60 bg-white/40 p-2 py-4 text-xs font-bold text-muted-foreground"
                >
                  {q}
                </div>
              ))}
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
