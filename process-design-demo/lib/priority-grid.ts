// Step 5's Priority Grid, Effort sizes and Capacity, shared with step 6 and the Summary File.

// A box's id is "<column>-<level>", and saved notes keep it (ADR-0002).
export const PRIORITY_COLUMNS = [
  { id: "now", name: "Sprint Backlog" },
  { id: "later", name: "Product Backlog" },
] as const;
export const PRIORITY_LEVELS = [
  { id: "high", name: "High" },
  { id: "mid", name: "Mid" },
  { id: "low", name: "Low" },
] as const;
export type Level = (typeof PRIORITY_LEVELS)[number]["id"];

/** Whether the box `boxId` is in that column. */
export const inColumn = (boxId: string, column: (typeof PRIORITY_COLUMNS)[number]["id"]) =>
  boxId.startsWith(`${column}-`);

export const EFFORT_POINTS = { S: 1, M: 2, L: 3 } as const;
export type Effort = keyof typeof EFFORT_POINTS;
export const DEFAULT_CAPACITY = 8;

// The points in the Sprint Backlog.
export const sprintPoints = (notes: { column: string; size: Effort }[]) =>
  notes.filter((n) => inColumn(n.column, "now")).reduce((sum, n) => sum + EFFORT_POINTS[n.size], 0);
