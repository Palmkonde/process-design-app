import { expect, test, type Page } from "@playwright/test";

// Step buttons are named "<id><label>"; a done step also holds a check icon.
const step = (page: Page, n: number) => page.getByRole("button", { name: new RegExp(`^${n}`) });
const done = (page: Page) => page.getByRole("button", { name: "Done" });

test.beforeEach(async ({ page }) => {
  await page.goto("/process");
});

test("/process opens step 0 and the bar shows the steps 0 to 6", async ({ page }) => {
  await expect(page).toHaveURL(/\/process\/0$/);
  for (let n = 0; n <= 6; n++) await expect(step(page, n)).toBeVisible();
  await expect(step(page, 0)).toHaveAttribute("aria-current", "step");
  await expect(done(page)).toBeVisible();
});

test("Done on a stub opens the next step and marks the finished one done", async ({ page }) => {
  await done(page).click();
  await expect(page).toHaveURL(/\/process\/1$/);
  await expect(step(page, 1)).toHaveAttribute("aria-current", "step");
  await expect(step(page, 0)).not.toHaveAttribute("aria-current", "step");
  await expect(step(page, 0).locator("svg")).toBeVisible(); // check mark
});

test("steps ahead of the furthest reached are locked", async ({ page }) => {
  await expect(step(page, 1)).toBeDisabled();
  await expect(step(page, 2)).toBeDisabled();
});

test("a reached step can be reopened and stays done", async ({ page }) => {
  await done(page).click();
  await step(page, 0).click();
  await expect(step(page, 0)).toHaveAttribute("aria-current", "step");
  await expect(step(page, 2)).toBeDisabled();
  await step(page, 1).click();
  await expect(step(page, 1)).toHaveAttribute("aria-current", "step");
  await expect(step(page, 0).locator("svg")).toBeVisible();
});

test("Done on step 3 opens step 4, which shows the notes from step 3", async ({ page }) => {
  await page.goto("/process/3");
  await page.getByRole("button", { name: "Add Sticky Note" }).click();
  await page.keyboard.type("carried idea");
  await done(page).click();
  await expect(page).toHaveURL(/\/process\/4$/);
  await expect(page.getByRole("heading", { name: "Detail the Ideas" })).toBeVisible();
  await expect(page.getByTestId("idea-chip").filter({ hasText: "carried idea" })).toBeVisible();
});

test("Done on the last step stays on it", async ({ page }) => {
  await page.goto("/process/6");
  await done(page).click();
  await expect(page).toHaveURL(/\/process\/6$/);
});
