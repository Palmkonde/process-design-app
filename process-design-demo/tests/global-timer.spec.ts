import { expect, test, type Page } from "@playwright/test";

const clock = (page: Page) => page.getByTestId("global-timer-clock");
const stopResume = (page: Page) => page.getByRole("button", { name: /^(Stop|Resume) the timer$/ });

async function tickSeconds(page: Page, n: number) {
  for (let i = 0; i < n; i++) await page.clock.fastForward("00:01");
}

test("defaults to 05:00 and stopped (Resume is offered)", async ({ page }) => {
  await page.goto("/process/0");
  await expect(clock(page)).toHaveText("05:00");
  await expect(page.getByRole("button", { name: "Resume the timer" })).toBeVisible();
});

test("does not count down until Resume is clicked, then Stop/Resume toggles it", async ({ page }) => {
  await page.clock.install();
  await page.goto("/process/0");
  await tickSeconds(page, 5);
  await expect(clock(page)).toHaveText("05:00"); // stopped by default: no change

  await stopResume(page).click();
  await expect(page.getByRole("button", { name: "Stop the timer" })).toBeVisible();
  await tickSeconds(page, 3);
  await expect(clock(page)).toHaveText("04:57");

  await stopResume(page).click();
  await expect(page.getByRole("button", { name: "Resume the timer" })).toBeVisible();
  await tickSeconds(page, 10);
  await expect(clock(page)).toHaveText("04:57"); // stopped again: no further change

  await stopResume(page).click();
  await tickSeconds(page, 2);
  await expect(clock(page)).toHaveText("04:55");
});

test("+1m and +5m add time, and reset returns to the default", async ({ page }) => {
  await page.goto("/process/0");
  await page.getByRole("button", { name: "Add 1 minute" }).click();
  await expect(clock(page)).toHaveText("06:00");
  await page.getByRole("button", { name: "Add 5 minutes" }).click();
  await expect(clock(page)).toHaveText("11:00");
  await page.getByRole("button", { name: "Reset to this step's default length" }).click();
  await expect(clock(page)).toHaveText("05:00");
});

test("clicking the clock lets you type a new minutes:seconds value", async ({ page }) => {
  await page.goto("/process/0");
  await clock(page).click();
  const input = page.getByLabel("Timer minutes and seconds");
  await input.fill("02:30");
  await input.press("Enter");
  await expect(clock(page)).toHaveText("02:30");
});

test("typing something unparsable leaves the time unchanged", async ({ page }) => {
  await page.goto("/process/0");
  await clock(page).click();
  const input = page.getByLabel("Timer minutes and seconds");
  await input.fill("nope");
  await input.press("Enter");
  await expect(clock(page)).toHaveText("05:00");
});

test("each step keeps its own time, and it survives a reload and leaving and returning", async ({
  page,
}) => {
  await page.goto("/process/0");
  await page.getByRole("button", { name: "Add 1 minute" }).click();
  await expect(clock(page)).toHaveText("06:00");

  await page.goto("/process/1");
  await expect(clock(page)).toHaveText("05:00");

  await page.goto("/process/0");
  await expect(clock(page)).toHaveText("06:00");

  await page.reload();
  await expect(clock(page)).toHaveText("06:00");
});

test("the widget starts top-right and snaps to the left edge once dragged there", async ({ page }) => {
  await page.goto("/process/0");
  const widget = clock(page).locator("xpath=..");
  const before = (await widget.boundingBox())!;
  expect(before.x).toBeGreaterThan(400); // top-right by default

  const startX = before.x + before.width / 2;
  const startY = before.y + 10; // grab the card, not a button inside it
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(50, startY, { steps: 10 });
  await page.mouse.up();

  const after = (await widget.boundingBox())!;
  expect(after.x).toBeLessThan(5); // snapped flush against the left edge
});
