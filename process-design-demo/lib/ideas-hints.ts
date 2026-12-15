// Hints for step 3: one is picked at random each time the step opens.
export const HINTS = [
  "What should the idea solve?",
  "Who would use this idea?",
  "What is the smallest version you could try?",
  "What would make this idea fail?",
  "What do you wish already existed?",
];

// A random Hint other than `current`; the same one only if it is the only one.
export function otherHint(current: string): string {
  const others = HINTS.filter((h) => h !== current);
  return others[Math.floor(Math.random() * others.length)] ?? current;
}
