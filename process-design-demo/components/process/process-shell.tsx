"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { GlobalTimer } from "@/components/process/global-timer";
import { ProcessStepBar } from "@/components/process-step-bar";
import { PROCESS_STEPS } from "@/lib/process-steps";

const STEP_NAMES = PROCESS_STEPS.map((step) => step.name);

// The Summary comes after the last step. As an index past the bar, no step is
// current there and every step counts as reached, so each one can be opened.
const SUMMARY = PROCESS_STEPS.length;

function stepIndexFromPathname(pathname: string): number {
  if (pathname === "/process/summary") return SUMMARY;
  const match = pathname.match(/^\/process\/(\d+)$/);
  const index = match ? Number(match[1]) : 0;
  return index >= 0 && index < PROCESS_STEPS.length ? index : 0;
}

const ProcessProgressContext = createContext<{ finishStep: () => void }>({ finishStep: () => {} });

/** Server pages cannot pass functions to client components, so steps finish through this. */
export const useProcessProgress = () => useContext(ProcessProgressContext);

// "reached" lives in memory only for this skeleton: it resets on a full
// reload. Whether progress should persist is not decided yet.
export function ProcessShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const current = stepIndexFromPathname(pathname);
  const [reached, setReached] = useState(current);
  const [trackedCurrent, setTrackedCurrent] = useState(current);

  if (current !== trackedCurrent) {
    setTrackedCurrent(current);
    setReached((prev) => Math.max(prev, current));
  }

  // Done is the visitor's say-so: open the next step, or the Summary after the last one.
  function finishStep() {
    if (current >= SUMMARY) return;
    setReached((prev) => Math.max(prev, current + 1));
    router.push(current + 1 === SUMMARY ? "/process/summary" : `/process/${current + 1}`);
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 p-6">
      {current < SUMMARY && <GlobalTimer stepId={current} />}
      <ProcessStepBar
        steps={STEP_NAMES}
        current={current}
        reached={reached}
        onSelect={(index) => router.push(`/process/${index}`)}
      />
      <ProcessProgressContext value={{ finishStep }}>{children}</ProcessProgressContext>
    </div>
  );
}
