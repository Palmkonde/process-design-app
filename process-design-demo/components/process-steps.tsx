import type { ComponentType } from "react";

export type ProcessStepProps = { onDone: () => void };

type ProcessStepDef = {
  label: string;
  /** Mount a real step here; without one the page shows a placeholder. */
  Step?: ComponentType<ProcessStepProps>;
};

export const PROCESS_STEPS: ProcessStepDef[] = [
  { label: "Problem" },
  { label: "Goal" },
  { label: "Ideas" },
  { label: "Merge" },
  { label: "Plan" },
  { label: "Review" },
];
