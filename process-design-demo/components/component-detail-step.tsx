"use client";

import { DoneButton } from "@/components/process/done-button";
import { ideaNotes } from "@/components/ideas-step";
import { PROCESS_STEPS } from "@/lib/process-steps";

// Step 4 is not built yet: it only lists the notes step 3 handed over.
export function ComponentDetailStep() {
  const notes = ideaNotes.useStored();
  return (
    <div className="flex flex-col items-start gap-4">
      <h2 className="font-heading text-2xl font-bold">{PROCESS_STEPS[4].name}</h2>
      <p>This step is not built yet. Notes from step 3:</p>
      <ul className="list-disc pl-6">
        {notes.map((n) => (
          <li key={n.id} className="whitespace-pre-line">
            {n.text}
          </li>
        ))}
      </ul>
      <DoneButton />
    </div>
  );
}
