"use client";

// PROTOTYPE: no tests, no persistence. Strokes live in state and are shared by every variant,
// so you can draw once and flip A..D to compare the same strokes. Pointer handling is shared on
// purpose: only the *rendering* of a stroke is under test.
import { useState } from "react";

type Pt = { x: number; y: number; t: number };

const RED = "#e11d48";

const NOTES = [
  { t: "buy domain", x: 6, y: 8, c: "bg-note-2", r: "-rotate-2" },
  { t: "Postgres", x: 8, y: 40, c: "bg-note-1", r: "rotate-1" },
  { t: "use Aurora", x: 14, y: 52, c: "bg-note-2", r: "-rotate-1" },
  { t: "find a VM provider", x: 58, y: 6, c: "bg-note-2", r: "rotate-1" },
  { t: "Serverless", x: 50, y: 18, c: "bg-note-1", r: "-rotate-1" },
  { t: "pick backend framework (rust rust rust)", x: 38, y: 48, c: "bg-note-2", r: "rotate-1" },
  { t: "ElysiaJS", x: 30, y: 62, c: "bg-note-1", r: "-rotate-2" },
  { t: "Laravel php", x: 18, y: 36, c: "bg-note-1", r: "rotate-2" },
  { t: "Next.js", x: 66, y: 66, c: "bg-note-1", r: "-rotate-1" },
  { t: "frontend: let Claude slop it", x: 56, y: 72, c: "bg-note-2", r: "rotate-1" },
];

// Midpoint quadratic smoothing: passes through segment midpoints, so it never overshoots.
function curve(p: { x: number; y: number }[], first: "M" | "L") {
  if (p.length < 3) return `${first}${p[0].x},${p[0].y}L${p.at(-1)!.x},${p.at(-1)!.y}`;
  let d = `${first}${p[0].x},${p[0].y}`;
  for (let i = 1; i < p.length - 1; i++) {
    d += `Q${p[i].x},${p[i].y} ${(p[i].x + p[i + 1].x) / 2},${(p[i].y + p[i + 1].y) / 2}`;
  }
  return `${d}L${p.at(-1)!.x},${p.at(-1)!.y}`;
}

// Width follows speed (slow = fat, fast = thin) and tapers at both ends; drawn as a filled outline.
function brushPath(p: Pt[]) {
  const n = p.length;
  let w = 10;
  const L: { x: number; y: number }[] = [];
  const R: { x: number; y: number }[] = [];
  for (let i = 0; i < n; i++) {
    const a = p[Math.max(0, i - 1)];
    const b = p[Math.min(n - 1, i + 1)];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    const v = len / Math.max(1, b.t - a.t); // px per ms
    w = w * 0.85 + Math.min(12, Math.max(3, 14 - v * 5)) * 0.15;
    const r = (w * Math.min(1, (i + 1) / 6, (n - i) / 6)) / 2 + 0.5;
    L.push({ x: p[i].x - (dy / len) * r, y: p[i].y + (dx / len) * r });
    R.push({ x: p[i].x + (dy / len) * r, y: p[i].y - (dx / len) * r });
  }
  return `${curve(L, "M")}${curve(R.reverse(), "L")}Z`;
}

// A stroke counts as a loop when it ends near where it started and is big enough to be a circle.
function loopOf(p: Pt[]) {
  const xs = p.map((q) => q.x);
  const ys = p.map((q) => q.y);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const size = Math.max(x1 - x0, y1 - y0);
  const gap = Math.hypot(p[0].x - p.at(-1)!.x, p[0].y - p.at(-1)!.y);
  if (size < 40 || gap > size * 0.35) return null;
  return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, rx: (x1 - x0) / 2, ry: (y1 - y0) / 2 };
}

