import { expect, test, type Locator, type Page } from "@playwright/test";

// Steps 5 (Priority Grid) and 6 (Owner Lanes). Their notes are the ideas that
// step 4 details, which are step 3's Sticky Notes, so each test seeds those.
const IDEAS_KEY = "process-step-3:sticky-notes";
const idea = (id: string, text: string) => ({ id, text, x: 0, y: 0, colour: 0, createdAt: "" });
const IDEAS = [
  idea("a", "Add self-checkout"),
  idea("b", "Barcode every book"),
  idea("c", "Late fee emails"),
  idea("d", "Reading app"),
];

// Tall enough that every Priority Grid box is on screen to be dropped on.
test.use({ viewport: { width: 1280, height: 1100 } });

const done = (page: Page) => page.getByRole("button", { name: "Done", exact: true });
const card = (page: Page, text: string) =>
  page.locator("[data-slot=card]").filter({ hasText: text }).first();
const stored = (page: Page, key: string) =>
  page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "[]"), key);

async function seed(page: Page, path: string, values: Record<string, unknown>) {
  await page.goto(path);
  await page.evaluate((v) => {
    localStorage.clear();
    // The Welcome Tours are tested in welcome-tour-5-6.spec.ts; keep them out of the way here.
    localStorage.setItem("welcome-tour:step-5:seen", "1");
    localStorage.setItem("welcome-tour:step-6:seen", "1");
    for (const [key, value] of Object.entries(v)) localStorage.setItem(key, JSON.stringify(value));
  }, values);
  await page.reload();
}

async function dragTo(page: Page, from: Locator, x: number, y: number) {
  const box = (await from.boundingBox())!;
  await page.mouse.move(box.x + 10, box.y + 5);
  await page.mouse.down();
  await page.mouse.move(box.x + 30, box.y + 30, { steps: 5 });
  await page.mouse.move(x, y, { steps: 15 });
  await page.mouse.up();
  // dnd-kit swallows a click that lands right after a drop; a person never clicks that fast.
  await page.waitForTimeout(250);
}

