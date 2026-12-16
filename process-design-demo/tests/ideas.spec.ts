import { expect, test, type Page } from "@playwright/test";

const step = (page: Page, n: number) => page.getByRole("button", { name: new RegExp(`^${n}`) });
const done = (page: Page) => page.getByRole("button", { name: "Done" });
const add = (page: Page) => page.getByRole("button", { name: "Add Sticky Note" });
const notes = (page: Page) => page.getByRole("textbox", { name: "Sticky Note" });

// Open step 3 directly.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("welcome-tour:step-3:seen", "1"));
  await page.goto("/process/3");
});

test("shows the title and adds a note with the cursor in it", async ({ page }) => {
  await expect(page.getByRole("heading", { name: "Generate Ideas" })).toBeVisible();
  await add(page).click();
  await expect(notes(page)).toHaveCount(1);
  await expect(notes(page)).toBeFocused();
  await page.keyboard.type("first line");
  await page.keyboard.press("Enter");
  await page.keyboard.type("second line");
  await expect(notes(page)).toHaveValue("first line\nsecond line");
});

test("clicking a note's text edits it", async ({ page }) => {
  await add(page).click();
  await page.keyboard.type("typo");
  await page.getByRole("heading", { name: "Generate Ideas" }).click(); // blur
  await note(page, 0).dblclick();
  await page.keyboard.press("End");
  await page.keyboard.type("s fixed");
  await expect(notes(page)).toHaveValue("typos fixed");
});

test("a note left empty disappears when focus leaves it", async ({ page }) => {
  await add(page).click();
  await expect(notes(page)).toHaveCount(1);
  await page.getByRole("heading", { name: "Generate Ideas" }).click();
  await expect(notes(page)).toHaveCount(0);
});

test("X deletes a note permanently", async ({ page }) => {
  await add(page).click();
  await page.keyboard.type("nobody wants this");
  await page.getByRole("button", { name: "Delete Sticky Note" }).click();
  await expect(notes(page)).toHaveCount(0);
  await page.reload();
  await expect(add(page)).toBeVisible();
  await expect(notes(page)).toHaveCount(0);
});

test("a note shows no date, and notes cycle the pastel colours", async ({ page }) => {
  const colours: string[] = [];
  for (let i = 0; i < 4; i++) {
    await add(page).click();
    await page.keyboard.type(`idea ${i}`);
    await page.getByRole("heading", { name: "Generate Ideas" }).click();
  }
  await expect(page.getByText(/^\d{1,2} [A-Z][a-z]{2}$/)).toHaveCount(0);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("process-step-3:sticky-notes")!));
  for (const note of saved) expect(note.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  for (let i = 0; i < 4; i++) {
    colours.push(
      await page
        .getByTestId("sticky-note")
        .nth(i)
        .evaluate((el) => getComputedStyle(el).backgroundColor),
    );
  }
  expect(new Set(colours.slice(0, 3)).size).toBe(3);
  expect(colours[3]).toBe(colours[0]);
});

test("notes survive a reload and leaving and returning to step 3", async ({ page }) => {
  await add(page).click();
  await page.keyboard.type("keep me");
  await page.getByRole("heading", { name: "Generate Ideas" }).click();
  await step(page, 1).click();
  await step(page, 3).click();
  await expect(notes(page)).toHaveValue("keep me");
  await page.reload();
  await expect(notes(page)).toHaveValue("keep me");
});

const note = (page: Page, n: number) => page.getByTestId("sticky-note").nth(n);

async function addTwoNotes(page: Page) {
  for (const text of ["one", "two"]) {
    await add(page).click();
    await page.keyboard.type(text);
  }
  // Click the heading so the last note loses focus without being empty.
  await page.getByRole("heading", { name: "Generate Ideas" }).click();
}

async function dragBy(page: Page, n: number, dx: number, dy: number) {
  const box = (await note(page, n).boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx / 2, y + dy / 2, { steps: 4 });
  await page.mouse.move(x + dx, y + dy, { steps: 4 });
  await page.mouse.up();
}

