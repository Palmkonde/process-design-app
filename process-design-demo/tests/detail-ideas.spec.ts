import { expect, test, type Page } from "@playwright/test";

const step = (page: Page, n: number) => page.getByRole("button", { name: new RegExp(`^${n}`) });
const done = (page: Page) => page.getByRole("button", { name: "Done" });
const add = (page: Page) => page.getByRole("button", { name: "Add Sticky Note" });
const chips = (page: Page) => page.getByTestId("idea-chip");
const ghosts = (page: Page) => page.getByTestId("ghost-note");
const title = (page: Page) => page.getByRole("heading", { name: "Detail the Ideas" });

// Reach step 4 the way a visitor does: write ideas on step 3, then click Done.
async function reachStep4(page: Page, ...ideas: string[]) {
  await page.goto("/process/3");
  for (const idea of ideas) {
    await add(page).click();
    await page.keyboard.type(idea);
    await page.getByRole("heading", { name: "Give us some Ideas" }).click();
  }
  await done(page).click();
  await expect(page).toHaveURL(/\/process\/4$/);
}

test("shows the title, a chip per idea in step 3's order, the first idea big and two Ghost Notes", async ({ page }) => {
  await reachStep4(page, "plant trees", "fix the bus");
  await expect(title(page)).toBeVisible();
  await expect(chips(page)).toHaveText([/plant trees/, /fix the bus/]);
  await expect(chips(page).first()).toHaveAttribute("aria-current", "true");
  await expect(chips(page).last()).not.toHaveAttribute("aria-current", "true");
  await expect(page.getByTestId("big-note")).toHaveText("plant trees");
  await expect(ghosts(page)).toHaveText([/What is this\?/, /How does it solve the problem\?/]);
});

test("clicking a chip shows that idea with the same two Ghost Notes", async ({ page }) => {
  await reachStep4(page, "plant trees", "fix the bus");
  await chips(page).last().click();
  await expect(page.getByTestId("big-note")).toHaveText("fix the bus");
  await expect(chips(page).last()).toHaveAttribute("aria-current", "true");
  await expect(chips(page).first()).not.toHaveAttribute("aria-current", "true");
  await expect(ghosts(page)).toHaveText([/What is this\?/, /How does it solve the problem\?/]);
});

test("Done is enabled with nothing written, opens step 5 and step 4 stays done", async ({ page }) => {
  await reachStep4(page, "plant trees");
  await expect(done(page)).toBeEnabled();
  await done(page).click();
  await expect(page).toHaveURL(/\/process\/5$/);
  await expect(step(page, 4).locator("svg")).toBeVisible();
  await step(page, 4).click();
  await expect(title(page)).toBeVisible();
  await step(page, 3).click(); // the current step shows no check, so leave it to see
  await expect(step(page, 4).locator("svg")).toBeVisible();
});

test("with no step 3 notes, step 4 points back to step 3 and Done is still enabled", async ({ page }) => {
  await page.goto("/process/4");
  await expect(page.getByText("Write some ideas in step 3 first.")).toBeVisible();
  await expect(chips(page)).toHaveCount(0);
  await expect(done(page)).toBeEnabled();
  // A click before hydration does nothing, so retry until the page responds.
  await expect(async () => {
    await done(page).click();
    await expect(page).toHaveURL(/\/process\/5$/, { timeout: 500 });
  }).toPass();
});
