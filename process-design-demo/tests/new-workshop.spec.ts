import { expect, test, type Page } from "@playwright/test";

const NOTE = { id: "n", text: "long queues", x: 16, y: 16, colour: 0, createdAt: "2026-01-01T00:00:00Z" };

const startLink = (page: Page) => page.getByRole("link", { name: "Start", exact: true });
const continueLink = (page: Page) => page.getByRole("link", { name: "Continue" });
const startNew = (page: Page) => page.getByRole("button", { name: "Start new workshop" }).first();
const dialog = (page: Page) => page.getByRole("alertdialog");
const confirm = (page: Page) => dialog(page).getByRole("button", { name: "Start new workshop" });
const stored = (page: Page, key: string) => page.evaluate((k) => localStorage.getItem(k), key);

// A last team's workshop: a step 1 note, a used Timer moved on screen, and a seen tour.
async function seedWorkshop(page: Page, path = "/") {
  await page.goto(path);
  await page.evaluate((note) => {
    localStorage.setItem("process-step-1:sticky-notes", JSON.stringify([note]));
    localStorage.setItem("process:timer", JSON.stringify([{ stepId: 0, secondsLeft: 42, running: false }]));
    localStorage.setItem("process:timer-position", JSON.stringify([{ x: 5, y: 300 }]));
    localStorage.setItem("welcome-tour:step-1:seen", "1");
  }, NOTE);
  await page.reload();
}

test("with nothing saved, the Landing Page shows just Start", async ({ page }) => {
  await page.goto("/");
  await expect(startLink(page)).toBeVisible();
  await expect(continueLink(page)).toHaveCount(0);
  await expect(startNew(page)).toHaveCount(0);
});

test("a used Timer and seen tours alone are not an unfinished workshop", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.setItem("process:timer", JSON.stringify([{ stepId: 0, secondsLeft: 42, running: false }]));
    localStorage.setItem("welcome-tour:step-1:seen", "1");
  });
  await page.reload();
  await expect(startLink(page)).toBeVisible();
  await expect(continueLink(page)).toHaveCount(0);
});

test("with saved Answers it offers Continue, which keeps everything, and Start new workshop", async ({ page }) => {
  await seedWorkshop(page);
  await expect(startNew(page)).toBeVisible();
  await expect(startLink(page)).toHaveCount(0);
  await continueLink(page).click();
  await expect(page).toHaveURL(/\/process\/0$/);
  await page.goto("/process/1");
  await expect(page.getByRole("textbox", { name: "Sticky Note" })).toHaveValue("long queues");
});

test("Start new workshop asks first, offers the Summary File, and Cancel keeps everything", async ({ page }) => {
  await seedWorkshop(page);
  await startNew(page).click();
  await expect(dialog(page)).toContainText("Start a new workshop?");

  const download = page.waitForEvent("download");
  await dialog(page).getByRole("button", { name: "Download Summary File first" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^workshop-summary-\d{4}-\d{2}-\d{2}\.md$/);

  await dialog(page).getByRole("button", { name: "Cancel" }).click();
  await expect(dialog(page)).toHaveCount(0);
  await expect(page).toHaveURL(/\/$/);
  expect(await stored(page, "process-step-1:sticky-notes")).toContain("long queues");
});

test("confirming empties every step, resets the Timer, and runs each tour again", async ({ page }) => {
  await seedWorkshop(page);
  await startNew(page).click();
  await confirm(page).click();
  await expect(page).toHaveURL(/\/process\/0$/);
  await expect(page.getByTestId("global-timer-clock")).toHaveText(/^0?5:00$/);
  expect(await stored(page, "process:timer-position")).toBeNull();
  expect(await stored(page, "welcome-tour:step-1:seen")).toBeNull();

  await page.goto("/process/1");
  await expect(page.getByTestId("overlay")).toBeVisible(); // step 1's tour runs again
  await expect(page.getByRole("textbox", { name: "Sticky Note" })).toHaveCount(0);
});

test("a store nobody lists by hand is cleared too: step 3's ink", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("welcome-tour:step-3:seen", "1"));
  await page.goto("/process/3");
  const box = (await page.getByTestId("ink-canvas").boundingBox())!;
  await page.mouse.move(box.x + 60, box.y + 200);
  await page.mouse.down();
  await page.mouse.move(box.x + 160, box.y + 260, { steps: 5 });
  await page.mouse.up();
  await expect(page.getByTestId("ink-stroke")).toHaveCount(1);

  await page.goto("/");
  await startNew(page).click(); // the ink alone counts as an unfinished workshop
  await confirm(page).click();
  await expect(page).toHaveURL(/\/process\/0$/);
  await page.goto("/process/3");
  await expect(page.getByTestId("ink-canvas")).toBeVisible();
  await expect(page.getByTestId("ink-stroke")).toHaveCount(0);
});

test("the Summary's Start new workshop button does the same", async ({ page }) => {
  await seedWorkshop(page, "/process/summary");
  await startNew(page).click();
  await dialog(page).getByRole("button", { name: "Cancel" }).click();
  expect(await stored(page, "process-step-1:sticky-notes")).toContain("long queues");

  await startNew(page).click();
  await confirm(page).click();
  await expect(page).toHaveURL(/\/process\/0$/);
  expect(await stored(page, "process-step-1:sticky-notes")).toBeNull();
});

test("a step 2 box typed into and cleared again is not an unfinished workshop", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() =>
    localStorage.setItem("process-step-2:problem-statement", JSON.stringify([{ action: "", audience: " ", goal: "" }])),
  );
  await page.reload();
  await expect(startLink(page)).toBeVisible();
  await expect(continueLink(page)).toHaveCount(0);
});

test("a store saved on a page the Landing Page never imports is found and cleared: the Sprint Board", async ({
  page,
}) => {
  await page.goto("/");
  // As the Sprint Board's own save() leaves it: its items, and its key in createLocalStore's index.
  await page.evaluate(() => {
    localStorage.setItem("sprint-board:sticky-notes", JSON.stringify([{ id: "s", text: "fix login", column: "todo" }]));
    localStorage.setItem("local-store:keys", JSON.stringify(["sprint-board:sticky-notes"]));
  });
  await page.reload();
  await startNew(page).click();
  await confirm(page).click();
  await expect(page).toHaveURL(/\/process\/0$/);
  expect(await stored(page, "sprint-board:sticky-notes")).toBeNull();
});
