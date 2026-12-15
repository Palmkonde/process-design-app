"use client";

import { problemStatement } from "@/components/defining-the-problem-step";
import { problemStatementSentence } from "@/lib/problem-statement";

// Step 2's Problem Statement as one sentence, always the current Answer; "" when step 2 is blank.
export function useProblemStatementSentence() {
  const [fields] = problemStatement.useStored();
  return fields ? problemStatementSentence(fields) : "";
}

// The Problem Statement, read-only, as a question. Nothing at all when step 2 is blank.
export function ProblemStatementLine() {
  const sentence = useProblemStatementSentence();
  if (!sentence) return null;
  return (
    <p
      data-testid="problem-statement"
      data-tour="problem-statement"
      className="max-w-full rounded-xl border-2 border-outline bg-note-1 px-3 py-2 font-heading text-lg font-bold shadow-hard-sm"
    >
      {sentence}?
    </p>
  );
}
