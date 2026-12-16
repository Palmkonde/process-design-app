// Mirrors the table in docs/agents/ownership.md. Keep the two in sync.
export type ProcessStepShape = "star" | "square" | "circle" | "open_triangle" | "close_triangle";

export type ProcessStepMeta = {
  id: number;
  name: string;
  /** Provisional until the owner finalizes it; see nameFinal. */
  nameFinal: boolean;
  /** What a shape means beyond being the step's icon is not decided yet. */
  shapes: ProcessStepShape[];
  owner: "Eng" | "Palm" | "Soda";
};

export const PROCESS_STEPS: ProcessStepMeta[] = [
  { id: 0, name: "Ice Breaking", nameFinal: true, shapes: ["star"], owner: "Eng" },
  { id: 1, name: "Discovering Problems", nameFinal: true, shapes: ["open_triangle", "close_triangle"], owner: "Eng" },
  { id: 2, name: "Set the Sprint Goal", nameFinal: true, shapes: ["square"], owner: "Eng" },
  { id: 3, name: "Ideate", nameFinal: false, shapes: ["open_triangle"], owner: "Palm" },
  { id: 4, name: "Write the Product Backlog", nameFinal: false, shapes: ["circle"], owner: "Palm" },
  { id: 5, name: "Order the Product Backlog", nameFinal: false, shapes: ["square", "close_triangle"], owner: "Soda" },
  { id: 6, name: "Assign Task", nameFinal: true, shapes: ["star"], owner: "Soda" },
];