test("dragging a note moves only that note and it stays where it was dropped", async ({ page }) => {
  await addTwoNotes(page);
  const before0 = (await note(page, 0).boundingBox())!;
  const before1 = (await note(page, 1).boundingBox())!;
  await dragBy(page, 0, 60, 90);
  const after0 = (await note(page, 0).boundingBox())!;
  expect(after0.x - before0.x).toBeCloseTo(60, 0);
  expect(after0.y - before0.y).toBeCloseTo(90, 0);
  expect(await note(page, 1).boundingBox()).toEqual(before1);
  await expect(notes(page).nth(0)).toHaveValue("one");
});

test("a note drags by its text every time; a single click only selects, a double-click edits", async ({ page }) => {
  await addTwoNotes(page);
  const start = (await note(page, 0).boundingBox())!;
  await dragBy(page, 0, 30, 50);
  await dragBy(page, 0, 20, 40); // a second press on the same text still moves it
  const end = (await note(page, 0).boundingBox())!;
  expect(end.x - start.x).toBeCloseTo(50, 0);
  expect(end.y - start.y).toBeCloseTo(90, 0);
  await expect(notes(page).nth(0)).not.toBeFocused();

  await note(page, 0).dblclick();
  await expect(notes(page).nth(0)).toBeFocused();
  await page.keyboard.press("End");
  await page.keyboard.type("!");
  await expect(notes(page).nth(0)).toHaveValue("one!");
});

test("a dragged note keeps its place after a reload and after leaving step 3", async ({ page }) => {
  await addTwoNotes(page);
  await dragBy(page, 1, 40, 120);
  const moved = (await note(page, 1).boundingBox())!;
  await step(page, 1).click();
  await step(page, 3).click();
  expect(await note(page, 1).boundingBox()).toEqual(moved);
  await page.reload();
  expect(await note(page, 1).boundingBox()).toEqual(moved);
});


test("Done is disabled until the canvas has a note", async ({ page }) => {
  await expect(done(page)).toBeDisabled();
  await add(page).click();
  await page.keyboard.type("an idea");
  await expect(done(page)).toBeEnabled();
  await page.getByRole("button", { name: "Delete Sticky Note" }).click();
  await expect(done(page)).toBeDisabled();
});

async function writeNotes(page: Page, ...texts: string[]) {
  for (const t of texts) {
    await add(page).click();
    await page.keyboard.type(t);
    await page.getByRole("heading", { name: "Generate Ideas" }).click();
  }
}

test("Done marks step 3 done and opens step 4 with the notes", async ({ page }) => {
  await writeNotes(page, "plant trees", "fix the bus");
  await done(page).click();
  await expect(step(page, 4)).toHaveAttribute("aria-current", "step");
  await expect(step(page, 3).locator("svg")).toBeVisible();
  await expect(page.getByTestId("idea-chip").filter({ hasText: "plant trees" })).toBeVisible();
  await expect(page.getByTestId("idea-chip").filter({ hasText: "fix the bus" })).toBeVisible();
});

test("editing or deleting notes after Done leaves step 3 done and updates step 4", async ({ page }) => {
  await writeNotes(page, "plant trees", "fix the bus");
  await done(page).click();
  await step(page, 3).click();
  await page.getByRole("button", { name: "Delete Sticky Note" }).first().click();
  await note(page, 0).dblclick();
  await page.keyboard.type(" now");
  await step(page, 4).click();
  await expect(step(page, 3).locator("svg")).toBeVisible();
  await expect(page.getByTestId("idea-chip").filter({ hasText: "plant trees" })).toHaveCount(0);
  await expect(page.getByTestId("idea-chip").filter({ hasText: "fix the bus now" })).toBeVisible();
});

test("in a note being edited, a press places the caret and drag-selects text without moving the note", async ({ page }) => {
  await add(page).click();
  await page.keyboard.type("hello brave new world");
  const before = (await note(page, 0).boundingBox())!;
  const box = (await notes(page).boundingBox())!;
  const sel = () =>
    notes(page).evaluate((el) => {
      const t = el as HTMLTextAreaElement;
      return [t.selectionStart, t.selectionEnd];
    });

  await page.mouse.click(box.x + 40, box.y + 12);
  const [caret, caretEnd] = await sel();
  expect(caret).toBe(caretEnd);
  expect(caret).toBeGreaterThan(0);
  expect(caret).toBeLessThan("hello brave new world".length);

  await page.mouse.move(box.x + 6, box.y + 12);
  await page.mouse.down();
  await page.mouse.move(box.x + 100, box.y + 12, { steps: 6 });
  await page.mouse.up();
  const [start, end] = await sel();
  expect(end - start).toBeGreaterThan(3);
  expect(await note(page, 0).boundingBox()).toEqual(before);
});

