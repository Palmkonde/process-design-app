import { expect, test, type Page } from "@playwright/test";

const step = (page: Page, n: number) => page.getByRole("button", { name: new RegExp(`^${n}`) });
const done = (page: Page) => page.getByRole("button", { name: "Done" });
const add = (page: Page) => page.getByRole("button", { name: "Add Sticky Note" });
const notes = (page: Page) => page.getByRole("textbox", { name: "Sticky Note" });

// Step 1 and 2 are placeholders: click through them to reach step 3.
test.beforeEach(async ({ page }) => {
  await page.goto("/process");
  await done(page).click();
  await done(page).click();
});

test("shows the title and adds a note with the cursor in it", async ({ page }) => {
  await expect(page.getByRole("heading", { name: "Give us some Ideas" })).toBeVisible();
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
  await page.getByRole("heading", { name: "Give us some Ideas" }).click(); // blur
  await notes(page).click();
  await page.keyboard.press("End");
  await page.keyboard.type("s fixed");
  await expect(notes(page)).toHaveValue("typos fixed");
});

test("a note left empty disappears when focus leaves it", async ({ page }) => {
  await add(page).click();
  await expect(notes(page)).toHaveCount(1);
  await page.getByRole("heading", { name: "Give us some Ideas" }).click();
  await expect(notes(page)).toHaveCount(0);
});

test("X deletes a note permanently", async ({ page }) => {
  await add(page).click();
  await page.keyboard.type("nobody wants this");
  await page.getByRole("button", { name: "Delete Sticky Note" }).click();
  await expect(notes(page)).toHaveCount(0);
  await page.reload(); // the page restarts at step 1
  await done(page).click();
  await done(page).click();
  await expect(add(page)).toBeVisible();
  await expect(notes(page)).toHaveCount(0);
});

test("each note shows its creation day and cycles the pastel colours", async ({ page }) => {
  const colours: string[] = [];
  for (let i = 0; i < 4; i++) {
    await add(page).click();
    await page.keyboard.type(`idea ${i}`);
    await page.getByRole("heading", { name: "Give us some Ideas" }).click();
  }
  await expect(page.getByText(/^\d{1,2} [A-Z][a-z]{2}$/)).toHaveCount(4);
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
  await page.getByRole("heading", { name: "Give us some Ideas" }).click();
  await step(page, 1).click();
  await step(page, 3).click();
  await expect(notes(page)).toHaveValue("keep me");
  await page.reload(); // the page restarts at step 1
  await done(page).click();
  await done(page).click();
  await expect(notes(page)).toHaveValue("keep me");
});

test("step 3 notes are not on the Sprint Board", async ({ page }) => {
  await add(page).click();
  await page.keyboard.type("only for ideas");
  await page.goto("/");
  await expect(page.getByText("only for ideas")).toHaveCount(0);
});

const note = (page: Page, n: number) => page.getByTestId("sticky-note").nth(n);

async function addTwoNotes(page: Page) {
  for (const text of ["one", "two"]) {
    await add(page).click();
    await page.keyboard.type(text);
  }
  // Click the heading so the last note loses focus without being empty.
  await page.getByRole("heading", { name: "Give us some Ideas" }).click();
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

test("a dragged note keeps its place after a reload and after leaving step 3", async ({ page }) => {
  await addTwoNotes(page);
  await dragBy(page, 1, 40, 120);
  const moved = (await note(page, 1).boundingBox())!;
  await step(page, 1).click();
  await step(page, 3).click();
  expect(await note(page, 1).boundingBox()).toEqual(moved);
  await page.reload(); // the page restarts at step 1
  await done(page).click();
  await done(page).click();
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
    await page.getByRole("heading", { name: "Give us some Ideas" }).click();
  }
}

test("Done marks step 3 done and opens step 4 with the notes", async ({ page }) => {
  await writeNotes(page, "plant trees", "fix the bus");
  await done(page).click();
  await expect(step(page, 4)).toHaveAttribute("aria-current", "step");
  await expect(step(page, 3).locator("svg")).toBeVisible();
  await expect(page.getByText("plant trees")).toBeVisible();
  await expect(page.getByText("fix the bus")).toBeVisible();
});

test("editing or deleting notes after Done leaves step 3 done and updates step 4", async ({ page }) => {
  await writeNotes(page, "plant trees", "fix the bus");
  await done(page).click();
  await step(page, 3).click();
  await page.getByRole("button", { name: "Delete Sticky Note" }).first().click();
  await notes(page).click();
  await page.keyboard.type(" now");
  await step(page, 4).click();
  await expect(step(page, 3).locator("svg")).toBeVisible();
  await expect(page.getByText("plant trees")).toHaveCount(0);
  await expect(page.getByText("fix the bus now")).toBeVisible();
});
