import { expect, test, type Page } from "@playwright/test";

// The one header every step page shares (#58): "Step N", the Process Step Bar's name,
// the ? button where the step has a Welcome Tour, and the prompt or Mission below.
const NAMES = [
  "Break the Ice",
  "Discover Problems",
  "Set the Sprint Goal",
  "Generate Ideas",
  "Write the Product Backlog",
  "Order the Backlog",
  "Plan the Sprint",
];
const header = (page: Page) => page.locator("header").filter({ has: page.getByRole("heading", { level: 2 }) });

for (const [n, name] of NAMES.entries()) {
  test(`step ${n}'s header shows its number, its name on the bar and its ?`, async ({ page }) => {
    await page.addInitScript((n) => localStorage.setItem(`welcome-tour:step-${n}:seen`, "1"), n);
    await page.goto(`/process/${n}`);
    await expect(header(page).getByText(`Step ${n}`, { exact: true })).toBeVisible();
    await expect(header(page).getByRole("heading", { level: 2 })).toHaveText(name);
    await expect(header(page).getByRole("button", { name: "Replay the Welcome Tour" })).toHaveCount(n ? 1 : 0);
    await expect(page.getByRole("button", { name: new RegExp(`^${n}\\s*${name}`) })).toBeVisible();
  });
}

test("step 1's prompt and step 4's Mission sit in the header, under the title", async ({ page }) => {
  await page.goto("/process/1");
  await expect(header(page)).toContainText("The thing I feel ..., in my daily life.");
  await page.goto("/process/4");
  await expect(header(page).getByTestId("mission")).toBeVisible();
});
