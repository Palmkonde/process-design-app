"use client";

// PROTOTYPE: click a tray button to drop a meme on screen; drag it anywhere,
// delete with the x. Placeholder slots stand in for the team's real images
// (later: <img src="/memes/....png">). In-memory only.

import { X } from "lucide-react";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

const SLOTS = [
  { emoji: "🐸", label: "frog", bg: "bg-lime-200" },
  { emoji: "🔥", label: "this is fine", bg: "bg-orange-200" },
  { emoji: "😹", label: "cat", bg: "bg-sky-200" },
  { emoji: "🚀", label: "ship it", bg: "bg-fuchsia-200" },
];

type Meme = { id: string; slot: number; x: number; y: number };

export function MemeStickers({
  trayClassName,
  buttonClassName,
  frameClassName,
}: {
  trayClassName?: string;
  buttonClassName?: string;
  frameClassName?: string;
}) {
  const [memes, setMemes] = useState<Meme[]>([]);
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null);

  function add(slot: number) {
    setMemes((all) => [
      ...all,
      {
        id: crypto.randomUUID(),
        slot,
        x: 100 + Math.random() * Math.max(100, window.innerWidth - 300),
        y: 100 + Math.random() * Math.max(100, window.innerHeight - 300),
      },
    ]);
  }

  return (
    <>
      <div className={cn("flex items-center gap-2", trayClassName)}>
        {SLOTS.map((slot, i) => (
          <button
            key={slot.label}
            type="button"
            title={`Add "${slot.label}" meme`}
            onClick={() => add(i)}
            className={cn(
              "flex size-10 items-center justify-center text-xl transition-transform hover:scale-110 active:scale-95",
              slot.bg,
              buttonClassName,
            )}
          >
            {slot.emoji}
          </button>
        ))}
      </div>

      <div className="pointer-events-none fixed inset-0 z-40">
        {memes.map((meme) => {
          const slot = SLOTS[meme.slot];
          return (
            <div
              key={meme.id}
              style={{ left: meme.x, top: meme.y }}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                drag.current = {
                  id: meme.id,
                  dx: e.clientX - meme.x,
                  dy: e.clientY - meme.y,
                };
              }}
              onPointerMove={(e) => {
                const d = drag.current;
                if (d?.id !== meme.id) return;
                setMemes((all) =>
                  all.map((m) =>
                    m.id === meme.id
                      ? { ...m, x: e.clientX - d.dx, y: e.clientY - d.dy }
                      : m,
                  ),
                );
              }}
              onPointerUp={() => (drag.current = null)}
              className={cn(
                "group pointer-events-auto absolute flex size-28 cursor-grab touch-none select-none flex-col items-center justify-center active:cursor-grabbing",
                slot.bg,
                frameClassName,
              )}
            >
              <span className="text-5xl">{slot.emoji}</span>
              <span className="text-[10px] font-medium opacity-60">
                your meme here
              </span>
              <button
                type="button"
                aria-label="Delete meme"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() =>
                  setMemes((all) => all.filter((m) => m.id !== meme.id))
                }
                className="absolute -right-2 -top-2 flex size-6 items-center justify-center rounded-full bg-black text-white opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100"
              >
                <X className="size-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
}