const middle = async (locator: Locator) => {
  const box = (await locator.boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

// A Priority Grid box sits under its When header and beside its Level label.
async function dropInGrid(page: Page, text: string, when: string, level: string) {
  const { x } = await middle(page.getByRole("heading", { name: when, exact: true }));
  const { y } = await middle(page.getByRole("heading", { name: level, exact: true }));
  await dragTo(page, card(page, text), x, y);
}

async function dropInLane(page: Page, text: string, person: string) {
  const header = page.locator("div").filter({ hasText: new RegExp(`^${person}\\s*\\d+$`) }).first();
  const box = (await header.boundingBox())!;
  await dragTo(page, card(page, text), box.x + 60, box.y + 70);
}

async function pickFeeling(page: Page, text: string, feeling: string) {
  await card(page, text).getByRole("button", { name: /^(Pick a feeling|Feeling: )/ }).click();
  await page.getByRole("button", { name: feeling, exact: true }).click();
}

test.describe("step 5: Priority Grid", () => {
  test("with no ideas it says so and Done is off", async ({ page }) => {
    await seed(page, "/process/5", {});
    await expect(page.getByText("No ideas yet. Write some in Step 3")).toBeVisible();
    await expect(done(page)).toBeDisabled();
  });

  test("notes come only from the ideas: no add box, no delete", async ({ page }) => {
    await seed(page, "/process/5", {
      [IDEAS_KEY]: IDEAS,
      "process:step-5:answer": [{ id: "old", name: "Old typed note", column: "now-high" }],
    });
    await expect(page.getByText("4 notes still not sorted.")).toBeVisible();
    await expect(page.getByText("Old typed note")).toHaveCount(0);
    await expect(page.getByPlaceholder("New sticky note")).toHaveCount(0);
    await expect(page.getByRole("button", { name: /^Delete / })).toHaveCount(0);
  });

  test("dragging every note into a box turns Done on, and boxes survive a reload", async ({
    page,
  }) => {
    await seed(page, "/process/5", { [IDEAS_KEY]: IDEAS });
    await dropInGrid(page, "Add self-checkout", "Sprint Backlog", "High value");
    await dropInGrid(page, "Barcode every book", "Sprint Backlog", "Mid value");
    await dropInGrid(page, "Late fee emails", "Product Backlog", "Low value");
    await expect(done(page)).toBeDisabled();
    await dropInGrid(page, "Reading app", "Product Backlog", "High value");
    await expect(page.getByText("Every note has a box.")).toBeVisible();
    await expect(done(page)).toBeEnabled();
    await expect(card(page, "Add self-checkout")).toHaveClass(/bg-note-2/);

    await page.reload();
    const columns = Object.fromEntries(
      (await stored(page, "process:step-5:answer")).map((n: { id: string; column: string }) => [
        n.id,
        n.column,
      ]),
    );
    expect(columns).toEqual({ a: "now-high", b: "now-mid", c: "later-low", d: "later-high" });
    await done(page).click();
    await expect(page).toHaveURL(/\/process\/6$/);
  });

  const counter = (page: Page) => page.getByTestId("capacity");
  const capacity = (page: Page) => page.getByRole("spinbutton", { name: "Capacity" });
  const size = (page: Page, text: string) => card(page, text).getByRole("button", { name: /^Effort/ });
  const OVER = "too much, move something to the Product Backlog";
  const inSprint = {
    [IDEAS_KEY]: IDEAS,
    "process:step-5:answer": [
      { id: "a", name: "Add self-checkout", column: "now-high" },
      { id: "b", name: "Barcode every book", column: "now-mid" },
      { id: "c", name: "Late fee emails", column: "later-low" },
      { id: "d", name: "Reading app", column: "later-high" },
    ],
  };

  test("is titled and labelled as ordering the Product Backlog by value", async ({ page }) => {
    await seed(page, "/process/5", { [IDEAS_KEY]: IDEAS });
    await expect(page.getByRole("heading", { level: 2 })).toHaveText("Order the Backlog");
    for (const name of ["High value", "Mid value", "Low value", "Sprint Backlog", "Product Backlog"])
      await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
    await expect(page.getByText("we commit to these this sprint")).toBeVisible();
    await expect(page.getByText("stays in the backlog for later")).toBeVisible();
  });

  test("notes start at S; a click cycles the size without moving the note, and it is kept", async ({ page }) => {
    await seed(page, "/process/5", inSprint);
    await expect(counter(page)).toHaveText("Sprint Backlog: 2 of 8 effort points");
    await expect(size(page, "Add self-checkout")).toHaveText("S");
    await size(page, "Add self-checkout").click();
    await expect(size(page, "Add self-checkout")).toHaveText("M");
    await expect(counter(page)).toHaveText("Sprint Backlog: 3 of 8 effort points");
    await size(page, "Add self-checkout").press("Enter");
    await expect(counter(page)).toHaveText("Sprint Backlog: 4 of 8 effort points");
    // A note outside the Sprint Backlog costs nothing this sprint.
    await size(page, "Reading app").click();
    await expect(counter(page)).toHaveText("Sprint Backlog: 4 of 8 effort points");

    await page.reload();
    await expect(size(page, "Add self-checkout")).toHaveText("L");
    await expect(size(page, "Reading app")).toHaveText("M");
    await expect(counter(page)).toHaveText("Sprint Backlog: 4 of 8 effort points");
    expect((await stored(page, "process:step-5:answer")).map((n: { column: string }) => n.column)).toEqual([
      "now-high",
      "now-mid",
      "later-low",
      "later-high",
    ]);
    await size(page, "Add self-checkout").click();
    await expect(size(page, "Add self-checkout")).toHaveText("S");
  });

  test("the team sets its capacity; going over only warns and Done still works", async ({ page }) => {
    await seed(page, "/process/5", inSprint);
    await expect(capacity(page)).toHaveValue("8");
    await capacity(page).fill("2");
    await expect(page.getByText(OVER)).toHaveCount(0);
    await capacity(page).fill("");
    await capacity(page).pressSequentially("1");
    await expect(counter(page)).toHaveText(`Sprint Backlog: 2 of 1 effort points, ${OVER}`);
    await page.reload();
    await expect(capacity(page)).toHaveValue("1");
    await expect(page.getByText(OVER)).toBeVisible();
    await expect(done(page)).toBeEnabled();
    await done(page).click();
    await expect(page).toHaveURL(/\/process\/6$/);
  });

  test("an idea edited or removed earlier follows on step 5", async ({ page }) => {
    await seed(page, "/process/5", { [IDEAS_KEY]: IDEAS });
    await page.evaluate(
      ([key, notes]) => localStorage.setItem(key, JSON.stringify(notes)),
      [IDEAS_KEY, [idea("a", "Self-checkout kiosk")]] as const,
    );
    await page.reload();
    await expect(page.getByText("Self-checkout kiosk")).toBeVisible();
    await expect(page.getByText("Barcode every book")).toHaveCount(0);
  });
});

test.describe("step 6: Owner Lanes", () => {
  const sorted = {
    [IDEAS_KEY]: IDEAS,
    "process:step-5:answer": [
      { id: "c", name: "Late fee emails", column: "now-low" },
      { id: "a", name: "Add self-checkout", column: "now-high" },
      { id: "b", name: "Barcode every book", column: "now-mid" },
      { id: "d", name: "Reading app", column: "later-high" },
    ],
  };

  test("only Sprint Backlog notes come in, High first; the rest are folded away", async ({ page }) => {
    await seed(page, "/process/6", sorted);
    await expect(page.locator("[data-slot=card] p")).toHaveText([
      "Add self-checkout",
      "Barcode every book",
      "Late fee emails",
    ]);
    await expect(page.getByText("Not this sprint (1)")).toBeVisible();
    await expect(page.getByText("Add a person to start.")).toBeVisible();
    await expect(done(page)).toBeDisabled();
  });

  test("shows step 2's Sprint Goal, read-only", async ({ page }) => {
    await seed(page, "/process/6", {
      ...sorted,
      "process-step-2:problem-statement": [{ action: "borrow a book", audience: "students", goal: "" }],
    });
    await expect(page.getByTestId("sprint-goal")).toContainText("By the end of this sprint, students can borrow a book.");
  });

  test("a level badge stays on one line, however narrow the lane", async ({ page }) => {
    await seed(page, "/process/6", sorted);
    const badges = ["High", "Mid", "Low"].map((level) => page.locator("[data-slot=card]").getByText(level, { exact: true }));
    for (const badge of badges) {
      // Squeeze the note far below any real lane, and let words break anywhere.
      await badge.evaluate((el) => Object.assign(el.parentElement!.style, { width: "30px", overflowWrap: "anywhere" }));
      const [height, lineHeight] = await badge.evaluate((el) => [el.getBoundingClientRect().height, parseFloat(getComputedStyle(el).lineHeight)]);
      expect(height).toBeLessThan(lineHeight * 1.5);
    }
  });

  test("owners and Feelings turn Done on; a worried note is listed to talk about", async ({
    page,
  }) => {
    await seed(page, "/process/6", sorted);
    for (const name of ["Ana", "Ben"]) {
      await page.getByPlaceholder("Add a person").fill(name);
      await page.getByPlaceholder("Add a person").press("Enter");
    }
    await dropInLane(page, "Add self-checkout", "Ana");
    await dropInLane(page, "Barcode every book", "Ben");
    await dropInLane(page, "Late fee emails", "Ana");
    await expect(page.getByText("3 notes still need a feeling.")).toBeVisible();

    await pickFeeling(page, "Add self-checkout", "Worried");
    await pickFeeling(page, "Barcode every book", "Fine");
    await pickFeeling(page, "Late fee emails", "Can't wait");
    await expect(page.getByText("Everyone has their work.")).toBeVisible();
    await expect(done(page)).toBeEnabled();
    await expect(page.getByRole("listitem").filter({ hasText: "Ana:" })).toContainText(
      "Add self-checkout",
    );

    await page.reload();
    await expect(done(page)).toBeEnabled();
  });

  test("moving a note to someone else clears its Feeling", async ({ page }) => {
    await seed(page, "/process/6", sorted);
    for (const name of ["Ana", "Ben"]) {
      await page.getByPlaceholder("Add a person").fill(name);
      await page.getByPlaceholder("Add a person").press("Enter");
    }
    for (const text of ["Add self-checkout", "Barcode every book", "Late fee emails"]) {
      await dropInLane(page, text, "Ana");
      await pickFeeling(page, text, "Fine");
    }
    await expect(done(page)).toBeEnabled();
    await dropInLane(page, "Barcode every book", "Ben");
    await expect(page.getByText("1 note still needs a feeling.")).toBeVisible();
    await expect(done(page)).toBeDisabled();
  });

  test("removing a person sends their notes back to the tray", async ({ page }) => {
    await seed(page, "/process/6", sorted);
    await page.getByPlaceholder("Add a person").fill("Ana");
    await page.getByPlaceholder("Add a person").press("Enter");
    await dropInLane(page, "Add self-checkout", "Ana");
    await page.getByRole("button", { name: "Remove Ana", exact: true }).click();
    await expect(page.getByText("Add a person to start.")).toBeVisible();
    expect(
      (await stored(page, "process:step-6:answer")).every((n: { column: string }) => n.column === "tray"),
    ).toBe(true);
  });

  test("an idea change reaches step 6 without touching step 5", async ({ page }) => {
    await seed(page, "/process/6", sorted);
    await page.evaluate(
      ([key, notes]) => localStorage.setItem(key, JSON.stringify(notes)),
      [IDEAS_KEY, [idea("a", "Self-checkout kiosk"), idea("c", "Late fee emails")]] as const,
    );
    await page.reload();
    await expect(page.locator("[data-slot=card] p")).toHaveText([
      "Self-checkout kiosk",
      "Late fee emails",
    ]);
  });
});

test("an idea written on step 3 goes through step 4 into step 5's tray", async ({ page }) => {
  // Tours marked seen: this test is about the data flowing through the steps.
  await seed(page, "/process/3", { "welcome-tour:step-3:seen": 1, "welcome-tour:step-4:seen": 1 });
  await page.getByRole("button", { name: "Add Sticky Note" }).click();
  await page.keyboard.type("Add self-checkout");
  await done(page).click();
  await expect(page).toHaveURL(/\/process\/4$/);
  await done(page).click();
  await expect(page).toHaveURL(/\/process\/5$/);
  await expect(card(page, "Add self-checkout")).toBeVisible();
  await expect(page.getByText("1 note still not sorted.")).toBeVisible();
});

test("the Summary lists every step's Answer and downloads it as a Markdown file", async ({ page }) => {
  await seed(page, "/process/summary", {
    "process-step-1:sticky-notes": [
      { ...idea("p1", "Queue at the desk"), text: "Queue at the desk" },
      { ...idea("p2", "Too many forms"), text: "Too many forms" },
    ],
    "process-step-1:chosen-problem": ["p2"],
    "process-step-2:problem-statement": [
      { action: "borrow in one minute", audience: "students", goal: "fines drop" },
    ],
    [IDEAS_KEY]: [idea("a", "Add self-checkout"), idea("b", "Reading app")],
    "process-step-4:answers": [
      { ideaId: "a", question: 2, text: "student" },
      { ideaId: "a", question: 0, text: "a scanner by the door" },
    ],
    "process:step-5:answer": [
      { id: "a", name: "Add self-checkout", column: "now-high", size: "L" },
      { id: "b", name: "Reading app", column: "later-low" },
    ],
    "process:step-5:capacity": [2],
    "process:step-6:people": [{ id: "p", name: "Ana" }],
    "process:step-6:answer": [
      { id: "a", name: "Add self-checkout", column: "p", level: "high", feeling: "this-is-fine", feltIn: "p" },
    ],
  });
  const summary = page.getByTestId("summary");
  await expect(summary.getByRole("listitem").filter({ hasText: "Too many forms (chosen)" })).toBeVisible();
  await expect(summary.getByText("By the end of this sprint, students can borrow in one minute so that fines drop.")).toBeVisible();
  await expect(summary.getByRole("heading", { name: "Talk about these" })).toBeVisible();
  await expect(summary.getByText("Ana: Add self-checkout (Worried)")).toBeVisible();

  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download Summary File" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^workshop-summary-\d{4}-\d{2}-\d{2}\.md$/);
  const text = await (await file.createReadStream()).toArray().then((c) => Buffer.concat(c).toString());

  expect(text).toContain("# Workshop summary");
  expect(text).toContain("## Step 1: Discover Problems\n\n- Queue at the desk\n- Too many forms **(chosen)**\n");
  expect(text).toContain("By the end of this sprint, **students** can **borrow in one minute** so that **fines drop**.");
  expect(text).toContain("### Add self-checkout\n\nAs a student, I want a scanner by the door.\n");
  expect(text).toContain("### Reading app\n\n_No story yet._\n");
  expect(text).toContain("Sprint Backlog: 3 of 2 effort points.");
  expect(text).toContain("### Sprint Backlog\n\n- **High value:** Add self-checkout (L)\n");
  expect(text).toContain("- **Low value:** Reading app (S)");
  expect(text).toContain("### Ana\n\n- Add self-checkout (High). Feeling: Worried");
  expect(text).toContain("### Talk about these\n\n- Ana: Add self-checkout (Worried)");
  expect(text).toContain("### Not this sprint\n\n- Reading app");
});

// What dnd-kit reads out to screen readers about a drag.
test.describe("drag announcements name the column", () => {
  const announced = (page: Page) => page.locator('[id^="DndLiveRegion"]');
  // dnd-kit goes by the dragged card's centre, so put that (not the pointer) on the target's.
  const onto = async (page: Page, text: string, target: Locator) => {
    const { x, y } = await middle(target);
    const held = (await card(page, text).boundingBox())!;
    await dragTo(page, card(page, text), x - held.width / 2 + 10, y - held.height / 2 + 5);
  };

  test("step 6: onto another note in a lane, and into an empty lane", async ({ page }) => {
    await seed(page, "/process/6", {
      [IDEAS_KEY]: IDEAS,
      "process:step-5:answer": [
        { id: "a", name: "Add self-checkout", column: "now-high" },
        { id: "b", name: "Barcode every book", column: "now-mid" },
        { id: "c", name: "Late fee emails", column: "now-low" },
        { id: "d", name: "Reading app", column: "now-low" },
      ],
      "process:step-6:people": [{ id: "p", name: "Ana" }, { id: "q", name: "Ben" }],
      "process:step-6:answer": ["a", "c", "d"].map((id) => ({ id, name: "", column: "p", level: "high" })),
    });
    await onto(page, "Barcode every book", card(page, "Reading app"));
    await expect(announced(page)).toHaveText('Dropped the card "Barcode every book" into the "Ana" column');

    const emptyLane = page.locator("div.rounded-2xl").filter({ hasText: /^Ben\s*0$/ });
    await onto(page, "Late fee emails", emptyLane);
    await expect(announced(page)).toHaveText('Dropped the card "Late fee emails" into the "Ben" column');
  });

  test("step 5: onto another note in a box", async ({ page }) => {
    await seed(page, "/process/5", {
      [IDEAS_KEY]: IDEAS,
      "process:step-5:answer": ["a", "c", "d"].map((id) => ({ id, name: "", column: "now-high" })),
    });
    await onto(page, "Barcode every book", card(page, "Reading app"));
    await expect(announced(page)).toHaveText(
      'Dropped the card "Barcode every book" into the "Sprint Backlog, High value" column',
    );
  });
});
