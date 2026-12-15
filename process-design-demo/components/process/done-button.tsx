"use client";

import { Button } from "@/components/ui/button";
import { useProcessProgress } from "@/components/process/process-shell";

export function DoneButton() {
  const { finishStep } = useProcessProgress();
  return <Button onClick={finishStep}>Done</Button>;
}
