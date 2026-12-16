import { expect, test, type Page } from "@playwright/test";

const step = (page: Page, n: number) => page.getByRole("button", { name: new RegExp(`^${n}`) });
const done = (page: Page) => page.getByRole("button", { name: "Done" });

test("shows the Break the Ice prompt as a bulleted list", async ({ page }) => {
  await page.goto("/process/0");
  await expect(page.getByRole("heading", { name: "Break the Ice" })).toBeVisible();
  await expect(page.getByTestId("ice-breaking-steps").getByRole("listitem")).toHaveCount(5);
  await expect(page.getByText(/printed photos/)).toBeVisible();
});

test("Done has no gating on this step and opens step 1", async ({ page }) => {
  await page.goto("/process/0");
  await expect(done(page)).toBeEnabled();
  await done(page).click();
  await expect(page).toHaveURL(/\/process\/1$/);
  await expect(step(page, 0).locator("svg")).toBeVisible();
});
