import { expect, test, type Page } from "@playwright/test";

import { HINTS } from "../lib/ideas-hints";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("welcome-tour:step-3:seen", "1"));
});

test("step 3 shows one known Hint as plain text and hydrates cleanly", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
  page.on("pageerror", (e) => problems.push(e.message));

  await page.goto("/process/3");

  const hint = page.getByTestId("hint");
  await expect(hint).not.toBeEmpty();
  expect(HINTS).toContain(await hint.innerText());
  // Nothing the visitor can type into, and no second button inside the Hint.
  await expect(page.getByRole("textbox")).toHaveCount(0);
  await expect(hint.getByRole("button")).toHaveCount(0);
  expect(problems.filter((p) => /hydrat/i.test(p))).toEqual([]);
});

test("a Hint is picked at random from the list across visits", async ({ page }) => {
  const seen = new Set<string>();
  for (let i = 0; i < 12 && seen.size < 2; i++) {
    await page.goto("/process/3");
    await expect(page.getByTestId("hint")).not.toBeEmpty();
    seen.add(await page.getByTestId("hint").innerText());
  }
  expect(seen.size).toBeGreaterThan(1);
});

const hint = (page: Page) => page.getByTestId("hint");

test("clicking the Hint shows another Hint from the list every time, never the same twice in a row", async ({ page }) => {
  await page.goto("/process/3");
  await expect(hint(page)).not.toBeEmpty();
  let last = await hint(page).innerText();
  for (let i = 0; i < 20; i++) {
    await hint(page).click();
    await expect(hint(page)).not.toHaveText(last);
    const now = await hint(page).innerText();
    expect(HINTS).toContain(now);
    last = now;
  }
});

test("the Hint is a button that works with Enter and Space and has a name", async ({ page }) => {
  await page.goto("/process/3");
  await expect(hint(page)).not.toBeEmpty();
  const button = page.getByRole("button", { name: /\S/ }).and(hint(page));
  await expect(button).toBeVisible();

  let last = await hint(page).innerText();
  await hint(page).focus();
  for (const key of ["Enter", "Space", "Enter"]) {
    await page.keyboard.press(key);
    await expect(hint(page)).not.toHaveText(last);
    last = await hint(page).innerText();
  }
});

test("at a phone-width screen every Hint, the longest too, is fully visible", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto("/process/3");
  await expect(hint(page)).not.toBeEmpty();
  const longest = HINTS.reduce((a, b) => (b.length > a.length ? b : a));
  const seen = new Set<string>();
  for (let i = 0; i < 100 && !seen.has(longest); i++) {
    const text = await hint(page).innerText();
    seen.add(text);
    const box = (await hint(page).boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(375);
    expect(await hint(page).evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    await hint(page).click();
  }
  expect(seen).toContain(longest);
});

test("clicking the Hint changes no saved Sticky Note or ink stroke", async ({ page }) => {
  await page.goto("/process/3");
  await page.getByRole("button", { name: "Add Sticky Note" }).click();
  await page.keyboard.type("kept idea");
  await page.getByRole("heading", { name: "Give us some Ideas" }).click();
  const canvas = (await page.getByTestId("ink-canvas").boundingBox())!;
  await page.mouse.move(canvas.x + 300, canvas.y + 300);
  await page.mouse.down();
  await page.mouse.move(canvas.x + 400, canvas.y + 340);
  await page.mouse.up();

  const saved = () =>
    page.evaluate(() => Object.fromEntries(Object.entries(localStorage).filter(([k]) => k.startsWith("process-step-"))));
  const before = await saved();
  expect(Object.keys(before)).toEqual(expect.arrayContaining(["process-step-3:sticky-notes", "process-step-3:ink"]));

  for (let i = 0; i < 5; i++) await hint(page).click();
  expect(await saved()).toEqual(before);
});
