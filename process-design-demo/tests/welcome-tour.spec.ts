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
  await expect(page.getByText("Start with what bugs you")).toBeVisible();
  // The bar explains itself, so the tour has no stop for it.
  await expect(card(page)).not.toContainText("Process Step Bar");
});

test("the tour teaches discovering problems in 4 stops, tagging the ideas", async ({ page }) => {
  await page.goto("/process/1");
  const stops = [
    ["Start with what bugs you", "Design Thinking"],
    ["Four ways to look", null],
    ["Many first, then one", "Design Thinking"],
    ["What happens next", null],
  ] as const;
  for (const [i, [title, source]] of stops.entries()) {
    if (i) await next(page).click();
    await expect(card(page).locator("p").first()).toHaveText(title);
    await expect(card(page).getByTestId("tour-source")).toHaveText(source ? [source] : []);
  }
  await expect(tourDone(page)).toBeVisible();
});

test("Next and Back move between highlights, covering the step prompt and the Quadrants", async ({
  page,
}) => {
  await page.goto("/process/1");
  await expect(page.getByText("Start with what bugs you")).toBeVisible();

  await next(page).click();
  await expect(page.getByText("Four ways to look")).toBeVisible();

  await back(page).click();
  await expect(page.getByText("Start with what bugs you")).toBeVisible();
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
  await next(page).click(); // done button: pick one
  await next(page).click(); // done button: hand-off
  await expect(page.getByText("What happens next")).toBeVisible();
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
  await expect(page.getByText("Start with what bugs you")).toBeVisible();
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
  for (let i = 0; i < 3; i++) await next(page).click();
  await tourDone(page).click();

  await expect(page.getByTestId("sticky-note")).toContainText("kept note");
});

test("at a phone-width screen the tour card stays within the viewport", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto("/process/1");
  for (;;) {
    // Retries, so a card still sliding into place is not measured mid-move.
    await expect(card(page)).toBeInViewport({ ratio: 1 });
    await expect(skip(page)).toBeVisible();
    if (await tourDone(page).isVisible()) break;
    await next(page).click();
  }
});
