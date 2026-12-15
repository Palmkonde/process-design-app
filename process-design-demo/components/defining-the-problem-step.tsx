"use client";

import { Button } from "@/components/ui/button";
import { createLocalStore } from "@/lib/local-store";
import { useProcessProgress } from "@/components/process/process-shell";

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
  { key: "action" as const, title: "How we might", subtitle: "Action", description: "What we'd actually do or make." },
  { key: "audience" as const, title: "for", subtitle: "Audience", description: "Who this is for, specifically." },
  { key: "goal" as const, title: "to", subtitle: "Goal", description: "What changes if this works." },
];

export function DefiningTheProblemStep() {
  const { finishStep } = useProcessProgress();
  const saved = problemStatement.useStored();
  const fields = saved[0] ?? EMPTY;

  const update = (key: keyof ProblemStatementFields, value: string) =>
    problemStatement.save([{ ...fields, [key]: value }]);

  const hasAnswer = Object.values(fields).some((v) => v.trim());

  return (
    <div className="flex flex-col gap-6">
      <h2 className="font-heading text-2xl font-bold">Defining the Problem</h2>

      <p data-testid="problem-statement" className="text-lg">
        How we might{" "}
        <span className={fields.action.trim() ? "font-semibold" : "text-muted-foreground"}>
          {fields.action.trim() || "…"}
        </span>{" "}
        for{" "}
        <span className={fields.audience.trim() ? "font-semibold" : "text-muted-foreground"}>
          {fields.audience.trim() || "…"}
        </span>{" "}
        to{" "}
        <span className={fields.goal.trim() ? "font-semibold" : "text-muted-foreground"}>
          {fields.goal.trim() || "…"}
        </span>
      </p>

      <div className="flex flex-col gap-4 sm:flex-row">
        {BOXES.map((box) => (
          <div
            key={box.key}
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

      <Button onClick={finishStep} disabled={!hasAnswer}>
        Done
      </Button>
    </div>
  );
}
