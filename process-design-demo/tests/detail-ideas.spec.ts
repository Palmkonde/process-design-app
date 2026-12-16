import { expect, test, type Page } from "@playwright/test";

const step = (page: Page, n: number) => page.getByRole("button", { name: new RegExp(`^${n}`) });
const done = (page: Page) => page.getByRole("button", { name: "Done" });
const add = (page: Page) => page.getByRole("button", { name: "Add Sticky Note" });
const chips = (page: Page) => page.getByTestId("idea-chip");
const ghosts = (page: Page) => page.getByTestId("ghost-note");
const title = (page: Page) => page.getByRole("heading", { name: "Write the Product Backlog" });
const answer = (page: Page, question: string) => page.getByRole("textbox", { name: question });
const WHO = "As a… (who is it for?)";
const WHAT = "I want… (what is it?)";
const HOW = "so that… (how does it help reach the Sprint Goal?)";
const ALL_THREE = [/As a…/, /I want…/, /so that…/];

// These tests are about the Ghost Notes, not the tours (see welcome-tour-steps-3-4.spec.ts).
// Step 5 is marked seen too, since some tests go on to it.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    for (const n of [3, 4, 5]) localStorage.setItem(`welcome-tour:step-${n}:seen`, "1");
  });
});

// Reach step 4 the way a visitor does: write ideas on step 3, then click Done.
async function reachStep4(page: Page, ...ideas: string[]) {
  await page.goto("/process/3");
  for (const idea of ideas) {
    await add(page).click();
    await page.keyboard.type(idea);
    await page.getByRole("heading", { name: "Generate Ideas" }).click();
  }
  await done(page).click();
  await expect(page).toHaveURL(/\/process\/4$/);
}

test("shows the title, a chip per idea in step 3's order, the first idea big and three Ghost Notes", async ({ page }) => {
  await reachStep4(page, "plant trees", "fix the bus");
  await expect(title(page)).toBeVisible();
  await expect(chips(page)).toHaveText([/plant trees/, /fix the bus/]);
  await expect(chips(page).first()).toHaveAttribute("aria-current", "true");
  await expect(chips(page).last()).not.toHaveAttribute("aria-current", "true");
  await expect(page.getByTestId("big-note")).toHaveText("plant trees");
  await expect(ghosts(page)).toHaveText(ALL_THREE);
});

test("a Mission under the title says what the step is for, with or without ideas", async ({ page }) => {
  await page.goto("/process/4");
  await expect(page.getByTestId("mission")).toContainText("write each idea as a user story");
  await reachStep4(page, "plant trees");
  await expect(page.getByTestId("mission")).toContainText("write each idea as a user story");
});

test("clicking a chip shows that idea with the same three Ghost Notes", async ({ page }) => {
  await reachStep4(page, "plant trees", "fix the bus");
  await chips(page).last().click();
  await expect(page.getByTestId("big-note")).toHaveText("fix the bus");
  await expect(chips(page).last()).toHaveAttribute("aria-current", "true");
  await expect(chips(page).first()).not.toHaveAttribute("aria-current", "true");
  await expect(ghosts(page)).toHaveText(ALL_THREE);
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
  // A click before hydration does nothing, so retry until the page responds. Click only while
  // still on step 4: a slow navigation must not turn the retry into a click on step 5's Done.
  await expect(async () => {
    if (page.url().endsWith("/process/4")) await done(page).click();
    await expect(page).toHaveURL(/\/process\/5$/, { timeout: 2000 });
  }).toPass();
});

test("clicking a Ghost Note and typing makes a written note, which survives a reload", async ({ page }) => {
  await reachStep4(page, "plant trees");
  await ghosts(page).first().click();
  await page.keyboard.type("a tree"); // no click on the text area: it has the cursor already
  await expect(answer(page, WHO)).toHaveValue("a tree");
  await expect(ghosts(page)).toHaveText([/I want…/, /so that…/]);
  await page.reload();
  await expect(answer(page, WHO)).toHaveValue("a tree");
  await expect(ghosts(page)).toHaveCount(2);
});

