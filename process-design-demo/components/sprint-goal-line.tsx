"use client";

import { sprintGoal } from "@/components/defining-the-problem-step";
import { sprintGoalSentence } from "@/lib/sprint-goal";

// Step 2's Sprint Goal as one sentence, always the current Answer; "" when step 2 is blank.
export function useSprintGoalSentence() {
  const [fields] = sprintGoal.useStored();
  return fields ? sprintGoalSentence(fields) : "";
}

// The Sprint Goal, read-only. Nothing at all when step 2 is blank. `name` is its test id
// and tour target: step 2's preview has its own, as a page you left stays in the DOM, hidden.
export function SprintGoalLine({ name = "sprint-goal" }: { name?: string }) {
  const sentence = useSprintGoalSentence();
  if (!sentence) return null;
  return (
    <div
      data-testid={name}
      data-tour={name}
      className="max-w-full rounded-xl border-2 border-outline bg-note-1 px-3 py-2 shadow-hard-sm"
    >
      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Sprint Goal</p>
      <p className="font-heading text-lg font-bold">{sentence}.</p>
    </div>
  );
}
