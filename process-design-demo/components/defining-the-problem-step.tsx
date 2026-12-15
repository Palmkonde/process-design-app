"use client";

import { Button } from "@/components/ui/button";
import { PrototypeSwitcher } from "@/components/prototype-switcher";
import { SCRUM_VARIANTS, SprintGoalBanner, useScrumVariant } from "@/components/scrum-prototype";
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

// PROTOTYPE (#50): the same three fields, worded as a Sprint Goal.
const SCRUM_BOXES = [
  { key: "audience" as const, title: "By the end of this sprint,", subtitle: "Who", description: "Who will notice the change." },
  { key: "action" as const, title: "can", subtitle: "What", description: "What they can do that they can't today." },
  { key: "goal" as const, title: "so that", subtitle: "Why", description: "Why it matters: the value this sprint delivers." },
];

const TOUR_KEY = "step-2";
const TOUR_HIGHLIGHTS: TourHighlight[] = [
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
  const saved = problemStatement.useStored();
  const fields = saved[0] ?? EMPTY;

  const update = (key: keyof ProblemStatementFields, value: string) =>
    problemStatement.save([{ ...fields, [key]: value }]);

  const hasAnswer = Object.values(fields).some((v) => v.trim());
  const scrum = useScrumVariant() !== "now";

  return (
    <div className="flex flex-col gap-6">
      <WelcomeTour tourKey={TOUR_KEY} highlights={TOUR_HIGHLIGHTS} />
      <PrototypeSwitcher variants={SCRUM_VARIANTS} />
      <div className="flex items-center gap-2">
        <h2 className="font-heading text-2xl font-bold">{scrum ? "Set the Sprint Goal" : "Defining the Problem"}</h2>
        <ReplayTourButton tourKey={TOUR_KEY} />
      </div>
      {scrum && (
        <p className="text-sm text-muted-foreground">
          The Sprint Goal is the one objective this sprint commits to. Every idea you write next should help reach it.
        </p>
      )}

      <div className="flex flex-col gap-4 sm:flex-row">
        {(scrum ? SCRUM_BOXES : BOXES).map((box) => (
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

      {scrum && hasAnswer && <SprintGoalBanner fields={fields} />}

      <Button data-tour="done-button" onClick={finishStep} disabled={!hasAnswer}>
        Done
      </Button>
    </div>
  );
}
