import { expect, test, type Page } from "@playwright/test";

const step = (page: Page, n: number) => page.getByRole("button", { name: new RegExp(`^${n}`) });
const done = (page: Page) => page.getByRole("button", { name: "Done" });
const add = (page: Page) => page.getByRole("button", { name: "Add Sticky Note" });
const notes = (page: Page) => page.getByRole("textbox", { name: "Sticky Note" });
const heading = (page: Page) => page.getByRole("heading", { name: "The thing I feel ..., in my daily life." });

// Open step 1 directly, with its Welcome Tour already marked seen: these
// tests are about the board, not the tour (see welcome-tour.spec.ts).
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("welcome-tour:step-1:seen", "1"));
  await page.goto("/process/1");
});

test("shows the prompt and the 4 Quadrants", async ({ page }) => {
  await expect(heading(page)).toBeVisible();
  for (const name of ["Bottleneck", "Annoyance", "Discomfort", "Complication"]) {
    await expect(page.getByText(name, { exact: true })).toBeVisible();
  }
});

test("has no Hint and no drawing layer, unlike step 3", async ({ page }) => {
  await expect(page.getByTestId("hint")).toHaveCount(0);
  await expect(page.getByTestId("ink-canvas")).toHaveCount(0);
});

test("adds a note with the cursor in it", async ({ page }) => {
  await add(page).click();
  await expect(notes(page)).toHaveCount(1);
  await expect(notes(page)).toBeFocused();
  await page.keyboard.type("meetings run long");
  await expect(notes(page)).toHaveValue("meetings run long");
});

test("a note left empty disappears when focus leaves it", async ({ page }) => {
  await add(page).click();
  await expect(notes(page)).toHaveCount(1);
  await heading(page).click();
  await expect(notes(page)).toHaveCount(0);
});

test("X deletes a note permanently", async ({ page }) => {
  await add(page).click();
  await page.keyboard.type("nobody wants this");
  await page.getByRole("button", { name: "Delete Sticky Note" }).click();
  await expect(notes(page)).toHaveCount(0);
  await page.reload();
  await expect(notes(page)).toHaveCount(0);
});

test("notes survive a reload and leaving and returning to step 1", async ({ page }) => {
  await add(page).click();
  await page.keyboard.type("keep me");
  await heading(page).click();
  await step(page, 0).click();
  await step(page, 1).click();
  await expect(notes(page)).toHaveValue("keep me");
  await page.reload();
  await expect(notes(page)).toHaveValue("keep me");
});

const note = (page: Page, n: number) => page.getByTestId("sticky-note").nth(n);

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

test("a note can be dragged freely across the whole board, between Quadrants", async ({ page }) => {
  await add(page).click();
  await page.keyboard.type("one");
  await heading(page).click();
  const before = (await note(page, 0).boundingBox())!;
  // Drag from wherever it landed toward the far corner, crossing quadrant boundaries.
  await dragBy(page, 0, 220, 160);
  const after = (await note(page, 0).boundingBox())!;
  expect(after.x - before.x).toBeCloseTo(220, 0);
  expect(after.y - before.y).toBeCloseTo(160, 0);
  await expect(notes(page).nth(0)).toHaveValue("one");
});

test("a note drags by its text every time; a single click only selects, a double-click edits", async ({ page }) => {
  await add(page).click();
  await page.keyboard.type("one");
  await heading(page).click();
  const start = (await note(page, 0).boundingBox())!;
  await dragBy(page, 0, 30, 50);
  await dragBy(page, 0, 20, 40); // a second press on the same text still moves it
  const end = (await note(page, 0).boundingBox())!;
  expect(end.x - start.x).toBeCloseTo(50, 0);
  expect(end.y - start.y).toBeCloseTo(90, 0);
  await expect(notes(page)).not.toBeFocused();

  await note(page, 0).dblclick();
  await expect(notes(page)).toBeFocused();
  await page.keyboard.press("End");
  await page.keyboard.type("!");
  await expect(notes(page)).toHaveValue("one!");
});

const nextPick = (page: Page) => page.getByRole("button", { name: "Next: pick one" });
const backToAdding = (page: Page) => page.getByRole("button", { name: "Back to adding" });
const chosenBadge = (page: Page) => page.getByText("✓ Carrying to step 2");

async function addNote(page: Page, text: string) {
  await add(page).click();
  await page.keyboard.type(text);
  await heading(page).click();
}

