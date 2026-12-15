"use client";

import { DoneButton } from "@/components/process/done-button";
import { Timer } from "@/components/process/timer";

const ROUND_SECONDS = 60;

export function IceBreakingStep() {
  return (
    <div className="flex flex-col items-start gap-4">
      <h2 className="font-heading text-2xl font-bold">Ice Breaking</h2>
      <p className="max-w-prose text-sm font-medium">
        Pass around the printed photos on the table. One person describes their photo out loud,
        without saying what it is, while someone else draws it from the description alone. One
        minute per drawing. Compare the drawing to the photo, have a laugh, then swap: repeat until
        everyone has described a photo.
      </p>
      <Timer seconds={ROUND_SECONDS} />
      <DoneButton />
    </div>
  );
}
