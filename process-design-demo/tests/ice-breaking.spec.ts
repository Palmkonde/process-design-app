import { expect, test, type Page } from "@playwright/test";

const step = (page: Page, n: number) => page.getByRole("button", { name: new RegExp(`^${n}`) });
const done = (page: Page) => page.getByRole("button", { name: "Done" });
const timer = (page: Page) => page.getByTestId("timer");

// clock.fastForward only fires a due repeating timer once per call, so a 1s
// setInterval needs one call per second to tick reliably.
async function tickSeconds(page: Page, n: number) {
  for (let i = 0; i < n; i++) await page.clock.fastForward("00:01");
}

test("shows the Ice Breaking prompt", async ({ page }) => {
  await page.goto("/process/0");
  await expect(page.getByRole("heading", { name: "Ice Breaking" })).toBeVisible();
  await expect(page.getByText(/printed photos/)).toBeVisible();
});

test("Done has no gating on this step and opens step 1", async ({ page }) => {
  await page.goto("/process/0");
  await expect(done(page)).toBeEnabled();
  await done(page).click();
  await expect(page).toHaveURL(/\/process\/1$/);
  await expect(step(page, 0).locator("svg")).toBeVisible();
});

test("the Timer starts at 1:00, counts down, and Reset returns it to 1:00", async ({ page }) => {
  await page.clock.install();
  await page.goto("/process/0");
  await expect(timer(page)).toHaveText("1:00");

  await page.getByRole("button", { name: "Start" }).click();
  await tickSeconds(page, 5);
  await expect(timer(page)).toHaveText("0:55");

  await page.getByRole("button", { name: "Reset" }).click();
  await expect(timer(page)).toHaveText("1:00");
  await expect(page.getByRole("button", { name: "Start" })).toBeVisible();
});

test("the Timer can be paused and resumed, and can be restarted for another round", async ({ page }) => {
  await page.clock.install();
  await page.goto("/process/0");

  await page.getByRole("button", { name: "Start" }).click();
  await tickSeconds(page, 3);
  await page.getByRole("button", { name: "Pause" }).click();
  await expect(timer(page)).toHaveText("0:57");
  await tickSeconds(page, 10);
  await expect(timer(page)).toHaveText("0:57"); // paused: no further change

  await page.getByRole("button", { name: "Resume" }).click();
  await tickSeconds(page, 2);
  await expect(timer(page)).toHaveText("0:55");

  // Run it down to 0, then start a fresh round.
  await tickSeconds(page, 55);
  await expect(timer(page)).toHaveText("0:00");
  await page.getByRole("button", { name: "Start" }).click();
  await expect(timer(page)).toHaveText("1:00");
});
