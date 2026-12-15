// Step 2's Answer: the 3 boxes, any of which may be blank.
export type ProblemStatementFields = {
  action: string;
  audience: string;
  goal: string;
};

// The Problem Statement as one sentence, without end punctuation: "How might we
// [Action] for [Audience] to [Goal]". A blank part is left out with its linking
// word ("for", "to"); with all 3 blank it is "". `part` formats each filled part.
// Shared by step 3 and the Summary File so their wording can't drift.
export function problemStatementSentence(
  s: ProblemStatementFields,
  part = (value: string) => value.replace(/\s*\n\s*/g, " "),
): string {
  const words = [
    ["", s.action],
    ["for ", s.audience],
    ["to ", s.goal],
  ]
    .filter(([, value]) => value.trim())
    .map(([link, value]) => link + part(value.trim()));
  return words.length ? ["How might we", ...words].join(" ") : "";
}