test("Next: pick one is disabled until a note has text, and Done is not shown while adding", async ({ page }) => {
  await expect(nextPick(page)).toBeDisabled();
  await expect(done(page)).toHaveCount(0);
  await addNote(page, "a problem");
  await expect(nextPick(page)).toBeEnabled();
  await expect(done(page)).toHaveCount(0);
});

test("picking: a click picks a note, again un-picks it, another moves it; never drags or edits", async ({ page }) => {
  await addNote(page, "one");
  await addNote(page, "two");
  await nextPick(page).click();
  await expect(page.getByText("Click the one problem your team wants to carry into step 2.")).toBeVisible();
  await expect(done(page)).toBeDisabled();
  await expect(page.getByText("Pick one problem to carry.")).toBeVisible();

  await note(page, 0).click();
  await expect(note(page, 0).getByText("✓ Carrying to step 2")).toBeVisible();
  await expect(page.getByText("Carrying: “one”")).toBeVisible();
  await expect(done(page)).toBeEnabled();

  await note(page, 1).click();
  await expect(note(page, 1).getByText("✓ Carrying to step 2")).toBeVisible();
  await expect(chosenBadge(page)).toHaveCount(1);

  await note(page, 1).click();
  await expect(chosenBadge(page)).toHaveCount(0);
  await expect(done(page)).toBeDisabled();

  // The press picks the note (which scales it up), so compare its position, not its box.
  const position = () => note(page, 0).evaluate((el) => `${el.style.left},${el.style.top}`);
  const before = await position();
  await dragBy(page, 0, 80, 60);
  expect(await position()).toBe(before);
  await note(page, 0).dblclick();
  await expect(notes(page).nth(0)).not.toBeFocused();
});

test("Back to adding keeps the pick; a reload keeps it and opens step 1 in picking", async ({ page }) => {
  await addNote(page, "one");
  await nextPick(page).click();
  await note(page, 0).click();
  await backToAdding(page).click();
  await expect(nextPick(page)).toBeVisible();
  await nextPick(page).click();
  await expect(chosenBadge(page)).toBeVisible();

  await page.reload();
  await expect(chosenBadge(page)).toBeVisible();
  await expect(backToAdding(page)).toBeVisible();
  await expect(page.getByText("Click the one problem your team wants to carry into step 2.")).toBeVisible();
  await expect(done(page)).toBeEnabled();
});

test("after a reload, deleting the chosen note stays in picking with Done disabled", async ({ page }) => {
  await addNote(page, "one");
  await addNote(page, "two");
  await nextPick(page).click();
  await note(page, 0).click();
  await page.reload();
  await note(page, 0).getByRole("button", { name: "Delete Sticky Note" }).click();
  await expect(backToAdding(page)).toBeVisible();
  await expect(done(page)).toBeDisabled();
});

test("picking has no Add Sticky Note button", async ({ page }) => {
  await addNote(page, "one");
  await nextPick(page).click();
  await expect(add(page)).toHaveCount(0);
});

test("emptying the chosen note's text clears the pick, even once it has text again", async ({ page }) => {
  await addNote(page, "one");
  await nextPick(page).click();
  await note(page, 0).click();
  await backToAdding(page).click();
  await note(page, 0).dblclick();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.press("Backspace");
  await heading(page).click(); // an emptied note is deleted when it loses focus
  await addNote(page, "one");
  await nextPick(page).click();
  await expect(chosenBadge(page)).toHaveCount(0);
  await expect(done(page)).toBeDisabled();
});

test("deleting the chosen note clears the pick and disables Done", async ({ page }) => {
  await addNote(page, "one");
  await nextPick(page).click();
  await note(page, 0).click();
  await expect(done(page)).toBeEnabled();
  await page.getByRole("button", { name: "Delete Sticky Note" }).click();
  await expect(done(page)).toBeDisabled();
});

test("Done with a pick marks step 1 done and opens step 2", async ({ page }) => {
  await addNote(page, "long queues");
  await nextPick(page).click();
  await note(page, 0).click();
  await done(page).click();
  await expect(page).toHaveURL(/\/process\/2$/);
  await expect(step(page, 1).locator("svg")).toBeVisible();
});

test("a note shows no date, but still saves when it was made", async ({ page }) => {
  await add(page).click();
  await page.keyboard.type("meetings run long");
  await heading(page).click();
  await expect(page.getByTestId("sticky-note")).toHaveText("meetings run long");
  const [saved] = await page.evaluate(() => JSON.parse(localStorage.getItem("process-step-1:sticky-notes")!));
  expect(saved.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
});
