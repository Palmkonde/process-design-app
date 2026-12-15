import type { ComponentType } from "react";
import { Button } from "@/components/ui/button";
import { IdeasStep, ideaNotes } from "@/components/ideas-step";

export type ProcessStepProps = { onDone: () => void };

// Step 4 is not built yet: it only lists the notes step 3 handed over.
function MergePlaceholder({ onDone }: ProcessStepProps) {
  const notes = ideaNotes.useStored();
  return (
    <div className="flex flex-col items-start gap-4">
      <p>This step is not built yet. Notes from step 3:</p>
      <ul className="list-disc pl-6">
        {notes.map((n) => (
          <li key={n.id} className="whitespace-pre-line">
            {n.text}
          </li>
        ))}
      </ul>
      <Button onClick={onDone}>Done</Button>
    </div>
  );
}

type ProcessStepDef = {
  label: string;
  /** Mount a real step here; without one the page shows a placeholder. */
  Step?: ComponentType<ProcessStepProps>;
};

export const PROCESS_STEPS: ProcessStepDef[] = [
  { label: "Problem" },
  { label: "Goal" },
  { label: "Ideas", Step: IdeasStep },
  { label: "Merge", Step: MergePlaceholder },
  { label: "Plan" },
  { label: "Review" },
];
