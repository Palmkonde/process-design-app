import { expect, test, type Page } from "@playwright/test";

const step = (page: Page, n: number) => page.getByRole("button", { name: new RegExp(`^${n}`) });
const done = (page: Page) => page.getByRole("button", { name: "Done" });
const add = (page: Page) => page.getByRole("button", { name: "Add Sticky Note" });
const strokes = (page: Page) => page.getByTestId("ink-stroke");
const canvas = (page: Page) => page.getByTestId("ink-canvas");

// Step 1 and 2 are placeholders: click through them to reach step 3.
test.beforeEach(async ({ page }) => {
  await page.goto("/process");
  await done(page).click();
  await done(page).click();
});

// Drag across empty canvas, low on the canvas so no note is underneath.
async function draw(page: Page, dx = 120, dy = 60) {
  const box = (await canvas(page).boundingBox())!;
  const x = box.x + 80;
  const y = box.y + 300;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx / 2, y + dy / 2, { steps: 5 });
  await page.mouse.move(x + dx, y + dy, { steps: 5 });
  await page.mouse.up();
}

test("dragging on empty canvas draws a stroke that survives leaving step 3 and a reload", async ({ page }) => {
  await expect(strokes(page)).toHaveCount(0);
  await draw(page);
  await expect(strokes(page)).toHaveCount(1);
  await step(page, 1).click();
  await step(page, 3).click();
  await expect(strokes(page)).toHaveCount(1);
  await page.reload(); // the page restarts at step 1
  await done(page).click();
  await done(page).click();
  await expect(strokes(page)).toHaveCount(1);
});

test("a tap on empty canvas leaves a dot", async ({ page }) => {
  const box = (await canvas(page).boundingBox())!;
  await page.mouse.click(box.x + 300, box.y + 300);
  await expect(strokes(page)).toHaveCount(1);
});

test("Undo removes the last stroke and Clear ink removes all of them", async ({ page }) => {
  await draw(page);
  await draw(page, 60, 100);
  await expect(strokes(page)).toHaveCount(2);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(strokes(page)).toHaveCount(1);
  await draw(page);
  await page.getByRole("button", { name: "Clear ink" }).click();
  await expect(strokes(page)).toHaveCount(0);
  await page.reload();
  await done(page).click();
  await done(page).click();
  await expect(strokes(page)).toHaveCount(0);
});

test("dragging a note draws nothing, and ink stays put when a note moves", async ({ page }) => {
  await add(page).click();
  await page.keyboard.type("circle me");
  await page.getByRole("heading", { name: "Give us some Ideas" }).click();
  const note = page.getByTestId("sticky-note");
  const nb = (await note.boundingBox())!;
  await page.mouse.move(nb.x + nb.width / 2, nb.y + nb.height - 4);
  await page.mouse.down();
  await page.mouse.move(nb.x + nb.width / 2 + 40, nb.y + nb.height + 56, { steps: 6 });
  await page.mouse.up();
  expect((await note.boundingBox())!.y).toBeGreaterThan(nb.y + 30);
  await expect(strokes(page)).toHaveCount(0);

  await draw(page);
  const ink = (await strokes(page).boundingBox())!;
  const moved = (await note.boundingBox())!;
  await page.mouse.move(moved.x + moved.width / 2, moved.y + moved.height - 4);
  await page.mouse.down();
  await page.mouse.move(moved.x + moved.width / 2 + 50, moved.y + moved.height + 36, { steps: 6 });
  await page.mouse.up();
  expect((await note.boundingBox())!.x).not.toBe(moved.x);
  expect(await strokes(page).boundingBox()).toEqual(ink);
  await expect(strokes(page)).toHaveCount(1);
});

test("ink is not carried to step 4", async ({ page }) => {
  await add(page).click();
  await page.keyboard.type("only the idea");
  await page.getByRole("heading", { name: "Give us some Ideas" }).click();
  await draw(page);
  await done(page).click();
  await expect(page.getByText("only the idea")).toBeVisible();
  await expect(page.locator("main ul.list-disc li")).toHaveCount(1);
  await expect(strokes(page)).toHaveCount(0);
});

test("a right-click drag draws nothing, and drawing still works afterwards", async ({ page }) => {
  const box = (await canvas(page).boundingBox())!;
  await page.mouse.move(box.x + 80, box.y + 300);
  await page.mouse.down({ button: "right" });
  await page.mouse.move(box.x + 200, box.y + 360, { steps: 6 });
  await page.mouse.up({ button: "right" });
  await expect(strokes(page)).toHaveCount(0);
  await draw(page);
  await expect(strokes(page)).toHaveCount(1);
});
