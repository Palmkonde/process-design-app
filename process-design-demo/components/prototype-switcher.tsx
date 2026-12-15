"use client";

// PROTOTYPE (throwaway): floating bar that flips ?variant= on the current page.
import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function PrototypeSwitcher({ variants }: { variants: Record<string, string> }) {
  const router = useRouter();
  const pathname = usePathname();
  const keys = Object.keys(variants);
  const current = useSearchParams().get("variant") ?? keys[0];
  const go = (step: number) => {
    const next = keys[(keys.indexOf(current) + step + keys.length) % keys.length];
    router.replace(`${pathname}?variant=${next}`);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, [contenteditable]")) return;
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (process.env.NODE_ENV === "production") return null;
  return (
    <div className="fixed bottom-4 left-1/2 z-[200] flex -translate-x-1/2 items-center gap-3 rounded-full bg-black px-4 py-2 font-mono text-sm text-white shadow-2xl">
      <button type="button" onClick={() => go(-1)} aria-label="Previous variant">←</button>
      <span>
        {current} ({variants[current]})
      </span>
      <button type="button" onClick={() => go(1)} aria-label="Next variant">→</button>
    </div>
  );
}
