import { createLocalStore } from "@/lib/local-store";

// A written Ghost Note: its idea (by id), its Detail Question (by position) and the text.
export type DetailAnswer = { ideaId: string; question: number; text: string };

// Step 4's Answer: later steps read the written notes with `detailAnswers.useStored()`.
// Kept apart from step 3's notes and the Sprint Board's (ADR-0002). Step 3 deletes an
// idea's entries together with the idea, so every entry here belongs to an existing idea.
export const detailAnswers = createLocalStore<DetailAnswer>("process-step-4:answers");