test("clicking the text of a written note edits it over several lines", async ({ page }) => {
  await reachStep4(page, "plant trees");
  await ghosts(page).first().click();
  await page.keyboard.type("a tree");
  await page.getByRole("heading", { name: "Write the Product Backlog" }).click();
  await answer(page, WHO).click();
  await page.keyboard.press("End");
  await page.keyboard.press("Enter");
  await page.keyboard.type("with leaves");
  await expect(answer(page, WHO)).toHaveValue("a tree\nwith leaves");
});

test("a written note left empty goes back to a Ghost Note, and so does X", async ({ page }) => {
  await reachStep4(page, "plant trees");
  await ghosts(page).first().click();
  await title(page).click();
  await expect(answer(page, WHO)).toHaveCount(0);
  await expect(ghosts(page)).toHaveCount(3);

  await ghosts(page).last().click();
  await page.keyboard.type("cheap");
  await page.getByRole("button", { name: "Delete answer" }).click();
  await expect(answer(page, HOW)).toHaveCount(0);
  await expect(ghosts(page)).toHaveCount(3);
});

test("notes stay with their idea when switching ideas and back, and chips count written notes", async ({ page }) => {
  await reachStep4(page, "plant trees", "fix the bus");
  await expect(chips(page)).toHaveText([/plant trees.*0\/3/, /fix the bus.*0\/3/]);
  await ghosts(page).first().click();
  await page.keyboard.type("a tree");
  await ghosts(page).first().click();
  await page.keyboard.type("shade");
  await expect(chips(page).first()).toHaveText(/2\/3/);

  await chips(page).last().click();
  await expect(answer(page, WHO)).toHaveCount(0);
  await expect(ghosts(page)).toHaveCount(3);
  await chips(page).first().click();
  await expect(answer(page, WHO)).toHaveValue("a tree");
  await expect(answer(page, WHAT)).toHaveValue("shade");

  await page.getByRole("button", { name: "Delete answer" }).first().click();
  await expect(chips(page).first()).toHaveText(/1\/3/);
});

test("the three questions use different note colours", async ({ page }) => {
  await reachStep4(page, "plant trees");
  for (const text of ["a gardener", "a tree", "shade"]) {
    await ghosts(page).first().click();
    await page.keyboard.type(text);
  }
  const colour = (q: string) =>
    answer(page, q).locator("xpath=..").evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(new Set([await colour(WHO), await colour(WHAT), await colour(HOW)]).size).toBe(3);
});

const story = (page: Page) => page.getByTestId("big-note").getByTestId("story");

test("the big note reads the story back once any part is written, leaving blank parts out", async ({ page }) => {
  await reachStep4(page, "plant trees");
  await expect(story(page)).toHaveCount(0);
  await ghosts(page).nth(1).click();
  await page.keyboard.type("a tree");
  await expect(story(page)).toHaveText("I want a tree.");
  await ghosts(page).last().click();
  await page.keyboard.type("the yard is cool");
  await expect(story(page)).toHaveText("I want a tree, so that the yard is cool.");
  await ghosts(page).first().click();
  await page.keyboard.type("pupil");
  await expect(story(page)).toHaveText("As a pupil, I want a tree, so that the yard is cool.");
});

test("answers to the old two questions carry over to I want and so that", async ({ page }) => {
  await page.goto("/process/4");
  await page.evaluate(() => {
    const idea = { id: "a", text: "plant trees", x: 0, y: 0, colour: 0, createdAt: "" };
    localStorage.setItem("process-step-3:sticky-notes", JSON.stringify([idea]));
    localStorage.setItem(
      "process-step-4:answers",
      JSON.stringify([{ ideaId: "a", question: 0, text: "a tree" }, { ideaId: "a", question: 1, text: "shade" }]),
    );
  });
  await page.reload();
  await expect(answer(page, WHAT)).toHaveValue("a tree");
  await expect(answer(page, HOW)).toHaveValue("shade");
  await expect(ghosts(page)).toHaveText([/As a…/]);
  await expect(chips(page)).toHaveText([/2\/3/]);
});

