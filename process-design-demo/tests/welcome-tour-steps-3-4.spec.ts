import { expect, test, type Page } from "@playwright/test";

const seen = (n: number) => `welcome-tour:step-${n}:seen`;

const overlay = (page: Page) => page.getByTestId("overlay");
const card = (page: Page) => page.getByTestId("welcome-tour-card");
const next = (page: Page) => card(page).getByRole("button", { name: "Next" });
const skip = (page: Page) => card(page).getByRole("button", { name: "Skip tour" });
const tourDone = (page: Page) => card(page).getByRole("button", { name: "Done" });
const replay = (page: Page) => page.getByRole("button", { name: "Replay the Welcome Tour" });

async function markSeen(page: Page, ...steps: number[]) {
  await page.addInitScript((keys) => keys.forEach((k) => localStorage.setItem(k, "1")), steps.map(seen));
}

// One carried-in idea and its stored Sticky Note, as step 3 would have saved it.
const IDEA = { id: "a", text: "plant trees", x: 20, y: 20, colour: 0, createdAt: "2026-01-01T00:00:00Z" };
async function seedIdea(page: Page) {
  await page.addInitScript((idea) => localStorage.setItem("process-step-3:sticky-notes", JSON.stringify([idea])), IDEA);
}

// Walk the tour with Next, collecting each highlight's title, until its Done.
async function walk(page: Page) {
  const titles: string[] = [];
  for (;;) {
    titles.push(await card(page).locator("p").first().innerText());
    if (await tourDone(page).isVisible()) break;
    await next(page).click();
  }
  return titles;
}

test("a first visit to step 3 starts its tour, dimmed, on the canvas", async ({ page }) => {
  await page.goto("/process/3");
  await expect(overlay(page)).toBeVisible();
  await expect(page.getByText("Go for lots of ideas")).toBeVisible();
});

const sources = (page: Page) => card(page).getByTestId("tour-source");
const GOAL = JSON.stringify([{ action: "cut the queue", audience: "", goal: "" }]);
const seedGoal = (page: Page) =>
  page.addInitScript((goal) => localStorage.setItem("process-step-2:problem-statement", goal), GOAL);

// Walk the tour with Next, collecting each stop's title and tag, until its Done.
async function walkTagged(page: Page) {
  const stops: [string, string | null][] = [];
  for (;;) {
    const title = await card(page).locator("p").first().innerText();
    stops.push([title, (await sources(page).count()) ? await sources(page).innerText() : null]);
    if (await tourDone(page).isVisible()) return stops;
    await next(page).click();
  }
}

test("step 3's tour teaches ideation in 4 stops, ending with the Product Backlog", async ({ page }) => {
  await page.goto("/process/3");
  expect(await walkTagged(page)).toEqual([
    ["Go for lots of ideas", "Design Thinking"],
    ["Stuck?", null],
    ["Write, move, draw", null],
    ["Ideas become work", "Scrum"],
  ]);
});

test("with a Sprint Goal from step 2, step 3's tour also points at it", async ({ page }) => {
  await seedGoal(page);
  await page.goto("/process/3");
  expect(await walk(page)).toEqual([
    "Go for lots of ideas",
    "Aim at your goal",
    "Stuck?",
    "Write, move, draw",
    "Ideas become work",
  ]);
});

test("a first visit to step 4 starts its own tour even though step 3's was skipped", async ({ page }) => {
  await markSeen(page, 3);
  await seedIdea(page);
  await page.goto("/process/4");
  await expect(overlay(page)).toBeVisible();
  await expect(page.getByText("User stories", { exact: true })).toBeVisible();
});

test("and step 3's tour still starts when step 4's was skipped", async ({ page }) => {
  await markSeen(page, 4);
  await page.goto("/process/3");
  await expect(overlay(page)).toBeVisible();
});

test("step 4's tour teaches user stories in 4 stops, ending with the Product Backlog", async ({ page }) => {
  await seedIdea(page);
  await page.goto("/process/4");
  expect(await walkTagged(page)).toEqual([
    ["User stories", "Used with Scrum"],
    ["Your ideas", null],
    ["Three parts", null],
    ["Your Product Backlog", "Scrum"],
  ]);
});

test("with no ideas carried in, step 4's tour is short and has no chips to highlight", async ({ page }) => {
  await page.goto("/process/4");
  expect(await walkTagged(page)).toEqual([
    ["User stories", "Used with Scrum"],
    ["Nothing here yet", null],
    ["Your Product Backlog", "Scrum"],
  ]);
});

