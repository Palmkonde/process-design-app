"use client";

// PROTOTYPE (throwaway, branch prototype/welcome-tour): does a Welcome Tour feel
// better as a floating tooltip (A) or a fixed bottom dialog (B)? Switch with
// ?variant=A|B or the ← → keys. Do not merge to main.

import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { EVENTS, STATUS, useJoyride, type TooltipRenderProps } from "react-joyride";

const SEEN_KEY = "welcome-tour:seen";
export const REPLAY_EVENT = "welcome-tour:replay";
const VARIANTS = ["A", "B"] as const;

type Face = { src: string; pos: string };
const FACE = {
  fate: { src: "/faces/1.png", pos: "center bottom" },
  thumbs: { src: "/faces/2.png", pos: "center bottom" },
  really: { src: "/faces/3.png", pos: "center bottom" },
  thumb: { src: "/faces/4.png", pos: "left bottom" },
} satisfies Record<string, Face>;

// DRAFT copy and face mapping, both to be edited by the team.
const STEPS = [
  { target: '[data-tour="title"]', title: "Hello!", content: "Welcome to the Sprint Board. I'll show you around, it takes 20 seconds.", data: FACE.thumbs },
  { target: '[data-tour="add"]', title: "Add a sticky note", content: "Type some work here and hit Add. Boom, a sticky note.", data: FACE.thumb },
  { target: '[data-tour="columns"]', title: "Three columns", content: "Left to right is how far along the work is. Do you get it?", data: FACE.really },
  { target: '[data-tour="columns"] > div > div:first-child', title: "Drag them", content: "Made progress? Drag the note to the next column. Really, that's it.", data: FACE.really },
  { target: '[data-tour="memes"]', title: "Meme Stickers", content: "Click a face to slap a Meme Sticker anywhere. Pure decoration.", data: FACE.thumbs },
  { target: '[data-tour="title"]', title: "That's all", content: "Now go plan your sprint. Hit the ? to see this again.", data: FACE.fate },
].map((s) => ({ ...s, skipBeacon: true, placement: "bottom" as const }));

type CardProps = {
  index: number;
  size: number;
  title?: React.ReactNode;
  content: React.ReactNode;
  onBack?: () => void;
  onNext: () => void;
  onSkip: () => void;
};

function TourCard({ index, size, title, content, onBack, onNext, onSkip }: CardProps) {
  const last = index === size - 1;
  return (
    <div className="w-80 rounded-2xl border-2 border-outline bg-note-1 p-4 shadow-hard">
      {title && <p className="font-heading text-lg font-bold">{title}</p>}
      <p className="mt-1 text-sm font-semibold">{content}</p>
      <div className="mt-3 flex gap-1">
        {Array.from({ length: size }, (_, i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= index ? "bg-outline" : "bg-outline/20"}`} />
        ))}
      </div>
      <div className="mt-3 flex items-center gap-2">
        <button type="button" onClick={onSkip} className="text-xs underline">
          Skip tour
        </button>
        <span className="flex-1" />
        {onBack && index > 0 && (
          <button type="button" onClick={onBack} className="rounded-lg border-2 border-outline bg-white px-3 py-1 text-sm font-bold">
            Back
          </button>
        )}
        <button type="button" onClick={onNext} className="rounded-lg border-2 border-outline bg-primary px-3 py-1 text-sm font-bold shadow-hard-sm">
          {last ? "Done" : "Next"}
        </button>
      </div>
    </div>
  );
}

// Variant A: Joyride positions the card next to the highlighted part.
function FloatingTooltip({ index, size, step, backProps, primaryProps, skipProps }: TooltipRenderProps) {
  return (
    <TourCard
      index={index}
      size={size}
      title={step.title}
      content={step.content}
      onBack={backProps.onClick as () => void}
      onNext={primaryProps.onClick as () => void}
      onSkip={skipProps.onClick as () => void}
    />
  );
}

function PrototypeSwitcher({ current }: { current: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const go = (step: number) => {
    const next = VARIANTS[(VARIANTS.indexOf(current as "A") + step + VARIANTS.length) % VARIANTS.length];
    router.replace(`${pathname}?variant=${next}`);
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.matches("input,textarea,[contenteditable]")) return;
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  return (
    <div className="fixed bottom-3 left-1/2 z-[10002] flex -translate-x-1/2 items-center gap-3 rounded-full bg-black px-4 py-2 text-sm text-white shadow-lg">
      <button type="button" onClick={() => go(-1)}>←</button>
      <span>{current === "A" ? "A (floating tooltip)" : "B (fixed bottom dialog)"}</span>
      <button type="button" onClick={() => go(1)}>→</button>
    </div>
  );
}

export function WelcomeTourPrototype() {
  const variant = useSearchParams().get("variant") === "B" ? "B" : "A";
  const [run, setRun] = useState(false);

  const { controls, state, Tour } = useJoyride({
    steps: STEPS,
    run,
    continuous: true,
    options: { zIndex: 9000, overlayColor: "rgba(20,15,5,0.65)", spotlightPadding: 8, spotlightRadius: 16 },
    tooltipComponent: variant === "A" ? FloatingTooltip : () => null,
    onEvent: (data) => {
      if (data.type === EVENTS.TOUR_END || data.status === STATUS.SKIPPED || data.status === STATUS.FINISHED) {
        localStorage.setItem(SEEN_KEY, "1");
        setRun(false);
      }
    },
  });

  useEffect(() => {
    // localStorage is browser-only, so the first-visit check has to run after mount.
    // oxlint-disable-next-line react/set-state-in-effect
    if (!localStorage.getItem(SEEN_KEY)) setRun(true);
    const replay = () => {
      setRun(true);
      controls.start(0);
    };
    window.addEventListener(REPLAY_EVENT, replay);
    return () => window.removeEventListener(REPLAY_EVENT, replay);
    // eslint-disable-next-line
  }, []);

  const running = run && state.status === STATUS.RUNNING;
  const step = STEPS[state.index];

  return (
    <>
      {Tour}
      {running && step && (
        <>
          {/* Tour Guide: fixed bottom-left, face swaps per step. */}
          <div className="pointer-events-none fixed bottom-0 left-0 z-[9500] h-56 w-56">
            <Image
              key={step.data.src}
              src={step.data.src}
              alt="Tour Guide"
              width={448}
              height={448}
              priority
              className="size-full object-cover"
              style={{ objectPosition: step.data.pos }}
            />
          </div>
          {variant === "B" && (
            <div className="fixed bottom-16 left-56 z-[9500]">
              <TourCard
                index={state.index}
                size={state.size}
                title={step.title}
                content={step.content}
                onBack={() => controls.prev()}
                onNext={() => controls.next()}
                onSkip={() => controls.skip()}
              />
            </div>
          )}
        </>
      )}
      <PrototypeSwitcher current={variant} />
    </>
  );
}

export function ReplayTourButton() {
  return (
    <button
      type="button"
      title="Replay the Welcome Tour"
      onClick={() => window.dispatchEvent(new Event(REPLAY_EVENT))}
      className="size-10 rounded-full border-2 border-outline bg-white font-heading text-lg font-bold shadow-hard-sm"
    >
      ?
    </button>
  );
}
