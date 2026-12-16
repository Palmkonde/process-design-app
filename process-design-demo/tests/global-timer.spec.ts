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
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/process/0");
  const widget = clock(page).locator("xpath=..");
  const before = (await widget.boundingBox())!;
  expect(before.x + before.width).toBeCloseTo(1366 - 16, 0); // top-right by default
  expect(before.y).toBeCloseTo(16, 0);

  const startX = before.x + before.width / 2;
  const startY = before.y + 10; // grab the card, not a button inside it
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(50, startY, { steps: 10 });
  await page.mouse.up();

  const after = (await widget.boundingBox())!;
  expect(after.x).toBeLessThan(5); // snapped flush against the left edge
});

const overlaps = (a: Box, b: Box) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
type Box = { x: number; y: number; width: number; height: number };
const PHONE = { width: 390, height: 844 };

// A workshop filled in far enough that every step shows its real page.
const WORKSHOP = {
  "process-step-1:sticky-notes": [{ id: "n", text: "long queues", x: 16, y: 16, colour: 0, createdAt: "" }],
  "process-step-1:chosen-problem": ["n"],
  "process-step-3:sticky-notes": [{ id: "a", text: "Add self-checkout", x: 16, y: 16, colour: 0, createdAt: "" }],
  "process:step-5:answer": [{ id: "a", name: "Add self-checkout", column: "now-high" }],
  "process:step-6:people": [{ id: "p", name: "Ana" }],
};

for (const [name, saved] of [["empty", {}], ["filled", WORKSHOP]] as const) {
  test(`on a phone the Timer starts clear of the Process Step Bar and Done (${name} pages)`, async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.addInitScript((values) => {
      for (const n of [1, 2, 3, 4, 5, 6]) localStorage.setItem(`welcome-tour:step-${n}:seen`, "1");
      for (const [key, value] of Object.entries(values)) localStorage.setItem(key, JSON.stringify(value));
    }, saved);
    for (let n = 0; n <= 6; n++) {
      await page.goto(`/process/${n}`);
      const widget = clock(page).locator("xpath=..");
      const timer = (await widget.boundingBox())!;
      expect(timer.x).toBeGreaterThanOrEqual(0);
      expect(timer.y).toBeGreaterThanOrEqual(0);
      expect(timer.x + timer.width).toBeLessThanOrEqual(PHONE.width);
      expect(timer.y + timer.height).toBeLessThanOrEqual(PHONE.height);
      for (const button of await page.locator("ol button").all())
        expect(overlaps(timer, (await button.boundingBox())!), `step ${n}: bar`).toBe(false);
      if (n === 0) continue;
      // Step 1 opens in Adding with nothing saved, where the button is "Next: pick one".
      const done = page.locator('[data-tour="done-button"]');
      expect(overlaps(timer, (await done.boundingBox())!), `step ${n}: Done, page at the top`).toBe(false);
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      expect(overlaps(timer, (await done.boundingBox())!), `step ${n}: Done, page at the end`).toBe(false);
    }
  });
}

test("a dragged spot still wins over the phone default after a reload", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto("/process/0");
  const widget = clock(page).locator("xpath=..");
  const before = (await widget.boundingBox())!;
  await page.mouse.move(before.x + before.width / 2, before.y + 10);
  await page.mouse.down();
  await page.mouse.move(5, 400, { steps: 10 });
  await page.mouse.up();
  const dragged = (await widget.boundingBox())!;
  expect(dragged.x).toBeLessThan(5);

  await page.reload();
  await expect.poll(async () => (await widget.boundingBox())!.x).toBeLessThan(5);
  expect((await widget.boundingBox())!.y).toBeCloseTo(dragged.y, 0);
});