function Stroke({ pts, variant, live }: { pts: Pt[]; variant: string; live: boolean }) {
  if (variant === "B") {
    if (pts.length < 3) return <circle cx={pts[0].x} cy={pts[0].y} r={6} fill={RED} />;
    return <path d={brushPath(pts)} fill={RED} />;
  }
  if (variant === "D" && !live) {
    const loop = loopOf(pts);
    if (loop) return <ellipse className="ink-pop" {...loop} fill="none" stroke={RED} strokeWidth={5} />;
  }
  const width = variant === "C" ? 6 : variant === "D" ? 3 : 5;
  return (
    <path
      d={curve(pts, "M")}
      fill="none"
      stroke={RED}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

export function InkPrototype({ variant }: { variant: string }) {
  const [strokes, setStrokes] = useState<Pt[][]>([]);
  const [live, setLive] = useState<Pt[] | null>(null);

  // getCoalescedEvents() is often empty on pointerdown, so fall back to the event itself.
  const at = (e: React.PointerEvent<HTMLDivElement>, rect: DOMRect): Pt[] => {
    const coalesced = e.nativeEvent.getCoalescedEvents?.() ?? [];
    return (coalesced.length ? coalesced : [e.nativeEvent]).map((c) => ({
      x: Math.round(c.clientX - rect.left),
      y: Math.round(c.clientY - rect.top),
      t: c.timeStamp,
    }));
  };

  const finish = () => {
    if (live) setStrokes((s) => [...s, live]);
    setLive(null);
  };

  const all = live ? [...strokes, live] : strokes;

  return (
    <main className="flex min-h-screen flex-col gap-3 p-6">
      <style>{`
        .ink-pop { transform-box: fill-box; transform-origin: center;
          animation: ink-pop 320ms cubic-bezier(.34,1.56,.64,1); }
        @keyframes ink-pop { from { transform: scale(.75); opacity: .2 } }
      `}</style>
      <div className="flex items-center gap-3">
        <h1 className="font-heading text-3xl font-bold">Give us some Ideas</h1>
        <button
          type="button"
          className="rounded-xl border-2 border-outline px-3 py-1 text-sm font-bold shadow-hard-sm"
          onClick={() => setStrokes((s) => s.slice(0, -1))}
        >
          Undo
        </button>
        <button
          type="button"
          className="rounded-xl border-2 border-outline px-3 py-1 text-sm font-bold shadow-hard-sm"
          onClick={() => setStrokes([])}
        >
          Clear ink
        </button>
        <span className="font-mono text-xs">
          variant {variant} · strokes {strokes.length} · live points {live?.length ?? 0}
        </span>
      </div>
      <div
        className="relative min-h-[70vh] flex-1 cursor-crosshair touch-none select-none overflow-hidden rounded-2xl border-2 border-outline bg-white"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setLive(at(e, e.currentTarget.getBoundingClientRect()));
        }}
        onPointerMove={(e) => {
          if (!live) return;
          const next = at(e, e.currentTarget.getBoundingClientRect());
          // Drop points under 2px from the last one: keeps curves from jittering.
          setLive((l) =>
            l && [
              ...l,
              ...next.filter((p) => Math.hypot(p.x - l.at(-1)!.x, p.y - l.at(-1)!.y) >= 2),
            ],
          );
        }}
        onPointerUp={finish}
        onPointerCancel={finish}
      >
        {NOTES.map((n) => (
          <div
            key={n.t}
            style={{ left: `${n.x}%`, top: `${n.y}%` }}
            className={`absolute flex h-24 w-36 items-center justify-center border-2 border-outline p-2 text-center text-sm font-semibold shadow-hard-sm ${n.c} ${n.r}`}
          >
            {n.t}
          </div>
        ))}
        <svg className="pointer-events-none absolute inset-0 size-full">
          <defs>
            {/* Wobble the outline with low-frequency noise, then punch grain holes with high-frequency noise. */}
            <filter id="crayon" filterUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3" result="warp" />
              <feDisplacementMap in="SourceGraphic" in2="warp" scale="7" result="wobbly" />
              <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="1" seed="8" result="grain" />
              <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.7" result="mask" />
              <feComposite in="wobbly" in2="mask" operator="in" />
            </filter>
          </defs>
          <g filter={variant === "C" ? "url(#crayon)" : undefined}>
            {all.map((pts, i) => (
              <Stroke key={i} pts={pts} variant={variant} live={live !== null && i === all.length - 1} />
            ))}
          </g>
        </svg>
      </div>
    </main>
  );
}
