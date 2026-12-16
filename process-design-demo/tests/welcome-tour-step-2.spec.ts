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

test("a first-time visitor to step 2 gets the tour, dimmed, starting on what a Sprint Goal is", async ({
  page,
}) => {
  await page.goto("/process/2");
  await expect(overlay(page)).toBeVisible();
  await expect(card(page)).toContainText("Sprint Goal");
});

test("the tour teaches the Sprint Goal in 5 stops, tagging the ideas", async ({ page }) => {
  await page.goto("/process/2");
  const stops = [
    ["Sprint Goal", "Scrum"],
    ["Your problem", null],
    ["Fill in the sentence", null],
    ["Why set it now?", "Scrum"],
    ["What happens next", null],
  ] as const;
  for (const [i, [title, source]] of stops.entries()) {
    if (i) await next(page).click();
    await expect(card(page).locator("p").first()).toHaveText(title);
    await expect(card(page).getByTestId("tour-source")).toHaveText(source ? [source] : []);
  }
  await expect(tourDone(page)).toBeVisible();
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
  await expect(card(page)).toContainText("Sprint Goal");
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
  for (;;) {
    // Retries, so a card still sliding into place is not measured mid-move.
    await expect(card(page)).toBeInViewport({ ratio: 1 });
    await expect(skip(page)).toBeVisible();
    if (await tourDone(page).isVisible()) break;
    await next(page).click();
  }
});
