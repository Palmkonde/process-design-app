import { FileText } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { PRODUCT_NAME } from "@/lib/product";
import { PROCESS_STEPS, type ProcessStepShape } from "@/lib/process-steps";
import { cn } from "@/lib/utils";

// Landing Page: what the tool is, the 7 steps, and Start.

// One line per step, keyed by step id. Names come from PROCESS_STEPS.
const STEP_LINES: Record<number, string> = {
  0: "Warm up together with a quick drawing game.",
  1: "Put every problem you see on a sticky note.",
  2: "Turn them into one clear problem statement.",
  3: "Write as many ideas as you can.",
  4: "Say what each idea is and how it solves the problem.",
  5: "Sort the ideas: how important, and now or later.",
  6: "Give every task for this sprint an owner, and say how you feel.",
};

const NOTE = ["bg-note-1", "bg-note-2", "bg-note-3"];
const TILT = ["-rotate-1", "rotate-1"];

// The thinking shape of a step, drawn small beside its number.
function Shape({ shape }: { shape: ProcessStepShape }) {
  const props = {
    className: "size-5 fill-white stroke-outline",
    strokeWidth: 2,
    strokeLinejoin: "round" as const,
  };
  return (
    <svg viewBox="0 0 24 24" aria-hidden {...props}>
      {shape === "circle" && <circle cx="12" cy="12" r="9" />}
      {shape === "square" && <rect x="3.5" y="3.5" width="17" height="17" rx="1" />}
      {shape === "open_triangle" && <path d="M3 12 21 3v18Z" />}
      {shape === "close_triangle" && <path d="M21 12 3 3v18Z" />}
      {shape === "star" && (
        <path d="m12 2.5 2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5-4.9-4.5 6.6-.8Z" />
      )}
    </svg>
  );
}

export default function Home() {
  const start = cn(
    buttonVariants({ size: "lg" }),
    "h-12 rounded-xl border-2 border-outline px-8 font-heading text-lg font-bold shadow-hard",
  );

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-16 px-6 py-12">
      <section className="flex flex-col items-center gap-8 text-center md:flex-row md:text-left">
        <Image
          src="/memes/team.svg"
          alt="Team"
          width={160}
          height={160}
          priority
          className="size-36 shrink-0 -rotate-3 rounded-2xl border-2 border-outline shadow-hard md:size-40"
        />
        <div className="flex flex-col items-center gap-4 md:items-start">
          <h1 className="font-heading text-5xl font-bold tracking-tight">{PRODUCT_NAME}</h1>
          <p className="max-w-xl text-lg text-muted-foreground">
            Go from a fuzzy problem to a first sprint where everyone knows their work. Seven
            short steps on one shared screen, no facilitator needed.
          </p>
          <Link href="/process" className={start}>
            Start
          </Link>
        </div>
      </section>

      <section className="flex flex-col gap-6" aria-labelledby="steps-heading">
        <div>
          <h2 id="steps-heading" className="font-heading text-3xl font-bold">
            The 7 steps
          </h2>
          <p className="text-sm text-muted-foreground">
            Each step hands its answer to the next one. You can always go back.
          </p>
        </div>
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PROCESS_STEPS.map((step, i) => (
            <li
              key={step.id}
              className={cn(
                "flex flex-col gap-2 rounded-sm border-2 border-outline p-4 shadow-hard",
                NOTE[i % NOTE.length],
                TILT[i % TILT.length],
              )}
            >
              <div className="flex items-center gap-2">
                <span className="font-heading text-2xl font-bold">{step.id}</span>
                <span className="flex gap-0.5">
                  {step.shapes.map((shape) => (
                    <Shape key={shape} shape={shape} />
                  ))}
                </span>
              </div>
              <h3 className="font-heading text-lg leading-tight font-bold">{step.name}</h3>
              <p className="text-sm">{STEP_LINES[step.id]}</p>
            </li>
          ))}
          <li className="flex flex-col gap-2 rounded-2xl border-2 border-dashed border-outline/40 p-4">
            <FileText className="size-6" aria-hidden />
            <h3 className="font-heading text-lg leading-tight font-bold">Summary file</h3>
            <p className="text-sm text-muted-foreground">
              At the end you get a summary file of every step, ready to keep or share.
            </p>
          </li>
        </ol>
      </section>
    </main>
  );
}
