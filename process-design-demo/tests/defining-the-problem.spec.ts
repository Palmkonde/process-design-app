import { expect, test, type Page } from "@playwright/test";

const step = (page: Page, n: number) => page.getByRole("button", { name: new RegExp(`^${n}`) });
const done = (page: Page) => page.getByRole("button", { name: "Done" });
const action = (page: Page) => page.getByRole("textbox", { name: "Action" });
const audience = (page: Page) => page.getByRole("textbox", { name: "Audience" });
const goal = (page: Page) => page.getByRole("textbox", { name: "Goal" });

// With step 2's Welcome Tour already marked seen: these tests are about the
// boxes, not the tour (see welcome-tour-step-2.spec.ts).
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("welcome-tour:step-2:seen", "1"));
  await page.goto("/process/2");
});

test("shows the 3 boxes, all blank, and Done disabled", async ({ page }) => {
  await expect(page.getByText("How might we", { exact: true })).toBeVisible();
  await expect(page.getByText("for", { exact: true })).toBeVisible();
  await expect(page.getByText("to", { exact: true })).toBeVisible();
  await expect(action(page)).toHaveValue("");
  await expect(audience(page)).toHaveValue("");
  await expect(goal(page)).toHaveValue("");
  await expect(done(page)).toBeDisabled();
});

test("any box can be left blank and Done still enables once one box has text", async ({ page }) => {
  await audience(page).fill("new hires");
  await expect(action(page)).toHaveValue("");
  await expect(goal(page)).toHaveValue("");
  await expect(done(page)).toBeEnabled();
});

test("fields survive a reload and leaving and returning to step 2", async ({ page }) => {
  await action(page).fill("keep me");
  await step(page, 0).click();
  await step(page, 2).click();
  await expect(action(page)).toHaveValue("keep me");
  await page.reload();
  await expect(action(page)).toHaveValue("keep me");
});

const chosen = (page: Page) => page.getByTestId("chosen-problem");
const problem = (id: string, text: string, x: number) => ({ id, text, x, y: 16, colour: 0, createdAt: "2026-01-01" });

// Step 1's Answer with "too many forms" picked, then step 2 opened again.
async function seedPick(page: Page) {
  await page.evaluate(
    (notes) => {
      localStorage.setItem("process-step-1:sticky-notes", JSON.stringify(notes));
      localStorage.setItem("process-step-1:chosen-problem", JSON.stringify(["b"]));
      localStorage.setItem("welcome-tour:step-1:seen", "1");
    },
    [problem("a", "long queues", 16), problem("b", "too many forms", 220)],
  );
  await page.reload();
}

test("shows the Chosen Problem from step 1, read-only, above the boxes", async ({ page }) => {
  await seedPick(page);
  await expect(chosen(page)).toContainText("too many forms");
  await expect(chosen(page)).not.toContainText("long queues");
  await expect(chosen(page).getByRole("textbox")).toHaveCount(0);
  const panel = (await chosen(page).boundingBox())!;
  const box = (await action(page).boundingBox())!;
  expect(panel.y).toBeLessThan(box.y);
});

test("picking another note on step 1 changes what step 2 shows", async ({ page }) => {
  await seedPick(page);
  await step(page, 1).click();
  await page.getByTestId("sticky-note").nth(0).click(); // step 1 opens in Picking
  await step(page, 2).click();
  await expect(chosen(page)).toContainText("long queues");
});

test("editing the chosen note's text on step 1 changes what step 2 shows", async ({ page }) => {
  await seedPick(page);
  await step(page, 1).click();
  await page.getByRole("button", { name: "Back to adding" }).click();
  await page.getByTestId("sticky-note").nth(1).dblclick();
  await page.keyboard.press("End");
  await page.keyboard.type(" to fill in");
  await step(page, 2).click();
  await expect(chosen(page)).toContainText("too many forms to fill in");
});

test("with no pick, step 2 says to pick one in step 1, links there, and still works", async ({ page }) => {
  await expect(chosen(page)).toContainText("Pick a problem in step 1");
  await action(page).fill("cut the queue");
  await expect(done(page)).toBeEnabled();
  await chosen(page).getByRole("link", { name: "Go to step 1" }).click();
  await expect(page).toHaveURL(/\/process\/1$/);
});

test("Done marks step 2 done and opens step 3", async ({ page }) => {
  await goal(page).fill("ship it");
  await done(page).click();
  await expect(page).toHaveURL(/\/process\/3$/);
  await expect(step(page, 2).locator("svg")).toBeVisible();
});
