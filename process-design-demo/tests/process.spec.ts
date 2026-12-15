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
  await page.addInitScript(() => {
    localStorage.setItem("welcome-tour:step-3:seen", "1");
    localStorage.setItem("welcome-tour:step-4:seen", "1");
  });
  await page.goto("/process/3");
  await page.getByRole("button", { name: "Add Sticky Note" }).click();
  await page.keyboard.type("carried idea");
  await done(page).click();
  await expect(page).toHaveURL(/\/process\/4$/);
  await expect(page.getByRole("heading", { name: "Detail the Ideas" })).toBeVisible();
  await expect(page.getByTestId("idea-chip").filter({ hasText: "carried idea" })).toBeVisible();
});

test("Done on the last step stays on it", async ({ page }) => {
  // Step 6's Done needs every note owned and given a Feeling, so start from a finished board.
  await page.goto("/process/6");
  await page.evaluate(() => {
    localStorage.setItem("welcome-tour:step-6:seen", "1"); // the tour would cover Done
    const set = (key: string, value: unknown) => localStorage.setItem(key, JSON.stringify(value));
    set("process-step-3:sticky-notes", [
      { id: "a", text: "Add self-checkout", x: 0, y: 0, colour: 0, createdAt: "" },
    ]);
    set("process:step-5:answer", [{ id: "a", name: "Add self-checkout", column: "now-high" }]);
    set("process:step-6:people", [{ id: "p", name: "Ana" }]);
    set("process:step-6:answer", [
      { id: "a", name: "Add self-checkout", column: "p", level: "high", feeling: "frog", feltIn: "p" },
    ]);
  });
  await page.reload();
  await done(page).click();
  await expect(page).toHaveURL(/\/process\/6$/);
});
