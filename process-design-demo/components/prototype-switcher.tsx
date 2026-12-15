"use client";

// PROTOTYPE ONLY: floating bar to flip between throwaway UI variants. Delete with the prototype.
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

type Variant = { key: string; name: string };

export function PrototypeSwitcher({
  variants,
  current,
}: {
  variants: Variant[];
  current: string;
}) {
  const router = useRouter();
  const index = Math.max(0, variants.findIndex((v) => v.key === current));

  useEffect(() => {
    const go = (step: number) =>
      router.replace(
        `?variant=${variants[(index + step + variants.length) % variants.length].key}`,
        { scroll: false },
      );
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, [contenteditable]")) return;
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router, variants, index]);

  if (process.env.NODE_ENV === "production") return null;

  const step = (by: number) =>
    router.replace(
      `?variant=${variants[(index + by + variants.length) % variants.length].key}`,
      { scroll: false },
    );

  return (
    <div className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full bg-black px-3 py-2 text-sm font-semibold text-white shadow-lg">
      <button type="button" aria-label="Previous variant" onClick={() => step(-1)}>
        <ChevronLeft className="size-5" />
      </button>
      <span>
        {variants[index].key} ({variants[index].name})
      </span>
      <button type="button" aria-label="Next variant" onClick={() => step(1)}>
        <ChevronRight className="size-5" />
      </button>
    </div>
  );
}
