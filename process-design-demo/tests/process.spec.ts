import { expect, test } from "@playwright/test";

// Step buttons are named "<n> <label>"; a done step also holds a check icon.
const step = (page: import("@playwright/test").Page, n: number) =>
  page.getByRole("button", { name: new RegExp(`^${n}`) });
const done = (page: import("@playwright/test").Page) => page.getByRole("button", { name: "Done" });

test.beforeEach(async ({ page }) => {
  await page.goto("/process");
});

test("shows the six-step bar and the first step's placeholder", async ({ page }) => {
  for (let n = 1; n <= 6; n++) await expect(step(page, n)).toBeVisible();
  await expect(step(page, 1)).toHaveAttribute("aria-current", "step");
  await expect(done(page)).toBeVisible();
});

test("Done opens the next step and marks the finished one done", async ({ page }) => {
  await done(page).click();
  await expect(step(page, 2)).toHaveAttribute("aria-current", "step");
  await expect(step(page, 1)).not.toHaveAttribute("aria-current", "step");
  await expect(step(page, 1).locator("svg")).toBeVisible(); // check mark
});

test("steps ahead of the furthest reached are locked", async ({ page }) => {
  await expect(step(page, 2)).toBeDisabled();
  await expect(step(page, 3)).toBeDisabled();
});

test("a reached step can be reopened and stays done", async ({ page }) => {
  await done(page).click();
  await step(page, 1).click();
  await expect(step(page, 1)).toHaveAttribute("aria-current", "step");
  await expect(step(page, 3)).toBeDisabled();
  await step(page, 2).click();
  await expect(step(page, 2)).toHaveAttribute("aria-current", "step");
  await expect(step(page, 1).locator("svg")).toBeVisible();
});
