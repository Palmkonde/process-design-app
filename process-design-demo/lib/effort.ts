// Step 5's Effort sizes and Capacity, shared with the Summary File.
export const EFFORT_POINTS = { S: 1, M: 2, L: 3 } as const;
export type Effort = keyof typeof EFFORT_POINTS;
export const DEFAULT_CAPACITY = 8;

// The points in the Sprint Backlog: the notes in a "now-…" box.
export const sprintPoints = (notes: { column: string; size: Effort }[]) =>
  notes.filter((n) => n.column.startsWith("now-")).reduce((sum, n) => sum + EFFORT_POINTS[n.size], 0);