test("a focused note can still be dragged by its non-text area", async ({ page }) => {
  await add(page).click();
  await page.keyboard.type("grab me");
  const box = (await note(page, 0).boundingBox())!;
  const x = box.x + box.width - 20;
  const y = box.y + box.height - 10; // the date row, below the text
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 30, y + 40, { steps: 5 });
  await page.mouse.up();
  const after = (await note(page, 0).boundingBox())!;
  expect(after.y - box.y).toBeCloseTo(40, 0);
});

test("new notes land inside the canvas, past eight notes and after a deletion, never on another note", async ({ page }) => {
  const canvas = (await page.getByTestId("ink-canvas").boundingBox())!;
  const starts = async () => {
    const boxes = await page.getByTestId("sticky-note").evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.x, y: r.y, right: r.right, bottom: r.bottom };
      }),
    );
    for (const b of boxes) {
      expect(b.x).toBeGreaterThanOrEqual(canvas.x - 6);
      expect(b.y).toBeGreaterThanOrEqual(canvas.y - 6);
      expect(b.right).toBeLessThanOrEqual(canvas.x + canvas.width + 6);
      expect(b.bottom).toBeLessThanOrEqual(canvas.y + canvas.height + 6);
    }
    return boxes.map((b) => `${Math.round(b.x)},${Math.round(b.y)}`);
  };
  for (let i = 0; i < 12; i++) {
    await add(page).click();
    await page.keyboard.type(`n${i}`);
  }
  expect(new Set(await starts()).size).toBe(12);

  await page.getByRole("button", { name: "Delete Sticky Note" }).nth(2).click();
  await add(page).click();
  await page.keyboard.type("again");
  await expect(page.getByTestId("sticky-note")).toHaveCount(12);
  expect(new Set(await starts()).size).toBe(12);
});

const goalLine = (page: Page) => page.getByTestId("sprint-goal");

async function seedGoal(page: Page, fields: { action: string; audience: string; goal: string }) {
  await page.evaluate((f) => {
    localStorage.setItem("process-step-2:problem-statement", JSON.stringify([f]));
    localStorage.setItem("welcome-tour:step-2:seen", "1");
  }, fields);
  await page.reload();
}

test("shows step 2's Sprint Goal as one read-only sentence", async ({ page }) => {
  await seedGoal(page, { action: "borrow in one minute", audience: "students", goal: "fines drop" });
  await expect(goalLine(page)).toContainText("By the end of this sprint, students can borrow in one minute so that fines drop.");
  await expect(goalLine(page).getByRole("textbox")).toHaveCount(0);
});

test("a blank part is left out with its linking words", async ({ page }) => {
  await seedGoal(page, { action: "borrow in one minute", audience: " ", goal: "fines drop" });
  await expect(goalLine(page)).toContainText("By the end of this sprint, can borrow in one minute so that fines drop.");
});

test("with all of step 2 blank, no Sprint Goal is shown", async ({ page }) => {
  await seedGoal(page, { action: "", audience: " ", goal: "" });
  await expect(page.getByRole("heading", { name: "Generate Ideas" })).toBeVisible();
  await expect(goalLine(page)).toHaveCount(0);
  await expect(page.getByText("By the end of this sprint")).toHaveCount(0);
});

test("changing step 2 updates the Sprint Goal on step 3", async ({ page }) => {
  await seedGoal(page, { action: "cut the queue", audience: "", goal: "" });
  await step(page, 2).click();
  await page.getByRole("textbox", { name: "Why" }).fill("we save time");
  await step(page, 3).click();
  await expect(goalLine(page)).toContainText("By the end of this sprint, can cut the queue so that we save time.");
});

test("at phone width the Sprint Goal and the Hint are both visible, and the Hint still changes", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await seedGoal(page, { action: "borrow in one minute", audience: "students", goal: "fines drop" });
  await expect(goalLine(page)).toBeInViewport();
  const hint = page.getByTestId("hint");
  await expect(hint).toBeInViewport();
  const first = await hint.innerText();
  await hint.click();
  await expect(hint).not.toHaveText(first);
});
