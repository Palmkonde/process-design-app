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

test("Done on step 3 still moves on to step 4", async ({ page }) => {
  await done(page).click();
  await expect(step(page, 4)).toHaveAttribute("aria-current", "step");
});
