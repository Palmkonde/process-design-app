// Step 2's Answer: the 3 boxes, any of which may be blank. The field names are the
// ones already saved in browsers: audience is "who", action "what", goal "why".
export type SprintGoalFields = {
  action: string;
  audience: string;
  goal: string;
};

// The Sprint Goal as one sentence, without end punctuation: "By the end of this
// sprint, [who] can [what] so that [why]". A blank part is left out with its linking
// words ("can", "so that"); with all 3 blank it is "". `part` formats each filled part.
// Shared by every page that shows it and the Summary File so their wording can't drift.
export function sprintGoalSentence(
  s: SprintGoalFields,
  part = (value: string) => value.replace(/\s*\n\s*/g, " "),
): string {
  const words = [
    ["", s.audience],
    ["can ", s.action],
    ["so that ", s.goal],
  ]
    .filter(([, value]) => value.trim())
    .map(([link, value]) => link + part(value.trim()));
  return words.length ? ["By the end of this sprint,", ...words].join(" ") : "";
}
