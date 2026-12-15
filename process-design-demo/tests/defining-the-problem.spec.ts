import { expect, test, type Page } from "@playwright/test";

const step = (page: Page, n: number) => page.getByRole("button", { name: new RegExp(`^${n}`) });
const done = (page: Page) => page.getByRole("button", { name: "Done" });
const action = (page: Page) => page.getByRole("textbox", { name: "Action" });
const audience = (page: Page) => page.getByRole("textbox", { name: "Audience" });
const goal = (page: Page) => page.getByRole("textbox", { name: "Goal" });
const statement = (page: Page) => page.getByTestId("problem-statement");

test.beforeEach(async ({ page }) => {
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

test("the Problem Statement assembles live as each box is typed into", async ({ page }) => {
  await expect(statement(page)).toContainText("How we might … for … to …");
  await action(page).fill("make onboarding faster");
  await expect(statement(page)).toContainText("How we might make onboarding faster for … to …");
  await audience(page).fill("new hires");
  await goal(page).fill("cut ramp-up time");
  await expect(statement(page)).toContainText(
    "How we might make onboarding faster for new hires to cut ramp-up time",
  );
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
