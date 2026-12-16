import { userStorySentence, type DetailAnswer } from "@/lib/detail-answers";
import { sprintPoints, type Effort } from "@/lib/effort";
import { PROCESS_STEPS } from "@/lib/process-steps";
import { sprintGoalSentence, type SprintGoalFields } from "@/lib/sprint-goal";

// The Summary File: every step's Answer as one Markdown file, built when the
// visitor presses Done on the last step. Pure, so it is easy to test.

type Text = { id: string; text: string };
type Level = "high" | "mid" | "low";

export type SummaryData = {
  date: Date;
  problems: Text[];
  /** Step 1: the Chosen Problem's note id, if any. */
  chosenProblemId?: string;
  sprintGoal?: SprintGoalFields;
  ideas: Text[];
  detailAnswers: DetailAnswer[];
  /** Step 5: every idea, its Priority Grid box ("tray" or "<now|later>-<level>") and Effort. */
  priorities: { id: string; name: string; column: string; size: Effort }[];
  /** Step 5: the Capacity in effort points. */
  capacity: number;
  people: { id: string; name: string }[];
  /** Step 6: the Sprint Backlog notes, each with its owner (a person id or "tray") and Feeling caption. */
  owned: { id: string; name: string; column: string; level: Level; feeling?: string; worry?: boolean }[];
};

const LEVELS: { id: Level; name: string }[] = [
  { id: "high", name: "High" },
  { id: "mid", name: "Mid" },
  { id: "low", name: "Low" },
];

const NONE = "_Nothing yet._";

// One list item; a multi-line text keeps its lines with Markdown hard breaks.
const item = (text: string, indent = "") =>
  `${indent}- ${text.trim().split("\n").join(`  \n${indent}  `)}`;

const inline = (text: string) => text.trim().replace(/\s*\n\s*/g, " / ");

const heading = (id: number) => `## Step ${id}: ${PROCESS_STEPS[id].name}`;

const isoDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

export const summaryFileName = (date: Date) => `workshop-summary-${isoDate(date)}.md`;

export function buildSummaryMarkdown(data: SummaryData): string {
  const out: string[] = [`# Workshop summary`, "", `Date: ${isoDate(data.date)}`, ""];
  const filled = (list: Text[]) => list.filter((n) => n.text.trim());

  // Step 1
  out.push(heading(1), "");
  const problems = filled(data.problems);
  const problemItem = (n: Text) => item(n.id === data.chosenProblemId ? `${n.text.trim()} **(chosen)**` : n.text);
  out.push(...(problems.length ? problems.map(problemItem) : [NONE]), "");

  // Step 2
  out.push(heading(2), "");
  const sentence = data.sprintGoal ? sprintGoalSentence(data.sprintGoal, (value) => `**${inline(value)}**`) : "";
  out.push(sentence ? `${sentence}.` : NONE);
  out.push("");

  // Step 3
  const ideas = filled(data.ideas);
  out.push(heading(3), "");
  out.push(...(ideas.length ? ideas.map((n) => item(n.text)) : [NONE]), "");

  // Step 4
  out.push(heading(4), "");
  if (!ideas.length) out.push(NONE, "");
  for (const idea of ideas) {
    const story = userStorySentence(data.detailAnswers, idea.id);
    out.push(`### ${inline(idea.text)}`, "", story ? `${story}.` : "_No story yet._", "");
  }

  // Step 5
  out.push(heading(5), "");
  if (!data.priorities.length) out.push(NONE, "");
  else {
    out.push(`Sprint Backlog: ${sprintPoints(data.priorities)} of ${data.capacity} effort points.`, "");
    for (const when of [
      { id: "now", name: "Sprint Backlog" },
      { id: "later", name: "Product Backlog" },
    ]) {
      out.push(`### ${when.name}`, "");
      for (const level of LEVELS) {
        const names = data.priorities
          .filter((n) => n.column === `${when.id}-${level.id}`)
          .map((n) => `${inline(n.name)} (${n.size})`);
        out.push(`- **${level.name} value:** ${names.length ? names.join("; ") : "none"}`);
      }
      out.push("");
    }
    const unsorted = data.priorities.filter((n) => n.column === "tray");
    if (unsorted.length) {
      out.push("### Not sorted yet", "", ...unsorted.map((n) => item(`${n.name} (${n.size})`)), "");
    }
  }

  // Step 6
  out.push(heading(6), "");
  const levelName = (level: Level) => LEVELS.find((l) => l.id === level)?.name ?? level;
  if (!data.owned.length) out.push(NONE, "");
  for (const person of data.people) {
    const theirs = data.owned.filter((n) => n.column === person.id);
    out.push(`### ${inline(person.name)}`, "");
    out.push(
      ...(theirs.length
        ? theirs.map(
            (n) => `- ${inline(n.name)} (${levelName(n.level)}). Feeling: ${n.feeling ?? "not picked"}`,
          )
        : ["_No work._"]),
      "",
    );
  }
  const untaken = data.owned.filter((n) => n.column === "tray");
  if (untaken.length) out.push("### Not taken yet", "", ...untaken.map((n) => item(n.name)), "");
  const worries = data.owned.filter((n) => n.worry && n.column !== "tray");
  if (worries.length) {
    const nameOf = (id: string) => data.people.find((p) => p.id === id)?.name ?? "";
    out.push(
      "### Talk about these",
      "",
      ...worries.map((n) => `- ${inline(nameOf(n.column))}: ${inline(n.name)} (${n.feeling})`),
      "",
    );
  }
  const later = data.priorities.filter((n) => n.column.startsWith("later-"));
  if (later.length) out.push("### Not this sprint", "", ...later.map((n) => item(n.name)), "");

  return out.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd() + "\n";
}

// Starts a download of the file in the browser.
export function downloadMarkdown(fileName: string, markdown: string) {
  const url = URL.createObjectURL(new Blob([markdown], { type: "text/markdown;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
