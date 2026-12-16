import { expect, test, type Page } from "@playwright/test";

// Welcome Tours on step 5 (Order the Backlog) and step 6 (Plan the Sprint), issue #26.
const overlay = (page: Page) => page.getByTestId("overlay");
const card = (page: Page) => page.getByTestId("welcome-tour-card");
const next = (page: Page) => card(page).getByRole("button", { name: "Next" });
const back = (page: Page) => card(page).getByRole("button", { name: "Back" });
const skip = (page: Page) => card(page).getByRole("button", { name: "Skip tour" });
const tourDone = (page: Page) => card(page).getByRole("button", { name: "Done" });
const replay = (page: Page) => page.getByRole("button", { name: "Replay the Welcome Tour" });

const idea = (id: string, text: string) => ({ id, text, x: 0, y: 0, colour: 0, createdAt: "" });
const ANSWERS: Record<string, unknown> = {
  "process-step-3:sticky-notes": [idea("a", "Add self-checkout"), idea("b", "Reading app")],
  "process:step-5:answer": [
    { id: "a", name: "Add self-checkout", column: "now-high" },
    { id: "b", name: "Reading app", column: "later-low" },
  ],
  "process:step-6:people": [{ id: "p", name: "Ana" }],
  "process:step-6:answer": [
    { id: "a", name: "Add self-checkout", column: "p", level: "high", feeling: "frog", feltIn: "p" },
  ],
};

// Saved Answers, plus any "seen" flags, set once before the first page load.
async function prepare(page: Page, seen: string[] = []) {
  await page.addInitScript(
    ({ answers, seen }) => {
      if (sessionStorage.getItem("prepared")) return;
      sessionStorage.setItem("prepared", "1");
      localStorage.clear();
      for (const [key, value] of Object.entries(answers)) localStorage.setItem(key, JSON.stringify(value));
      for (const step of seen) localStorage.setItem(`welcome-tour:${step}:seen`, "1");
    },
    { answers: ANSWERS, seen },
  );
}

const answers = (page: Page) =>
  page.evaluate((keys) => keys.map((k) => localStorage.getItem(k)), Object.keys(ANSWERS));

const TOURS = [
  {
    path: "/process/5",
    key: "step-5",
    other: "step-6",
    titles: ["Most valuable first", "This sprint or later", "How big is it?", "Know your capacity", "What happens next"],
  },
  {
    path: "/process/6",
    key: "step-6",
    other: "step-5",
    titles: ["Sprint Planning", "Add your team", "Say how you feel", "What comes next"],
  },
];

for (const tour of TOURS) {
  test.describe(`${tour.key} tour`, () => {
    test("a first visit starts it dimmed, even if the other step's tour was seen", async ({ page }) => {
      await prepare(page, [tour.other]);
      await page.goto(tour.path);
      await expect(overlay(page)).toBeVisible();
      await expect(card(page)).toContainText(tour.titles[0]);
    });

    test("Next and Back walk every highlight, and Answers stay the same", async ({ page }) => {
      await prepare(page);
      await page.goto(tour.path);
      await expect(card(page)).toContainText(tour.titles[0]);
      const before = await answers(page);
      for (const title of tour.titles.slice(1)) {
        await next(page).click();
        await expect(card(page)).toContainText(title);
      }
      await back(page).click();
      await expect(card(page)).toContainText(tour.titles.at(-2)!);
      await next(page).click();
      await tourDone(page).click();
      await expect(overlay(page)).toBeHidden();
      expect(await answers(page)).toEqual(before);

      await page.reload();
      await expect(overlay(page)).toBeHidden();
    });

    test("Skip tour stops it, a reload does not restart it, and ? replays it", async ({ page }) => {
      await prepare(page);
      await page.goto(tour.path);
      await skip(page).click();
      await expect(overlay(page)).toBeHidden();
      await page.reload();
      await expect(overlay(page)).toBeHidden();

      await replay(page).click();
      await expect(overlay(page)).toBeVisible();
      await expect(card(page)).toContainText(tour.titles[0]);
    });

    test("seeing this tour does not stop the other step's tour", async ({ page }) => {
      await prepare(page, [tour.key]);
      await page.goto(tour.path);
      await expect(overlay(page)).toBeHidden();
      await page.goto(tour.path === "/process/5" ? "/process/6" : "/process/5");
      await expect(overlay(page)).toBeVisible();
    });

    test("at phone width every message and its buttons are fully on screen", async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 780 });
      await prepare(page);
      await page.goto(tour.path);
      for (let i = 0; i < tour.titles.length; i++) {
        await expect(card(page)).toContainText(tour.titles[i]);
        await expect(card(page)).toBeInViewport({ ratio: 1 });
        if (i < tour.titles.length - 1) await next(page).click();
      }
    });
  });
}

test("with no ideas, step 5's tour is short and points back to steps 3 and 4", async ({ page }) => {
  await page.goto("/process/5");
  for (const [i, title] of ["Most valuable first", "No stories yet", "What happens next"].entries()) {
    if (i) await next(page).click();
    await expect(card(page)).toContainText(title);
  }
  await expect(tourDone(page)).toBeVisible();
});

test("step 5's tour tags ordering by value, the two backlogs, effort and capacity", async ({ page }) => {
  await prepare(page);
  await page.goto("/process/5");
  for (const [i, source] of ["Scrum", "Scrum", "Used with Scrum", "Used with Scrum", null].entries()) {
    if (i) await next(page).click();
    await expect(card(page)).toContainText(TOURS[0].titles[i]);
    await expect(card(page).getByTestId("tour-source")).toHaveText(source ? [source] : []);
  }
  await expect(tourDone(page)).toBeVisible();
});

test("step 6's tour tags Sprint Planning, openness and what comes next", async ({ page }) => {
  await prepare(page);
  await page.goto("/process/6");
  for (const [i, source] of ["Scrum", null, "Scrum", "Scrum"].entries()) {
    if (i) await next(page).click();
    await expect(card(page)).toContainText(TOURS[1].titles[i]);
    await expect(card(page).getByTestId("tour-source")).toHaveText(source ? [source] : []);
  }
  await expect(tourDone(page)).toBeVisible();
});
