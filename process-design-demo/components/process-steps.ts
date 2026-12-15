import type { ComponentType } from "react";
import { ComponentDetailStep } from "@/components/component-detail-step";
import { IdeasStep } from "@/components/ideas-step";

// Step components by step id (see lib/process-steps.ts); a step without one shows the page's stub.
export const STEP_COMPONENTS: Partial<Record<number, ComponentType>> = {
  3: IdeasStep,
  4: ComponentDetailStep,
};
