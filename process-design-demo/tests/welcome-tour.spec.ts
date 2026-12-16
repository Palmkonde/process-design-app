import { expect, test, type Page } from "@playwright/test";

const SEEN_KEY = "welcome-tour:step-1:seen";

const overlay = (page: Page) => page.getByTestId("overlay");
const card = (page: Page) => page.getByTestId("welcome-tour-card");
const next = (page: Page) => card(page).getByRole("button", { name: "Next" });
const back = (page: Page) => card(page).getByRole("button", { name: "Back" });
const skip = (page: Page) => card(page).getByRole("button", { name: "Skip tour" });
const tourDone = (page: Page) => card(page).getByRole("button", { name: "Done" });
const replay = (page: Page) => page.getByRole("button", { name: "Replay the Welcome Tour" });

async function markSeen(page: Page) {
  await page.addInitScript((key) => localStorage.setItem(key, "1"), SEEN_KEY);
}

test("a first-time visitor to step 1 gets the tour, dimmed, starting on the step prompt", async ({
  page,
}) => {
  await page.goto("/process/1");
  await expect(overlay(page)).toBeVisible();
  await expect(page.getByText("What you're doing here")).toBeVisible();
  // The bar explains itself, so the tour has no stop for it.
  await expect(card(page)).not.toContainText("Process Step Bar");
});

test("a stop shows where its idea comes from, and a stop about the screen shows no tag", async ({ page }) => {
  await page.goto("/process/1");
  await expect(card(page).getByTestId("tour-source")).toHaveText("Design Thinking");

  await next(page).click(); // quadrants
  await expect(page.getByText("Four buckets")).toBeVisible();
  await expect(card(page).getByTestId("tour-source")).toHaveCount(0);
});

test("Next and Back move between highlights, covering the step prompt and the Quadrants", async ({
  page,
}) => {
  await page.goto("/process/1");
  await expect(page.getByText("What you're doing here")).toBeVisible();

  await next(page).click();
  await expect(page.getByText("Four buckets")).toBeVisible();

  await back(page).click();
  await expect(page.getByText("What you're doing here")).toBeVisible();
});

test("Skip tour stops it and a reload does not restart it", async ({ page }) => {
  await page.goto("/process/1");
  await skip(page).click();
  await expect(overlay(page)).toBeHidden();

  await page.reload();
  await expect(overlay(page)).toBeHidden();
});

test("finishing the tour on the last highlight stops it and a reload does not restart it", async ({
  page,
}) => {
  await page.goto("/process/1");
  await next(page).click(); // quadrants
  await next(page).click(); // done button
  await expect(page.getByText("Then pick one")).toBeVisible();
  await tourDone(page).click();
  await expect(overlay(page)).toBeHidden();

  await page.reload();
  await expect(overlay(page)).toBeHidden();
});

test("Escape skips the tour", async ({ page }) => {
  await page.goto("/process/1");
  await expect(overlay(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(overlay(page)).toBeHidden();
});

test("once seen, the ? button next to the title replays it from the first highlight", async ({
  page,
}) => {
  await markSeen(page);
  await page.goto("/process/1");
  await expect(overlay(page)).toBeHidden();

  await replay(page).click();
  await expect(overlay(page)).toBeVisible();
  await expect(page.getByText("What you're doing here")).toBeVisible();
});

test("marking step 1 seen does not touch an unrelated tour's own seen flag", async ({ page }) => {
  await markSeen(page);
  await page.addInitScript(() => localStorage.setItem("welcome-tour:step-2:seen", "0"));
  await page.goto("/process/1");
  await expect(overlay(page)).toBeHidden();
  const other = await page.evaluate(() => localStorage.getItem("welcome-tour:step-2:seen"));
  expect(other).toBe("0");
});

test("saved notes are unaffected by running the whole tour", async ({ page }) => {
  await page.goto("/process/1");
  await skip(page).click(); // get the tour out of the way first
  await page.getByRole("button", { name: "Add Sticky Note" }).click();
  await page.keyboard.type("kept note");
  await page.keyboard.press("Tab");
  await expect(page.getByTestId("sticky-note")).toContainText("kept note");

  await replay(page).click();
  for (let i = 0; i < 2; i++) await next(page).click();
  await tourDone(page).click();

  await expect(page.getByTestId("sticky-note")).toContainText("kept note");
});

test("at a phone-width screen the tour card stays within the viewport", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto("/process/1");
  await expect(card(page)).toBeVisible();
  const box = (await card(page).boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(375);
  await expect(next(page)).toBeVisible();
  await expect(skip(page)).toBeVisible();
});
