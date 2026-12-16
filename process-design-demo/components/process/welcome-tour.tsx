"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { EVENTS, STATUS, useJoyride, type Step, type TooltipRenderProps } from "react-joyride";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// One Welcome Tour per page, told apart by tourKey: its own "seen" flag and
// its own replay event, so a page just supplies its highlights (ADR-0004).
// placement is only for a target taller than a phone screen, where "auto" can push the message off-screen.
//
// Writing a tour message:
// - One idea per stop, at most 2 short sentences (about 25 words).
// - Everyday words. Explain a method term the first time, e.g. "Sprint Goal: the one thing
//   the team wants to achieve this sprint."
// - Say why it matters to the team, not just what it is. A tiny example where it helps.
// - No long quotes, and no jargon like "accountability", "increment" or "artifact".
// - Write for a non-native English reader: if a 12-year-old wouldn't follow it, rewrite it.
// A tour is at most 5 stops: the idea first (with a source), then only the parts of the screen
// that don't explain themselves, then what this step gives the next one.
export type TourHighlight = {
  target: string;
  title: string;
  content: string;
  placement?: Step["placement"];
  // Where the idea comes from. "Used with Scrum" is for practices that are not Scrum itself (ADR-0005).
  source?: "Design Thinking" | "Scrum" | "Used with Scrum";
};

const seenKey = (tourKey: string) => `welcome-tour:${tourKey}:seen`;

// Forgets every tour's "seen" flag, so each page's tour runs again.
export function clearSeenTours() {
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith("welcome-tour:") && key.endsWith(":seen")) localStorage.removeItem(key);
  }
}

const replayEventName = (tourKey: string) => `welcome-tour:${tourKey}:replay`;

// localStorage is browser-only (ADR-0002): never auto-run during SSR or the
// first client paint, then pick up the real value once hydrated.
function useShouldAutoRun(tourKey: string): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => localStorage.getItem(seenKey(tourKey)) !== "1",
    () => false,
  );
}

function TourCard({
  index,
  size,
  title,
  content,
  source,
  onBack,
  onNext,
  onSkip,
}: {
  index: number;
  size: number;
  title: string;
  content: string;
  source?: TourHighlight["source"];
  onBack?: () => void;
  onNext: () => void;
  onSkip: () => void;
}) {
  const last = index === size - 1;
  return (
    <div data-testid="welcome-tour-card" className="w-80 rounded-2xl border-2 border-outline bg-note-1 p-4 shadow-hard">
      {source && (
        <span data-testid="tour-source" className="mb-1 inline-block rounded-full border border-outline bg-white/70 px-2 text-xs font-semibold">
          {source}
        </span>
      )}
      <p className="font-heading text-lg font-bold">{title}</p>
      <p className="mt-1 text-sm font-semibold">{content}</p>
      <div className="mt-3 flex gap-1">
        {Array.from({ length: size }, (_, i) => (
          <span key={i} className={cn("h-1.5 flex-1 rounded-full", i <= index ? "bg-outline" : "bg-outline/20")} />
        ))}
      </div>
      <div className="mt-3 flex items-center gap-2">
        <button type="button" onClick={onSkip} className="text-xs underline">
          Skip tour
        </button>
        <span className="flex-1" />
        {onBack && index > 0 && (
          <Button type="button" variant="outline" size="sm" onClick={onBack}>
            Back
          </Button>
        )}
        <Button type="button" size="sm" onClick={onNext}>
          {last ? "Done" : "Next"}
        </Button>
      </div>
    </div>
  );
}

function FloatingTooltip({ index, size, step, backProps, primaryProps, skipProps }: TooltipRenderProps) {
  return (
    <TourCard
      index={index}
      size={size}
      title={String(step.title ?? "")}
      content={String(step.content ?? "")}
      source={step.data}
      onBack={backProps.onClick as () => void}
      onNext={primaryProps.onClick as () => void}
      onSkip={skipProps.onClick as () => void}
    />
  );
}

export function WelcomeTour({ tourKey, highlights }: { tourKey: string; highlights: TourHighlight[] }) {
  const autoRun = useShouldAutoRun(tourKey);
  const [dismissed, setDismissed] = useState(false);
  const [replaying, setReplaying] = useState(false);
  const run = replaying || (autoRun && !dismissed);

  const { controls, Tour } = useJoyride({
    steps: highlights.map((h) => ({
      target: h.target,
      title: h.title,
      content: h.content,
      data: h.source,
      placement: h.placement ?? "auto",
      skipBeacon: true,
    })),
    run,
    continuous: true,
    options: {
      zIndex: 9000,
      overlayColor: "rgba(20,15,5,0.65)",
      spotlightPadding: 8,
      spotlightRadius: 16,
      blockTargetInteraction: true, // the tour only explains: a click on the lit-up Done must not leave the step
      dismissKeyAction: false, // Escape is handled below, as a skip.
    },
    tooltipComponent: FloatingTooltip,
    onEvent: (data) => {
      if (data.type === EVENTS.TOUR_END || data.status === STATUS.SKIPPED || data.status === STATUS.FINISHED) {
        localStorage.setItem(seenKey(tourKey), "1");
        setDismissed(true);
        setReplaying(false);
      }
    },
  });

  useEffect(() => {
    const replay = () => {
      setReplaying(true);
      controls.start(0);
    };
    window.addEventListener(replayEventName(tourKey), replay);
    return () => window.removeEventListener(replayEventName(tourKey), replay);
  }, [tourKey, controls]);

  useEffect(() => {
    if (!run) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") controls.skip();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [run, controls]);

  return Tour;
}

export function ReplayTourButton({ tourKey }: { tourKey: string }) {
  return (
    <Button
      type="button"
      variant="outline"
      size="icon-sm"
      aria-label="Replay the Welcome Tour"
      onClick={() => window.dispatchEvent(new Event(replayEventName(tourKey)))}
      className="rounded-full font-heading font-bold"
    >
      ?
    </Button>
  );
}
