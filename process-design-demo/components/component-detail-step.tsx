"use client";

import { DoneButton } from "@/components/process/done-button";
import { GhostNotesPrototype } from "@/components/prototype/ghost-notes-prototype";

// PROTOTYPE branch: step 4 hosts the ghost-note variants instead of the stub.
export function ComponentDetailStep() {
  return (
    <div className="flex flex-col items-start gap-4">
      <GhostNotesPrototype />
      <DoneButton />
    </div>
  );
}
