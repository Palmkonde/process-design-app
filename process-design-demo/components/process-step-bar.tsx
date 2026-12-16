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

// The one line a step shows on hover and focus, and reads out to screen readers.
function lineFor(state: ReturnType<typeof stateOf>, reached: number) {
  if (state === "current") return "You are here.";
  if (state === "done") return "Done. Click to go back and change it.";
  if (state === "open") return "Click to open.";
  return `Locked. Click Done on step ${reached} first.`;
}

export function ProcessStepBar({ steps, current, reached, onSelect }: ProcessStepBarProps) {
  return (
    // The lines are placed against this div, not the list, so the list's scrolling never clips them.
    <div className="relative">
      <ol className="flex items-center gap-4 overflow-x-auto px-3 py-6">
        <div className="absolute inset-x-8 top-1/2 -z-10 h-1 -translate-y-1/2 rounded bg-outline/30" />
        {steps.map((label, i) => {
          const state = stateOf(i, current, reached);
          return (
            <li key={label} className="flex-1 shrink-0">
              <button
                type="button"
                // Not `disabled`: a locked step must still take hover and focus to say why.
                aria-disabled={state === "locked" || undefined}
                aria-current={state === "current" ? "step" : undefined}
                aria-describedby={`process-step-${i}-line`}
                onClick={() => state !== "locked" && onSelect(i)}
                className={cn(
                  "peer mx-auto flex min-w-24 max-sm:min-w-32 flex-col items-center gap-1 rounded-xl border-2 border-outline px-3 py-2 font-heading transition-transform",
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
              <span
                id={`process-step-${i}-line`}
                aria-hidden
                // Full width, so a hovered line wholly covers a focused one.
                className="pointer-events-none invisible absolute inset-x-0 bottom-0 bg-background text-center text-xs font-semibold peer-hover:visible peer-hover:z-10 peer-focus:visible"
              >
                {lineFor(state, reached)}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
