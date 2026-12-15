"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ProcessStepBar } from "@/components/process-step-bar";
import { PROCESS_STEPS, type ProcessStepProps } from "@/components/process-steps";

function Placeholder({ onDone }: ProcessStepProps) {
  return (
    <div className="flex flex-col items-start gap-4">
      <p>This step is not built yet.</p>
      <Button onClick={onDone}>Done</Button>
    </div>
  );
}

export function ProcessFlow() {
  const [current, setCurrent] = useState(0);
  const [reached, setReached] = useState(0);
  const last = PROCESS_STEPS.length - 1;
  const { Step = Placeholder } = PROCESS_STEPS[current];

  // Done is the visitor's say-so: everything before `reached` is done.
  function done() {
    setReached((r) => Math.min(Math.max(r, current + 1), PROCESS_STEPS.length));
    setCurrent((c) => Math.min(c + 1, last));
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <ProcessStepBar
        steps={PROCESS_STEPS.map((s) => s.label)}
        current={current}
        reached={reached}
        onSelect={setCurrent}
      />
      <Step key={current} onDone={done} />
    </main>
  );
}
