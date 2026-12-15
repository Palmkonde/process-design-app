import type { ComponentType } from "react";
import { ComponentDetailStep } from "@/components/component-detail-step";
import { DefiningTheProblemStep } from "@/components/defining-the-problem-step";
import { DiscoveringProblemsStep } from "@/components/discovering-problems-step";
import { IceBreakingStep } from "@/components/ice-breaking-step";
import { IdeasStep } from "@/components/ideas-step";

// Step components by step id (see lib/process-steps.ts); a step without one shows the page's stub.
export const STEP_COMPONENTS: Partial<Record<number, ComponentType>> = {
  0: IceBreakingStep,
  1: DiscoveringProblemsStep,
  2: DefiningTheProblemStep,
  3: IdeasStep,
  4: ComponentDetailStep,
};
