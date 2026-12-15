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
  await expect(page.getByText("How we might", { exact: true })).toBeVisible();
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

test("Done marks step 2 done and opens step 3", async ({ page }) => {
  await goal(page).fill("ship it");
  await done(page).click();
  await expect(page).toHaveURL(/\/process\/3$/);
  await expect(step(page, 2).locator("svg")).toBeVisible();
});
