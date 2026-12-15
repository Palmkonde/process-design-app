"use client";

import { useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ProcessStepBar } from "@/components/process-step-bar";
import { PROCESS_STEPS } from "@/lib/process-steps";

const STEP_NAMES = PROCESS_STEPS.map((step) => step.name);

function stepIndexFromPathname(pathname: string): number {
  const match = pathname.match(/^\/process\/(\d+)$/);
  const index = match ? Number(match[1]) : 0;
  return index >= 0 && index < PROCESS_STEPS.length ? index : 0;
}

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

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 p-6">
      <ProcessStepBar
        steps={STEP_NAMES}
        current={current}
        reached={reached}
        onSelect={(index) => router.push(`/process/${index}`)}
      />
      {children}
    </div>
  );
}
