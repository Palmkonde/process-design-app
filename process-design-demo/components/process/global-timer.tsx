"use client";

import { cn } from "cn";
import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { Button } from "@/components/ui/button";
import { DEFAULT_TIMER_SECONDS, timerPositionStore, timerStore } from "@/lib/timer";

function formatClock(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function parseClock(text: string): number | null {
  const match = /^(\d{1,4}):([0-5]?\d)$/.exec(text.trim());
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

function snapToEdge(x: number, y: number, width: number, height: number) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const toEdge = { left: x, right: vw - (x + width), top: y, bottom: vh - (y + height) };
  const nearest = (Object.keys(toEdge) as (keyof typeof toEdge)[]).reduce((a, b) =>
    toEdge[a] <= toEdge[b] ? a : b,
  );
  const clampedX = Math.min(Math.max(x, 0), Math.max(vw - width, 0));
  const clampedY = Math.min(Math.max(y, 0), Math.max(vh - height, 0));
  if (nearest === "left") return { x: 0, y: clampedY };
  if (nearest === "right") return { x: Math.max(vw - width, 0), y: clampedY };
  if (nearest === "top") return { x: clampedX, y: 0 };
  return { x: clampedX, y: Math.max(vh - height, 0) };
}

// Props, not the store, pick which step's time shows: there is one widget,
// and it tracks whichever step the shell says is current.
export function GlobalTimer({ stepId }: { stepId: number }) {
  const saved = timerStore.useStored();
  const current = saved.find((s) => s.stepId === stepId);
  const secondsLeft = current?.secondsLeft ?? DEFAULT_TIMER_SECONDS;
  const running = current?.running ?? false;

  // The ticking interval reads this instead of the render's own `saved`, so
  // it always writes against the latest value, not a stale closure.
  const savedRef = useRef(saved);
  useEffect(() => {
    savedRef.current = saved;
  });

  function writeStep(patch: Partial<{ secondsLeft: number; running: boolean }>) {
    const others = savedRef.current.filter((s) => s.stepId !== stepId);
    timerStore.save([...others, { stepId, secondsLeft, running, ...patch }]);
  }

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const others = savedRef.current.filter((s) => s.stepId !== stepId);
      const sl = savedRef.current.find((s) => s.stepId === stepId)?.secondsLeft ?? DEFAULT_TIMER_SECONDS;
      timerStore.save([
        ...others,
        sl <= 1
          ? { stepId, secondsLeft: 0, running: false }
          : { stepId, secondsLeft: sl - 1, running: true },
      ]);
    }, 1000);
    return () => clearInterval(id);
  }, [running, stepId]);

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");

  function startEditing() {
    setDraft(formatClock(secondsLeft));
    setEditing(true);
  }
  function commitEditing() {
    const parsed = parseClock(draft);
    if (parsed !== null) writeStep({ secondsLeft: parsed });
    setEditing(false);
  }

  const cardRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ startX: number; startY: number; originX: number; originY: number } | null>(
    null,
  );
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);
  const savedPosition = timerPositionStore.useStored()[0] ?? null;
  const position = dragPos ?? savedPosition;

  function onPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    const rect = cardRef.current!.getBoundingClientRect();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { startX: e.clientX, startY: e.clientY, originX: rect.left, originY: rect.top };
  }
  function onPointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag) return;
    setDragPos({
      x: drag.originX + (e.clientX - drag.startX),
      y: drag.originY + (e.clientY - drag.startY),
    });
  }
  function onPointerUp() {
    if (!dragRef.current) return;
    dragRef.current = null;
    const rect = cardRef.current!.getBoundingClientRect();
    timerPositionStore.save([snapToEdge(rect.left, rect.top, rect.width, rect.height)]);
    setDragPos(null);
  }

  return (
    <div
      ref={cardRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      style={position ? { left: position.x, top: position.y } : undefined}
      className={cn(
        "fixed z-50 flex w-44 cursor-grab touch-none select-none flex-col items-center gap-2 rounded-2xl border-2 border-outline bg-card p-3 shadow-hard-sm active:cursor-grabbing",
        // On a phone the top is the Process Step Bar, so it starts at the bottom instead.
        !position && "right-4 bottom-4 sm:top-4 sm:bottom-auto",
      )}
    >
      {editing ? (
        <input
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commitEditing}
          onKeyDown={(e) => {
            if (e.key === "Enter") commitEditing();
            if (e.key === "Escape") setEditing(false);
          }}
          onPointerDown={(e) => e.stopPropagation()}
          aria-label="Timer minutes and seconds"
          className="w-20 rounded-md border border-outline bg-background text-center font-heading text-xl font-bold tabular-nums"
        />
      ) : (
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={startEditing}
          data-testid="global-timer-clock"
          aria-label="Edit the timer"
          className="font-heading text-xl font-bold tabular-nums"
        >
          {formatClock(secondsLeft)}
        </button>
      )}
      <div className="flex items-center gap-1">
        <Button
          size="icon-sm"
          variant="outline"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => writeStep({ running: !running })}
          aria-label={running ? "Stop the timer" : "Resume the timer"}
        >
          {running ? <Pause /> : <Play />}
        </Button>
        <Button
          size="sm"
          variant="outline"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => writeStep({ secondsLeft: secondsLeft + 60 })}
          aria-label="Add 1 minute"
        >
          +1m
        </Button>
        <Button
          size="sm"
          variant="outline"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => writeStep({ secondsLeft: secondsLeft + 5 * 60 })}
          aria-label="Add 5 minutes"
        >
          +5m
        </Button>
        <Button
          size="icon-sm"
          variant="outline"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => writeStep({ secondsLeft: DEFAULT_TIMER_SECONDS })}
          aria-label="Reset to this step's default length"
        >
          <RotateCcw />
        </Button>
      </div>
    </div>
  );
}
