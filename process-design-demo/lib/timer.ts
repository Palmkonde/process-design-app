import { createLocalStore } from "@/lib/local-store";

// GLOSSARY.md's Timer: one countdown, shared across the whole tool, that
// defaults to 5 minutes per Process Step the first time it's opened.
export const DEFAULT_TIMER_SECONDS = 5 * 60;

export type TimerState = { stepId: number; secondsLeft: number; running: boolean };

export const timerStore = createLocalStore<TimerState>("process:timer");

// The widget's on-screen position; not tied to any step.
export const timerPositionStore = createLocalStore<{ x: number; y: number }>(
  "process:timer-position",
);
