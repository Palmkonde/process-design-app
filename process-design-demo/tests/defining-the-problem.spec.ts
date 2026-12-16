import { expect, test, type Page } from "@playwright/test";

const step = (page: Page, n: number) => page.getByRole("button", { name: new RegExp(`^${n}`) });
const done = (page: Page) => page.getByRole("button", { name: "Done" });
const what = (page: Page) => page.getByRole("textbox", { name: "What" });
const who = (page: Page) => page.getByRole("textbox", { name: "Who" });
const why = (page: Page) => page.getByRole("textbox", { name: "Why" });

// With step 2's Welcome Tour already marked seen: these tests are about the
// boxes, not the tour (see welcome-tour-step-2.spec.ts).
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("welcome-tour:step-2:seen", "1"));
  await page.goto("/process/2");
});

test("shows the 3 boxes, all blank, and Done disabled", async ({ page }) => {
  await expect(page.getByText("By the end of this sprint,", { exact: true })).toBeVisible();
  await expect(page.getByText("can", { exact: true })).toBeVisible();
  await expect(page.getByText("so that", { exact: true })).toBeVisible();
  await expect(page.getByText("The Sprint Goal is the one objective this sprint commits to.")).toBeVisible();
  await expect(preview(page)).toHaveCount(0);
  await expect(what(page)).toHaveValue("");
  await expect(who(page)).toHaveValue("");
  await expect(why(page)).toHaveValue("");
  await expect(done(page)).toBeDisabled();
});

test("any box can be left blank and Done still enables once one box has text", async ({ page }) => {
  await who(page).fill("new hires");
  await expect(what(page)).toHaveValue("");
  await expect(why(page)).toHaveValue("");
  await expect(done(page)).toBeEnabled();
});

test("fields survive a reload and leaving and returning to step 2", async ({ page }) => {
  await what(page).fill("keep me");
  await step(page, 0).click();
  await step(page, 2).click();
  await expect(what(page)).toHaveValue("keep me");
  await page.reload();
  await expect(what(page)).toHaveValue("keep me");
});

const preview = (page: Page) => page.getByTestId("sprint-goal-preview");

test("previews the whole Sprint Goal once any box is filled, leaving blank parts out", async ({ page }) => {
  await who(page).fill("new hires");
  await expect(preview(page)).toContainText("By the end of this sprint, new hires.");
  await why(page).fill("they ask less");
  await expect(preview(page)).toContainText("By the end of this sprint, new hires so that they ask less.");
  await what(page).fill("find the guide");
  await expect(preview(page)).toContainText("By the end of this sprint, new hires can find the guide so that they ask less.");
  for (const box of [who, what, why]) await box(page).fill(" ");
  await expect(preview(page)).toHaveCount(0);
});

test("an answer saved before the Sprint Goal still shows, each part in its box", async ({ page }) => {
  await page.evaluate(() =>
    localStorage.setItem(
      "process-step-2:problem-statement",
      JSON.stringify([{ action: "borrow a book", audience: "students", goal: "they read more" }]),
    ),
  );
  await page.reload();
  await expect(who(page)).toHaveValue("students");
  await expect(what(page)).toHaveValue("borrow a book");
  await expect(why(page)).toHaveValue("they read more");
  await expect(preview(page)).toContainText("students can borrow a book so that they read more.");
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
  const box = (await what(page).boundingBox())!;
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
  await what(page).fill("cut the queue");
  await expect(done(page)).toBeEnabled();
  await chosen(page).getByRole("link", { name: "Go to step 1" }).click();
  await expect(page).toHaveURL(/\/process\/1$/);
});

test("Done marks step 2 done and opens step 3", async ({ page }) => {
  await why(page).fill("ship it");
  await done(page).click();
  await expect(page).toHaveURL(/\/process\/3$/);
  await expect(step(page, 2).locator("svg")).toBeVisible();
});
