import { Check, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

type ProcessStepBarProps = {
  steps: string[];
  /** Index of the step being shown. */
  current: number;
  /** Index of the furthest step the visitor has reached. */
  reached: number;
  onSelect: (index: number) => void;
};

const NOTE = ["bg-note-1", "bg-note-2", "bg-note-3"];

// A step is clickable once reached (the next one opens through its "Done"); later steps stay locked.
function stateOf(i: number, current: number, reached: number) {
  if (i === current) return "current";
  if (i < reached) return "done";
  return i <= reached ? "open" : "locked";
}

export function ProcessStepBar({ steps, current, reached, onSelect }: ProcessStepBarProps) {
  return (
    <ol data-tour="process-step-bar" className="relative flex items-center gap-4 overflow-x-auto px-3 py-6">
      <div className="absolute inset-x-8 top-1/2 -z-10 h-1 -translate-y-1/2 rounded bg-outline/30" />
      {steps.map((label, i) => {
        const state = stateOf(i, current, reached);
        return (
          <li key={label} className="flex-1 shrink-0">
            <button
              type="button"
              disabled={state === "locked"}
              aria-current={state === "current" ? "step" : undefined}
              onClick={() => onSelect(i)}
              className={cn(
                "mx-auto flex min-w-24 flex-col items-center gap-1 rounded-xl border-2 border-outline px-3 py-2 font-heading transition-transform",
                i % 2 ? "rotate-2" : "-rotate-2",
                state === "current" && "scale-110 -rotate-3 bg-primary shadow-hard",
                state === "done" && cn(NOTE[i % 3], "shadow-hard-sm"),
                state === "open" && "bg-card shadow-hard-sm hover:-translate-y-1",
                state === "locked" && "border-dashed bg-muted text-muted-foreground opacity-60",
              )}
            >
              <span className="flex items-center gap-1 text-lg font-bold">
                {state === "done" ? <Check className="size-4" /> : state === "locked" ? <Lock className="size-4" /> : null}
                {i}
              </span>
              <span className="text-xs font-medium">{label}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
