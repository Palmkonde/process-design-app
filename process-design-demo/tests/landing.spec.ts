import { expect, test } from "@playwright/test";

const STEPS = [
  "Break the Ice",
  "Discover Problems",
  "Set the Sprint Goal",
  "Generate Ideas",
  "Write the Product Backlog",
  "Order the Backlog",
  "Plan the Sprint",
];

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("shows the product name and its tab title", async ({ page }) => {
  await expect(page.getByRole("heading", { level: 1, name: "Agile/Scrum Tool Kit" })).toBeVisible();
  await expect(page).toHaveTitle("Agile/Scrum Tool Kit");
});

test("lists the 7 steps in order with the same names as the Process Step Bar", async ({ page }) => {
  await expect(page.getByRole("heading", { level: 3 })).toHaveText([...STEPS, "Summary file"]);
});

test("there is one Start button", async ({ page }) => {
  await expect(page.getByRole("link", { name: "Start" })).toHaveCount(1);
});

test("Start opens step 0", async ({ page }) => {
  await page.getByRole("link", { name: "Start" }).click();
  await expect(page).toHaveURL(/\/process\/0$/);
});
