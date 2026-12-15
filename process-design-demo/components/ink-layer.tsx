"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { createLocalStore } from "@/lib/local-store";

type Point = { x: number; y: number };
export type InkStroke = { id: string; points: Point[] };

// Ink is a quick note for the visitor, not an Answer: it has its own key
// (ADR-0002) and is never part of the notes later steps read.
const ink = createLocalStore<InkStroke>("process-step-3:ink");

// Same outline and hard shadow as the "+" button beside them (ADR-0003).
const INK_BUTTON = "border-2 border-outline shadow-hard-sm";
const MIN_GAP = 2; // px; closer points are dropped to avoid jitter

// Smooth curve through the midpoints between points, so it never overshoots.
// A single point, such as a tap, draws a zero-length line: a dot under round caps.
function curve(p: Point[]) {
  const end = p.at(-1)!;
  let d = `M${p[0].x},${p[0].y}`;
  for (let i = 1; i < p.length - 1; i++) {
    d += `Q${p[i].x},${p[i].y} ${(p[i].x + p[i + 1].x) / 2},${(p[i].y + p[i + 1].y) / 2}`;
  }
  return `${d}L${end.x},${end.y}`;
}

// Fills the canvas it is placed in: a capture layer under the notes (so a press
// on a note drags it and a press on empty canvas draws) and the ink above them.
export function InkLayer() {
  const saved = ink.useStored();
  const [live, setLive] = useState<InkStroke | null>(null);
  const points = useRef<Point[]>([]);

  // getCoalescedEvents() can be empty on pointerdown, so fall back to the event itself.
  function extend(e: React.PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const events = e.nativeEvent.getCoalescedEvents?.() ?? [];
    for (const c of events.length ? events : [e.nativeEvent]) {
      const p = { x: Math.round(c.clientX - rect.left), y: Math.round(c.clientY - rect.top) };
      const last = points.current.at(-1);
      if (!last || Math.hypot(p.x - last.x, p.y - last.y) >= MIN_GAP) points.current.push(p);
    }
    setLive({ id: "live", points: [...points.current] });
  }

  function finish() {
    if (!live) return;
    ink.save([...saved, { ...live, id: crypto.randomUUID() }]);
    setLive(null);
    points.current = [];
  }

  const all = live ? [...saved, live] : saved;

  return (
    <>
      <div
        data-testid="ink-canvas"
        className="absolute inset-0 cursor-crosshair touch-none"
        onPointerDown={(e) => {
          if (e.button !== 0) return; // only left mouse, touch or pen contact draws
          e.currentTarget.setPointerCapture(e.pointerId);
          points.current = [];
          extend(e);
        }}
        onPointerMove={(e) => points.current.length && extend(e)}
        onPointerUp={finish}
        onPointerCancel={finish}
      />
      <svg className="pointer-events-none absolute inset-0 z-[5] size-full">
        {all.map((s) => (
          <path
            key={s.id}
            data-testid="ink-stroke"
            d={curve(s.points)}
            fill="none"
            className="stroke-ink"
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
      </svg>
      <div data-tour="ink-tools" className="absolute top-3 right-16 z-10 flex gap-2">
        <Button variant="outline" disabled={!saved.length} onClick={() => ink.save(saved.slice(0, -1))} className={INK_BUTTON}>
          Undo
        </Button>
        <Button variant="outline" disabled={!saved.length} onClick={() => ink.save([])} className={INK_BUTTON}>
          Clear ink
        </Button>
      </div>
    </>
  );
}
