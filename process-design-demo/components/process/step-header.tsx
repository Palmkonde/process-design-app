import type { ReactNode } from "react";
import { ReplayTourButton } from "@/components/process/welcome-tour";
import { PROCESS_STEPS } from "@/lib/process-steps";

// Every step page's header. `tourKey` adds the ? button; `children` is the
// step's prompt or Mission, on the line under the title.
export function StepHeader({ step, tourKey, children }: { step: number; tourKey?: string; children?: ReactNode }) {
  return (
    <header>
      <p className="font-heading text-sm font-bold text-muted-foreground">Step {step}</p>
      <div className="flex items-center gap-2">
        <h2 data-tour={`step-${step}-title`} className="font-heading text-3xl font-bold tracking-tight">
          {PROCESS_STEPS[step].name}
        </h2>
        {tourKey && <ReplayTourButton tourKey={tourKey} />}
      </div>
      {children && <div className="text-sm font-semibold text-muted-foreground sm:text-base">{children}</div>}
    </header>
  );
}
