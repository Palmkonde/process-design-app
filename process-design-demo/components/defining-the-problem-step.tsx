"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useChosenProblem } from "@/components/discovering-problems-step";
import { createLocalStore } from "@/lib/local-store";
import { useProcessProgress } from "@/components/process/process-shell";
import { ReplayTourButton, WelcomeTour, type TourHighlight } from "@/components/process/welcome-tour";

export type ProblemStatementFields = {
  action: string;
  audience: string;
  goal: string;
};

// Step 2's Answer: a single record, stored as a 0-or-1-item list so it can
// reuse createLocalStore as-is (ADR-0002).
export const problemStatement = createLocalStore<ProblemStatementFields>("process-step-2:problem-statement");

const EMPTY: ProblemStatementFields = { action: "", audience: "", goal: "" };

const BOXES = [
  { key: "action" as const, title: "How might we", subtitle: "Action", description: "What we'd actually do or make." },
  { key: "audience" as const, title: "for", subtitle: "Audience", description: "Who this is for, specifically." },
  { key: "goal" as const, title: "to", subtitle: "Goal", description: "What changes if this works." },
];

const TOUR_KEY = "step-2";
const TOUR_HIGHLIGHTS: TourHighlight[] = [
  {
    target: '[data-tour="chosen-problem"]',
    title: "Your problem",
    content: "This is the problem your team picked in step 1. Write your 3 boxes about it.",
  },
  {
    target: '[data-tour="box-action"]',
    title: "Action",
    content: "What we'd actually do or make. It's fine to leave this blank.",
  },
  {
    target: '[data-tour="box-audience"]',
    title: "Audience",
    content: "Who this is for, specifically. Also fine to leave blank.",
  },
  {
    target: '[data-tour="box-goal"]',
    title: "Goal",
    content: "What changes if this works. Also fine to leave blank.",
  },
  {
    target: '[data-tour="done-button"]',
    title: "When you're done",
    content: "Click Done once at least one box has something in it, to move on to the next step.",
  },
];

export function DefiningTheProblemStep() {
  const { finishStep } = useProcessProgress();
  const chosen = useChosenProblem();
  const saved = problemStatement.useStored();
  const fields = saved[0] ?? EMPTY;

  const update = (key: keyof ProblemStatementFields, value: string) =>
    problemStatement.save([{ ...fields, [key]: value }]);

  const hasAnswer = Object.values(fields).some((v) => v.trim());

  return (
    <div className="flex flex-col gap-6">
      <WelcomeTour tourKey={TOUR_KEY} highlights={TOUR_HIGHLIGHTS} />
      <div className="flex items-center gap-2">
        <h2 className="font-heading text-2xl font-bold">Defining the Problem</h2>
        <ReplayTourButton tourKey={TOUR_KEY} />
      </div>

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

      <div className="flex flex-col gap-4 sm:flex-row">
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

      <Button data-tour="done-button" onClick={finishStep} disabled={!hasAnswer}>
        Done
      </Button>
    </div>
  );
}
