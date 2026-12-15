"use client";

import { X } from "lucide-react";
import Image from "next/image";
import { useRef } from "react";
import { createLocalStore } from "@/lib/local-store";

// The team's meme pictures live in public/memes/. To add one, drop the file
// there and add a line here.
const MEMES = [
  { id: "frog", label: "Frog", src: "/memes/frog.svg" },
  { id: "this-is-fine", label: "This is fine", src: "/memes/this-is-fine.svg" },
  { id: "cat", label: "Cat", src: "/memes/cat.svg" },
  { id: "ship-it", label: "Ship it", src: "/memes/ship-it.svg" },
];

type MemeSticker = { id: string; meme: string; x: number; y: number };

const store = createLocalStore<MemeSticker>("sprint-board:meme-stickers");

const SIZE = 112; // px, matches size-28

export function MemeStickers() {
  const stickers = store.useStored();
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null);

  function add(meme: string) {
    store.save([
      ...stickers,
      {
        id: crypto.randomUUID(),
        meme,
        x: 100 + Math.random() * Math.max(100, window.innerWidth - 300),
        y: 100 + Math.random() * Math.max(100, window.innerHeight - 300),
      },
    ]);
  }

  return (
    <>
      <div className="flex items-center gap-2 rounded-full border-2 border-outline bg-white p-1.5 shadow-hard-sm">
        {MEMES.map((meme) => (
          <button
            key={meme.id}
            type="button"
            title={`Add "${meme.label}" Meme Sticker`}
            onClick={() => add(meme.id)}
            className="size-10 overflow-hidden rounded-full transition-transform hover:scale-110 active:scale-95"
          >
            <Image src={meme.src} alt={meme.label} width={40} height={40} />
          </button>
        ))}
      </div>

      <div className="pointer-events-none fixed inset-0 z-40">
        {stickers.map((sticker) => {
          const meme = MEMES.find((m) => m.id === sticker.meme);
          if (!meme) return null;
          return (
            <div
              key={sticker.id}
              // min() keeps a saved position on screen after a smaller window.
              style={{
                left: `min(${sticker.x}px, calc(100vw - ${SIZE}px))`,
                top: `min(${sticker.y}px, calc(100vh - ${SIZE}px))`,
              }}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                drag.current = {
                  id: sticker.id,
                  dx: e.clientX - sticker.x,
                  dy: e.clientY - sticker.y,
                };
              }}
              onPointerMove={(e) => {
                const d = drag.current;
                if (d?.id !== sticker.id) return;
                store.save(
                  stickers.map((s) =>
                    s.id === sticker.id
                      ? { ...s, x: e.clientX - d.dx, y: e.clientY - d.dy }
                      : s,
                  ),
                );
              }}
              onPointerUp={() => (drag.current = null)}
              className="group pointer-events-auto absolute size-28 cursor-grab touch-none select-none rounded-2xl border-2 border-outline bg-white shadow-hard active:cursor-grabbing"
            >
              <Image
                src={meme.src}
                alt={meme.label}
                width={SIZE}
                height={SIZE}
                draggable={false}
                className="size-full rounded-[0.85rem] object-cover"
              />
              <button
                type="button"
                aria-label={`Delete ${meme.label} Meme Sticker`}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => store.save(stickers.filter((s) => s.id !== sticker.id))}
                className="absolute -right-2 -top-2 flex size-6 items-center justify-center rounded-full bg-outline text-white opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100"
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
