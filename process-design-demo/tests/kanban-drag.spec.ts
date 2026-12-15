import { expect, test, type Page } from "@playwright/test";

// Issue #32: dragging a card between columns could bounce it back and forth
// until React stopped with "Maximum update depth exceeded". These tests drag
// cards along fixed random paths over steps 5 and 6 and watch the console.

const NAMES = [
  "Add self-checkout",
  "Barcode every book",
  "Late fee emails",
  "Reading app",
  "New shelves",
  "Book club",
  "Quiet zone",
  "Night hours",
];

async function seed(page: Page, path: string) {
  await page.goto(path);
  await page.evaluate((names) => {
    localStorage.clear();
    localStorage.setItem("welcome-tour:step-5:seen", "1");
    localStorage.setItem("welcome-tour:step-6:seen", "1");
    const ideas = names.map((text, i) => ({ id: `n${i}`, text, x: 0, y: 0, colour: 0, createdAt: "" }));
    localStorage.setItem("process-step-3:sticky-notes", JSON.stringify(ideas));
    const boxes = ["now-high", "now-mid", "now-low"];
    const sorted = names.map((name, i) => ({ id: `n${i}`, name, column: i < 6 ? boxes[i % 3] : "tray" }));
    localStorage.setItem("process:step-5:answer", JSON.stringify(sorted));
    const people = [
      { id: "p1", name: "Ana" },
      { id: "p2", name: "Ben" },
      { id: "p3", name: "Chai" },
    ];
    localStorage.setItem("process:step-6:people", JSON.stringify(people));
  }, NAMES);
  await page.reload();
}

// The same pseudo-random paths every run.
function random(start: number) {
  let state = start;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

async function wanderingDrags(page: Page, drags: number) {
  const next = random(7);
  const { width, height } = page.viewportSize()!;
  const cards = page.locator("[data-slot=card]");
  for (let k = 0; k < drags; k++) {
    const count = await cards.count();
    const box = await cards.nth(Math.floor(next() * count)).boundingBox();
    if (!box) continue;
    await page.mouse.move(box.x + 8, box.y + 5);
    await page.mouse.down();
    for (let s = 0; s < 6; s++) {
      await page.mouse.move(next() * width, 150 + next() * (height + 300), { steps: 20 });
    }
    await page.mouse.up();
    await page.waitForTimeout(100);
  }
}

for (const [width, height] of [
  [1366, 768],
  [600, 900],
]) {
  for (const path of ["/process/5", "/process/6"]) {
    test(`dragging cards around ${path} at ${width}x${height} never loops`, async ({ page }) => {
      test.slow();
      const errors: string[] = [];
      page.on("console", (m) => {
        if (m.type() === "error" && m.text().includes("Maximum update depth")) errors.push(m.text());
      });
      await page.setViewportSize({ width, height });
      await seed(page, path);
      await expect(page.locator("[data-slot=card]").first()).toBeVisible();
      await wanderingDrags(page, 12);
      expect(errors).toEqual([]);
    });
  }
}
