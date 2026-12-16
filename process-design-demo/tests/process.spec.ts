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
  await page.addInitScript(() => localStorage.setItem("welcome-tour:step-1:seen", "1")); // it covers the bar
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
  await expect(page.getByRole("heading", { name: "Write the Product Backlog" })).toBeVisible();
  await expect(page.getByTestId("idea-chip").filter({ hasText: "carried idea" })).toBeVisible();
});

test("Done on the last step opens the Summary and downloads nothing", async ({ page }) => {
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
  let downloaded = false;
  page.on("download", () => (downloaded = true));
  await done(page).click();
  await expect(page).toHaveURL(/\/process\/summary$/);
  await expect(page.getByRole("heading", { name: "You're done! 🎉" })).toBeVisible();
  expect(downloaded).toBe(false);
});

test("on the Summary the bar shows no step as current, and every step reached can be opened", async ({
  page,
}) => {
  await page.goto("/process/summary");
  await expect(page.getByRole("heading", { name: "You're done! 🎉" })).toBeVisible();
  await expect(page.locator('[aria-current="step"]')).toHaveCount(0);
  await expect(page.getByTestId("global-timer-clock")).toHaveCount(0);
  await step(page, 3).click();
  await expect(page).toHaveURL(/\/process\/3$/);
});

test("the Summary shows sensible empty states when steps were skipped", async ({ page }) => {
  await page.goto("/process/summary");
  const summary = page.getByTestId("summary");
  await expect(summary.getByRole("heading", { name: "Step 1: Discover Problems" })).toBeVisible();
  await expect(summary.getByRole("heading", { name: "Step 6: Plan the Sprint" })).toBeVisible();
  await expect(summary.getByText("Nothing yet.")).toHaveCount(6);
});

test("the furthest step reached survives a reload", async ({ page }) => {
  await page.addInitScript(() => {
    for (const n of [2, 4, 5]) localStorage.setItem(`welcome-tour:step-${n}:seen`, "1");
  });
  await page.goto("/process/4");
  await done(page).click();
  await expect(page).toHaveURL(/\/process\/5$/);
  await step(page, 2).click();
  await expect(page).toHaveURL(/\/process\/2$/);
  await page.reload();
  for (const n of [3, 4, 5]) await expect(step(page, n)).toBeEnabled();
  await expect(step(page, 6)).toBeDisabled();
});

test("after finishing, a reload keeps every step open, until Start new workshop", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("welcome-tour:step-1:seen", "1"));
  await page.goto("/process/summary");
  await step(page, 1).click();
  await expect(page).toHaveURL(/\/process\/1$/);
  await page.reload();
  for (let n = 2; n <= 6; n++) await expect(step(page, n)).toBeEnabled();

  await page.goto("/process/summary");
  await page.getByRole("button", { name: "Start new workshop" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Start new workshop" }).click();
  await expect(page).toHaveURL(/\/process\/0$/);
  for (let n = 1; n <= 6; n++) await expect(step(page, n)).toBeDisabled();
});

// The bar explains itself: one line per state, on hover, on keyboard focus and to screen readers.
test("each step says what its state means", async ({ page }) => {
  await page.addInitScript(() => {
    for (const n of [1, 2]) localStorage.setItem(`welcome-tour:step-${n}:seen`, "1");
  });
  await page.goto("/process/2");
  await step(page, 1).click();
  await expect(page).toHaveURL(/\/process\/1$/);

  const lines = [
    [0, "Done. Click to go back and change it."],
    [1, "You are here."],
    [2, "Click to open."],
    [3, "Locked. Click Done on step 1 first."],
  ] as const;
  for (const [n, text] of lines) {
    const line = step(page, n).locator("..").getByText(text);
    await expect(step(page, n)).toHaveAccessibleDescription(text);
    await step(page, n).blur();
    await page.mouse.move(0, 700);
    await expect(line).toBeHidden();
    await step(page, n).hover();
    await expect(line).toBeVisible();
    await page.mouse.move(0, 700);
    await step(page, n).focus();
    await expect(line).toBeVisible();
  }
});

test("a locked step can't be opened by click or keyboard", async ({ page }) => {
  await step(page, 3).click({ force: true }); // Playwright won't click aria-disabled on its own
  await step(page, 3).press("Enter");
  await step(page, 3).press("Space");
  await expect(step(page, 3)).toBeFocused();
  await expect(page).toHaveURL(/\/process\/0$/);
});

test("on the Summary every step says it is done", async ({ page }) => {
  await page.goto("/process/summary");
  for (let n = 0; n <= 6; n++)
    await expect(step(page, n)).toHaveAccessibleDescription("Done. Click to go back and change it.");
});