test("during the tour a click on the lit-up Done button does not leave the step", async ({ page }) => {
  await seedIdea(page);
  await page.goto("/process/4");
  await next(page).click(); // ideas
  await next(page).click(); // the three parts
  await next(page).click(); // Done
  await expect(page.getByText("Your Product Backlog")).toBeVisible();
  const box = (await page.locator('[data-tour="done-button"]').boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page).toHaveURL(/\/process\/4$/);
  await expect(overlay(page)).toBeVisible();
});

test("Skip tour and finishing are not restarted by a reload, on each step", async ({ page }) => {
  await page.goto("/process/3");
  await skip(page).click();
  await expect(overlay(page)).toBeHidden();
  await page.reload();
  await expect(overlay(page)).toBeHidden();

  await page.goto("/process/4");
  await expect(overlay(page)).toBeVisible();
  await walk(page);
  await tourDone(page).click();
  await page.reload();
  await expect(overlay(page)).toBeHidden();
});

test("the ? button replays only its own step's tour from the first highlight", async ({ page }) => {
  await markSeen(page, 3, 4);
  await seedIdea(page);

  await page.goto("/process/3");
  await expect(overlay(page)).toBeHidden();
  // Retried: a click before the page has hydrated reaches no handler.
  await expect(async () => {
    await replay(page).click();
    await expect(page.getByText("Go for lots of ideas")).toBeVisible({ timeout: 1000 });
  }).toPass();

  await page.goto("/process/4");
  await expect(overlay(page)).toBeHidden();
  await expect(async () => {
    await replay(page).click();
    await expect(page.getByText("User stories", { exact: true })).toBeVisible({ timeout: 1000 });
  }).toPass();
});

test("saved Sticky Notes, ink and written Ghost Notes are identical before and after the tours", async ({
  page,
}) => {
  await markSeen(page, 3, 4);
  await page.goto("/process/3");
  await page.getByRole("button", { name: "Add Sticky Note" }).click();
  await page.keyboard.type("kept idea");
  await page.getByRole("heading", { name: "Generate Ideas" }).click();
  const canvas = page.getByTestId("ink-canvas");
  const box = (await canvas.boundingBox())!;
  await page.mouse.move(box.x + 300, box.y + 300);
  await page.mouse.down();
  await page.mouse.move(box.x + 400, box.y + 340);
  await page.mouse.up();

  const snapshot = () =>
    page.evaluate(() =>
      ["process-step-3:sticky-notes", "process-step-3:ink", "process-step-4:answers"].map((k) => localStorage.getItem(k)),
    );
  const before3 = await snapshot();

  await replay(page).click();
  await walk(page);
  await tourDone(page).click();
  expect(await snapshot()).toEqual(before3);

  await page.getByRole("button", { name: "Done", exact: true }).click();
  await page.getByTestId("ghost-note").first().click();
  await page.keyboard.type("kept answer");
  await page.getByRole("heading", { name: "Write the Product Backlog" }).click();
  const before4 = await snapshot();

  await replay(page).click();
  await walk(page);
  await tourDone(page).click();
  expect(await snapshot()).toEqual(before4);
  await expect(page.getByRole("textbox", { name: "As a… (who is it for?)" })).toHaveValue("kept answer");
});

for (const [path, name] of [
  ["/process/3", "step 3"],
  ["/process/4", "step 4"],
] as const) {
  test(`at a phone-width screen every ${name} tour message and its buttons stay in view`, async ({ page }) => {
    await seedIdea(page);
    await seedGoal(page);
    await page.setViewportSize({ width: 375, height: 700 });
    await page.goto(path);
    for (;;) {
      // Retries, so a card still sliding into place is not measured mid-move.
      await expect(card(page)).toBeInViewport({ ratio: 1 });
      await expect(skip(page)).toBeVisible();
      if ((await card(page).innerText()).includes("Stuck?")) await expect(page.getByTestId("hint")).toBeInViewport();
      if (await tourDone(page).isVisible()) break;
      await next(page).click();
    }
  });
}

test("step 3's Hint stop says the Hint can be clicked for another", async ({ page }) => {
  await page.goto("/process/3");
  await next(page).click(); // the idea -> Hint
  await expect(card(page)).toContainText("Click it to get another one");
});
