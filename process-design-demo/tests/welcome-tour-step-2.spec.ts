import { expect, test, type Page } from "@playwright/test";

const overlay = (page: Page) => page.getByTestId("overlay");
const card = (page: Page) => page.getByTestId("welcome-tour-card");
const next = (page: Page) => card(page).getByRole("button", { name: "Next" });
const skip = (page: Page) => card(page).getByRole("button", { name: "Skip tour" });
const tourDone = (page: Page) => card(page).getByRole("button", { name: "Done" });
const replay = (page: Page) => page.getByRole("button", { name: "Replay the Welcome Tour" });
const what = (page: Page) => page.getByRole("textbox", { name: "What" });

async function markSeen(page: Page, tourKey: string) {
  await page.addInitScript((key) => localStorage.setItem(`welcome-tour:${key}:seen`, "1"), tourKey);
}

test("a first-time visitor to step 2 gets the tour, dimmed, starting on the Chosen Problem", async ({
  page,
}) => {
  await page.goto("/process/2");
  await expect(overlay(page)).toBeVisible();
  await expect(card(page)).toContainText("Your problem");
});

test("Next moves through the problem, all 3 boxes, in the sentence's order, and then Done", async ({ page }) => {
  await page.goto("/process/2");
  await expect(card(page)).toContainText("Your problem");

  await next(page).click();
  await expect(card(page)).toContainText("Who");

  await next(page).click();
  await expect(card(page)).toContainText("What");

  await next(page).click();
  await expect(card(page)).toContainText("Why");

  await next(page).click();
  await expect(card(page)).toContainText("When you're done");
});

test("Skip tour stops it and a reload does not restart it", async ({ page }) => {
  await page.goto("/process/2");
  await skip(page).click();
  await expect(overlay(page)).toBeHidden();

  await page.reload();
  await expect(overlay(page)).toBeHidden();
});

test("finishing the tour stops it and a reload does not restart it", async ({ page }) => {
  await page.goto("/process/2");
  for (let i = 0; i < 4; i++) await next(page).click();
  await tourDone(page).click();
  await expect(overlay(page)).toBeHidden();

  await page.reload();
  await expect(overlay(page)).toBeHidden();
});

test("once seen, the ? button replays it from the first highlight", async ({ page }) => {
  await markSeen(page, "step-2");
  await page.goto("/process/2");
  await expect(overlay(page)).toBeHidden();

  await replay(page).click();
  await expect(overlay(page)).toBeVisible();
  await expect(card(page)).toContainText("Your problem");
});

test("having seen step 1's tour does not suppress step 2's, and the reverse", async ({ page }) => {
  await markSeen(page, "step-1");
  await page.goto("/process/2");
  await expect(overlay(page)).toBeVisible(); // step 2's own tour still runs

  await skip(page).click();
  const step1Seen = await page.evaluate(() => localStorage.getItem("welcome-tour:step-1:seen"));
  expect(step1Seen).toBe("1"); // untouched by step 2's tour
});

test("a typed Sprint Goal is identical before and after the tour", async ({ page }) => {
  await markSeen(page, "step-2");
  await page.goto("/process/2");
  await what(page).fill("make onboarding faster");

  await replay(page).click();
  for (let i = 0; i < 4; i++) await next(page).click();
  await tourDone(page).click();

  await expect(what(page)).toHaveValue("make onboarding faster");
});

test("at a phone-width screen the tour card stays within the viewport", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto("/process/2");
  await expect(card(page)).toBeVisible();
  const box = (await card(page).boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(375);
  await expect(next(page)).toBeVisible();
  await expect(skip(page)).toBeVisible();
});