test("step 4 never shows the term Ghost Note", async ({ page }) => {
  await reachStep4(page, "plant trees");
  await expect(page.locator("body")).not.toContainText("Ghost Note");
});

test("Ghost Notes work with the keyboard", async ({ page }) => {
  await reachStep4(page, "plant trees");
  await ghosts(page).first().focus();
  await page.keyboard.press("Enter");
  await page.keyboard.type("a tree");
  await expect(answer(page, WHO)).toHaveValue("a tree");
});

const stored = (page: Page, key: string) =>
  page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "[]"), key);
const step3Notes = (page: Page) => page.getByRole("textbox", { name: "Sticky Note" });

// Write on the first idea's Ghost Note, then go back to step 3 through the Process Step Bar.
async function writeThenBackToStep3(page: Page, ...ideas: string[]) {
  await reachStep4(page, ...ideas);
  await ghosts(page).first().click();
  await page.keyboard.type("a tree");
  await title(page).click();
  await step(page, 3).click();
  await expect(step3Notes(page)).toHaveCount(ideas.length);
}

test("editing an idea in step 3 keeps its step 4 notes", async ({ page }) => {
  await writeThenBackToStep3(page, "plant trees");
  await page.getByTestId("sticky-note").dblclick();
  await page.keyboard.press("End");
  await page.keyboard.type(" everywhere");
  await step(page, 4).click();
  await expect(page.getByTestId("big-note")).toContainText("plant trees everywhere");
  await expect(answer(page, WHO)).toHaveValue("a tree");
  await expect(chips(page)).toHaveText([/plant trees everywhere.*1\/3/]);
});

test("deleting an idea in step 3 removes its chip and its saved step 4 notes, after a reload too", async ({ page }) => {
  await writeThenBackToStep3(page, "plant trees", "fix the bus");
  await page.getByRole("button", { name: "Delete Sticky Note" }).first().click();
  await expect(step3Notes(page)).toHaveCount(1);
  // Gone from the saved data while step 4 is not open.
  expect(await stored(page, "process-step-4:answers")).toEqual([]);
  await step(page, 4).click();
  await expect(chips(page)).toHaveText([/fix the bus.*0\/3/]);
  await expect(answer(page, WHO)).toHaveCount(0);
  await page.reload();
  await expect(chips(page)).toHaveText([/fix the bus.*0\/3/]);
  await expect(page.getByTestId("big-note")).toHaveText("fix the bus");
  expect(await stored(page, "process-step-4:answers")).toEqual([]);
});

test("deleting an idea keeps the notes of the other ideas", async ({ page }) => {
  await reachStep4(page, "plant trees", "fix the bus");
  await chips(page).last().click();
  await ghosts(page).first().click();
  await page.keyboard.type("a bus");
  await title(page).click();
  await step(page, 3).click();
  await page.getByRole("button", { name: "Delete Sticky Note" }).first().click();
  await step(page, 4).click();
  await expect(chips(page)).toHaveText([/fix the bus.*1\/3/]);
  await expect(answer(page, WHO)).toHaveValue("a bus");
});

test("an idea added in step 3 after visiting step 4 shows up with three Ghost Notes", async ({ page }) => {
  await writeThenBackToStep3(page, "plant trees");
  await add(page).click();
  await page.keyboard.type("fix the bus");
  await page.getByRole("heading", { name: "Generate Ideas" }).click();
  await step(page, 4).click();
  await expect(chips(page)).toHaveText([/plant trees.*1\/3/, /fix the bus.*0\/3/]);
  await chips(page).last().click();
  await expect(page.getByTestId("big-note")).toHaveText("fix the bus");
  await expect(ghosts(page)).toHaveText(ALL_THREE);
});

