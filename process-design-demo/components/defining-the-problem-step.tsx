"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useChosenProblem } from "@/components/discovering-problems-step";
import { createLocalStore } from "@/lib/local-store";
import { SprintGoalLine } from "@/components/sprint-goal-line";
import type { SprintGoalFields } from "@/lib/sprint-goal";
import { useProcessProgress } from "@/components/process/process-shell";
import { StepHeader } from "@/components/process/step-header";
import { WelcomeTour, type TourHighlight } from "@/components/process/welcome-tour";

// Step 2's Answer: a single record, stored as a 0-or-1-item list so it can
// reuse createLocalStore as-is (ADR-0002).
export const sprintGoal = createLocalStore<SprintGoalFields>("process-step-2:problem-statement");

const EMPTY: SprintGoalFields = { action: "", audience: "", goal: "" };

const BOXES = [
  { key: "audience" as const, title: "By the end of this sprint,", subtitle: "Who", description: "Who this is for, specifically." },
  { key: "action" as const, title: "can", subtitle: "What", description: "What they will be able to do." },
  { key: "goal" as const, title: "so that", subtitle: "Why", description: "What changes for them if this works." },
];

const TOUR_KEY = "step-2";
const TOUR_HIGHLIGHTS: TourHighlight[] = [
  {
    target: '[data-tour="boxes"]',
    placement: "top",
    source: "Scrum",
    title: "Sprint Goal",
    content: "A Sprint Goal is the one thing your team wants to achieve this sprint. It keeps everyone pulling in the same direction.",
  },
  {
    target: '[data-tour="chosen-problem"]',
    title: "Your problem",
    content: "This is the problem you picked in step 1. Your goal should help fix it.",
  },
  {
    target: '[data-tour="box-audience"]',
    title: "Fill in the sentence",
    content: "Say who gets helped, what they can do, and why it matters. Example: new staff can find answers in one place, so that they settle in faster.",
  },
  {
    target: '[data-tour="boxes"]',
    placement: "top",
    source: "Scrum",
    title: "Why set it now?",
    content: "In Scrum the goal is usually set when planning the sprint. We set it early so every idea after this aims at it.",
  },
  {
    target: '[data-tour="done-button"]',
    title: "What happens next",
    content: "Steps 3, 4 and 6 show your goal, so the whole team keeps it in sight.",
  },
];

export function DefiningTheProblemStep() {
  const { finishStep } = useProcessProgress();
  const chosen = useChosenProblem();
  const saved = sprintGoal.useStored();
  const fields = saved[0] ?? EMPTY;

  const update = (key: keyof SprintGoalFields, value: string) =>
    sprintGoal.save([{ ...fields, [key]: value }]);

  const hasAnswer = Object.values(fields).some((v) => v.trim());

  return (
    <div className="flex flex-col gap-6">
      <WelcomeTour tourKey={TOUR_KEY} highlights={TOUR_HIGHLIGHTS} />
      <StepHeader step={2} tourKey={TOUR_KEY}>
        <p>The Sprint Goal is the one objective this sprint commits to.</p>
      </StepHeader>

      <div
        data-testid="chosen-problem"
        data-tour="chosen-problem"
        className="rounded-2xl border-2 border-outline bg-note-1 p-4 shadow-hard-sm"
      >
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Your problem</p>
        {chosen ? (
          <p className="font-heading text-lg font-bold whitespace-pre-line">{chosen.text.trim()}</p>
        ) : (
          <p className="text-sm font-medium">
            Pick a problem in step 1 to see it here.{" "}
            <Link href="/process/1" className="font-bold underline">
              Go to step 1
            </Link>
          </p>
        )}
      </div>

      <div data-tour="boxes" className="flex flex-col gap-4 sm:flex-row">
        {BOXES.map((box) => (
          <div
            key={box.key}
            data-tour={`box-${box.key}`}
            className="flex flex-1 flex-col gap-1 rounded-2xl border-2 border-outline bg-card p-4 shadow-hard-sm"
          >
            <p className="font-heading text-xl font-bold">{box.title}</p>
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{box.subtitle}</p>
            <textarea
              aria-label={box.subtitle}
              value={fields[box.key]}
              onChange={(e) => update(box.key, e.target.value)}
              className="field-sizing-content min-h-20 w-full resize-none rounded-lg border-2 border-outline bg-white p-2 text-sm font-medium outline-none"
            />
            <p className="text-xs text-muted-foreground">{box.description}</p>
          </div>
        ))}
      </div>

      <SprintGoalLine name="sprint-goal-preview" />

      <Button data-tour="done-button" onClick={finishStep} disabled={!hasAnswer}>
        Done
      </Button>
    </div>
  );
}
