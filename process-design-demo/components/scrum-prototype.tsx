"use client";

// PROTOTYPE (#50 option 1, throwaway): what the kit looks like with Scrum added where it fits.
// ?variant=now is today; any other variant shows the Scrum version. The variant follows you
// from step to step (ProcessShell keeps the query string), so you can walk the whole flow.
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { X } from "lucide-react";
import type { ProblemStatementFields } from "@/components/defining-the-problem-step";

export const SCRUM_VARIANTS = { now: "today", scrum: "Scrum (option 1)" };

export function useScrumVariant() {
  return useSearchParams().get("variant") ?? "now";
}

// Step 2's three fields read as a Sprint Goal instead of "How might we".
export const sprintGoal = (f?: ProblemStatementFields) =>
  f
    ? [f.audience && `By the end of this sprint, ${f.audience}`, f.action && `can ${f.action}`, f.goal && `so that ${f.goal}`]
        .filter(Boolean)
        .join(" ")
    : "";

export function SprintGoalBanner({ fields }: { fields?: ProblemStatementFields }) {
  const goal = sprintGoal(fields);
  return (
    <div className="rounded-2xl border-2 border-outline bg-note-1 p-4 shadow-hard-sm">
      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Sprint Goal</p>
      <p className="font-heading text-lg font-bold">{goal ? `${goal}.` : "Set it on step 2."}</p>
    </div>
  );
}

const DEFAULT_DONE = ["Someone else has checked it", "It works on the real thing, not just a sketch", "Shown to the team at the Sprint Review"];

// Definition of Done: in memory only, it's a prototype.
export function DefinitionOfDone() {
  const [items, setItems] = useState(DEFAULT_DONE);
  const [draft, setDraft] = useState("");
  return (
    <div className="flex flex-col gap-2 rounded-2xl border-2 border-outline bg-white p-4 shadow-hard-sm">
      <div>
        <h3 className="font-heading text-xl font-bold">Definition of Done</h3>
        <p className="text-sm text-muted-foreground">
          Every task above counts as done only when all of these are true. Agree on them as a team.
        </p>
      </div>
      <ul className="flex flex-col gap-1">
        {items.map((item) => (
          <li key={item} className="flex items-center gap-2 text-sm font-medium">
            <span aria-hidden>☐</span>
            {item}
            <button type="button" aria-label={`Remove ${item}`} onClick={() => setItems(items.filter((i) => i !== item))}>
              <X className="size-3.5" />
            </button>
          </li>
        ))}
      </ul>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (draft.trim()) setItems([...items, draft.trim()]);
          setDraft("");
        }}
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Add a rule, e.g. tested on a phone"
          className="flex-1 rounded-lg border-2 border-outline px-2 py-1 text-sm"
        />
        <button type="submit" className="rounded-lg border-2 border-outline px-3 text-sm font-bold">
          Add
        </button>
      </form>
    </div>
  );
}
