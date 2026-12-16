import { createLocalStore } from "@/lib/local-store";

// A written Ghost Note: its idea (by id), its Detail Question (by id) and the text.
export type DetailAnswer = { ideaId: string; question: number; text: string };

// Step 4's Answer: later steps read the written notes with `detailAnswers.useStored()`.
// Kept apart from step 3's notes and the Sprint Board's (ADR-0002). Step 3 deletes an
// idea's entries together with the idea, so every entry here belongs to an existing idea.
export const detailAnswers = createLocalStore<DetailAnswer>("process-step-4:answers");

// The same 3 Detail Questions for every idea, in the order they are asked. `id` is what is
// saved: 0 and 1 were the first two questions, so their old answers carry over.
export const DETAIL_QUESTIONS = [
  { id: 2, lead: "As a", label: "As a… (who is it for?)" },
  { id: 0, lead: "I want", label: "I want… (what is it?)" },
  { id: 1, lead: "so that", label: "so that… (how does it help reach the Sprint Goal?)" },
];

// One idea's User Story, without end punctuation: "As a X, I want Y, so that Z". A blank
// part is left out with its linking words; with all 3 blank it is "".
export function userStorySentence(answers: DetailAnswer[], ideaId: string) {
  return DETAIL_QUESTIONS.flatMap(({ id, lead }) => {
    const text = answers.find((a) => a.ideaId === ideaId && a.question === id)?.text.trim();
    return text ? [`${lead} ${text.replace(/\s*\n\s*/g, " ")}`] : [];
  }).join(", ");
}
