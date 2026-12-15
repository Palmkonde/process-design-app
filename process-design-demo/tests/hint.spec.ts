import { expect, test } from "@playwright/test";

import { HINTS } from "../lib/ideas-hints";

test("step 3 shows one known Hint as plain text and hydrates cleanly", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
  page.on("pageerror", (e) => problems.push(e.message));

  await page.goto("/process");
  await page.getByRole("button", { name: "Done" }).click();
  await page.getByRole("button", { name: "Done" }).click();

  const hint = page.getByTestId("hint");
  await expect(hint).not.toBeEmpty();
  expect(HINTS).toContain(await hint.innerText());
  // Plain text: nothing the visitor can type into, and no "another hint" button.
  await expect(page.getByRole("textbox")).toHaveCount(0);
  await expect(hint.getByRole("button")).toHaveCount(0);
  expect(problems.filter((p) => /hydrat/i.test(p))).toEqual([]);
});

test("a Hint is picked at random from the list across visits", async ({ page }) => {
  const seen = new Set<string>();
  for (let i = 0; i < 12 && seen.size < 2; i++) {
    await page.goto("/process");
    await page.getByRole("button", { name: "Done" }).click();
    await page.getByRole("button", { name: "Done" }).click();
    await expect(page.getByTestId("hint")).not.toBeEmpty();
    seen.add(await page.getByTestId("hint").innerText());
  }
  expect(seen.size).toBeGreaterThan(1);
});