test("an idea with no written notes is still on step 4 and still carried on to step 5", async ({ page }) => {
  await reachStep4(page, "plant trees", "fix the bus");
  await ghosts(page).first().click();
  await page.keyboard.type("a tree");
  await title(page).click();
  await done(page).click();
  await expect(page).toHaveURL(/\/process\/5$/);
  await step(page, 4).click();
  await expect(chips(page)).toHaveText([/plant trees.*1\/3/, /fix the bus.*0\/3/]);
  // Step 5 reads step 3's saved notes: none was dropped.
  expect((await stored(page, "process-step-3:sticky-notes")).map((n: { text: string }) => n.text)).toEqual([
    "plant trees",
    "fix the bus",
  ]);
});

const goalLine = (page: Page) => page.getByTestId("sprint-goal");

async function seedGoal(page: Page, fields: { action: string; audience: string; goal: string }) {
  await page.goto("/process/4");
  await page.evaluate((f) => {
    localStorage.setItem("process-step-2:problem-statement", JSON.stringify([f]));
    localStorage.setItem("welcome-tour:step-2:seen", "1");
  }, fields);
  await page.reload();
}

test("shows step 2's Sprint Goal, the same sentence as step 3", async ({ page }) => {
  await seedGoal(page, { action: "borrow in one minute", audience: "students", goal: "fines drop" });
  await expect(goalLine(page)).toContainText("By the end of this sprint, students can borrow in one minute so that fines drop.");
  await expect(goalLine(page).getByRole("textbox")).toHaveCount(0);
});

test("with all of step 2 blank, step 4 shows no Sprint Goal", async ({ page }) => {
  await seedGoal(page, { action: " ", audience: "", goal: "" });
  await expect(title(page)).toBeVisible();
  await expect(goalLine(page)).toHaveCount(0);
  await expect(page.getByText("By the end of this sprint")).toHaveCount(0);
});

test("changing step 2 updates the Sprint Goal on step 4, which still works with no ideas", async ({ page }) => {
  await seedGoal(page, { action: "cut the queue", audience: "", goal: "" });
  await expect(page.getByText("Write some ideas in step 3 first.")).toBeVisible();
  await step(page, 2).click();
  await page.getByRole("textbox", { name: "Who" }).fill("students");
  await step(page, 4).click();
  await expect(goalLine(page)).toContainText("By the end of this sprint, students can cut the queue.");
  await expect(done(page)).toBeEnabled();
});

test("a long idea's chip is shortened with an ellipsis, keeping the count and the full text", async ({ page }) => {
  const long = "Plain-language fee poster by the front desk, in three languages";
  // Seeded, to carry a two-line idea.
  await page.goto("/process/4");
  await page.evaluate(
    (ideas) => localStorage.setItem("process-step-3:sticky-notes", JSON.stringify(ideas)),
    [long, "bus\nstop"].map((text, i) => ({ id: `${i}`, text, x: 0, y: 0, colour: 0, createdAt: "" })),
  );
  await page.reload();

  const chip = chips(page).first();
  await expect(chip).toHaveAttribute("title", long);
  await expect(chip).toHaveAccessibleName(new RegExp(`^${long}\\s*· 0/\\d+$`));
  const idea = chip.getByText(long);
  await expect(idea).toHaveCSS("text-overflow", "ellipsis");
  expect(await idea.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);

  const count = chip.getByText(/^\s*· 0\/\d+$/);
  expect(await count.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  const [chipBox, countBox] = [(await chip.boundingBox())!, (await count.boundingBox())!];
  expect(countBox.x + countBox.width).toBeLessThanOrEqual(chipBox.x + chipBox.width);

  // A short idea, even a two-line one, shows in full on one line.
  const short = chips(page).last().getByText("bus stop");
  expect(await short.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  expect((await chips(page).last().boundingBox())!.height).toBe(chipBox.height);
});
