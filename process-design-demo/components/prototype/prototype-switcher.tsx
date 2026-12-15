"use client";

// PROTOTYPE: floating bar to flip between UI variants via ?variant=. Throwaway.

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export const VARIANTS = [
  { key: "A", name: "Pastel, board pieces only" },
  { key: "D", name: "Pastel, + all Buttons/Cards" },
  { key: "B", name: "Neo-brutalist" },
  { key: "C", name: "Internet-y gradient" },
];

export function PrototypeSwitcher({ current }: { current: string }) {
  const router = useRouter();
  const index = Math.max(
    0,
    VARIANTS.findIndex((v) => v.key === current),
  );

  function go(step: number) {
    const next = VARIANTS[(index + step + VARIANTS.length) % VARIANTS.length];
    router.replace(`?variant=${next.key}`);
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const el = document.activeElement as HTMLElement | null;
      if (el?.matches("input, textarea, [contenteditable]")) return;
      if (event.key === "ArrowLeft") go(-1);
      if (event.key === "ArrowRight") go(1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (process.env.NODE_ENV === "production") return null;

  return (
    <div className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full bg-black px-3 py-2 text-sm text-white shadow-2xl">
      <button aria-label="Previous variant" onClick={() => go(-1)}>
        <ChevronLeft className="size-5" />
      </button>
      <span className="min-w-52 text-center font-mono">
        {VARIANTS[index].key} ({VARIANTS[index].name})
      </span>
      <button aria-label="Next variant" onClick={() => go(1)}>
        <ChevronRight className="size-5" />
      </button>
    </div>
  );
}
