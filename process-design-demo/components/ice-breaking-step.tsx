"use client";

import { DoneButton } from "@/components/process/done-button";
import { StepHeader } from "@/components/process/step-header";

export function IceBreakingStep() {
  return (
    <div className="flex flex-col items-start gap-4">
      <StepHeader step={0} />
      <ul data-testid="ice-breaking-steps" className="max-w-prose list-inside list-disc text-sm font-medium">
        <li>Pass around the printed photos on the table.</li>
        <li>One person describes their photo out loud, without saying what it is.</li>
        <li>Someone else draws it from the description alone — one minute per drawing.</li>
        <li>Compare the drawing to the photo and have a laugh.</li>
        <li>Swap and repeat until everyone has described a photo.</li>
      </ul>
      <DoneButton />
    </div>
  );
}
