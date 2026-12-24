import { readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";

const index: unknown = JSON.parse(
  readFileSync(new URL("../storybook-static/index.json", import.meta.url), "utf8"),
);
if (
  typeof index !== "object" ||
  index === null ||
  !("entries" in index) ||
  typeof index.entries !== "object" ||
  index.entries === null
)
  throw new Error("Build Storybook before running browser tests.");
const entries: unknown[] = Object.values(index.entries);
const ids = entries.flatMap((entry) =>
  typeof entry === "object" &&
  entry !== null &&
  "type" in entry &&
  entry.type === "story" &&
  "id" in entry &&
  typeof entry.id === "string"
    ? [entry.id]
    : [],
);
if (ids.length === 0) throw new Error("The catalog contains no stories.");

async function openStory(page: Page, id: string): Promise<void> {
  await page.goto("/iframe.html?id=" + encodeURIComponent(id) + "&viewMode=story");
  await expect(page.locator("#storybook-root")).toHaveAttribute("data-story-ready", id);
}

for (const id of ids) {
  test("renders " + id, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await openStory(page, id);
    await expect(page.locator("body")).not.toHaveClass(/sb-show-(errordisplay|nopreview)/);
    expect(errors).toEqual([]);
  });
}

test("cancel clears the deletion confirmation and its exact name is required", async ({ page }) => {
  await openStory(page, "organisms-deletionpanel--default");
  const trigger = page.getByRole("button", { name: "Delete project" });
  await trigger.click();
  const dialog = page.getByRole("alertdialog");
  const submit = dialog.getByRole("button", { name: "Delete forever" });
  const input = dialog.getByRole("textbox", { name: "Project name" });
  await input.fill("Stud");
  await expect(submit).toBeDisabled();
  await input.fill("Studio");
  await expect(submit).toBeEnabled();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await trigger.click();
  await expect(input).toHaveValue("");
  await expect(submit).toBeDisabled();
});

test("status search clears after selection and marks the new choice", async ({ page }) => {
  await openStory(page, "molecules-searchpicker--default");
  const trigger = page.getByRole("button", { name: "Change status" });
  await trigger.click();
  const search = page.getByRole("textbox", { name: "Search statuses" });
  await search.fill("don");
  await expect(page.getByRole("button", { name: "To do" })).toHaveCount(0);
  await page.getByRole("button", { name: "Done", exact: true }).click();
  await trigger.click();
  await expect(search).toHaveValue("");
  await expect(page.getByRole("button", { name: "Done", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("a new label can be created with Enter and removed from the selection", async ({ page }) => {
  await openStory(page, "molecules-labelpicker--default");
  await page.getByRole("button", { name: "design", exact: true }).click();
  const input = page.getByRole("textbox");
  await input.fill("mobile");
  await input.press("Enter");
  const chip = page.getByRole("button", { name: /remove.*mobile/i });
  await expect(chip).toBeVisible();
  await chip.click();
  await expect(chip).toHaveCount(0);
});

test("grouped board moves a card to its target column and collapses the row from the keyboard", async ({
  page,
}) => {
  await openStory(page, "templates-taskboard--grouped");
  const source = page.getByRole("region", { name: "Design, In progress" });
  const target = page.getByRole("region", { name: "Design, Done" });
  await source.locator("[draggable=true]").dragTo(target);
  await expect(target.getByText("Review navigation")).toBeVisible();
  await expect(source.getByText("Review navigation")).toHaveCount(0);
  const row = page.getByRole("button", { name: /Design/ });
  await row.focus();
  await page.keyboard.press("Enter");
  await expect(row).toHaveAttribute("aria-expanded", "false");
  await expect(target).toHaveCount(0);
});

test("Russian toolbar labels follow the active locale", async ({ page }) => {
  const id = "organisms-markdowneditor--default";
  await page.goto("/iframe.html?id=" + id + "&viewMode=story&globals=locale:ru");
  await expect(page.getByRole("toolbar", { name: "Форматирование Markdown" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Жирный" })).toBeVisible();
});

test("creating a view offers a layout and blocks an empty name", async ({ page }) => {
  await openStory(page, "pages-savedviewsscreen--empty");
  await page.getByRole("button", { name: "Create view" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("combobox", { name: "Display type" })).toBeVisible();
  const name = dialog.getByRole("textbox", { name: "View name" });
  await name.fill(" ");
  await expect(dialog.getByRole("button", { name: "Create", exact: true })).toBeDisabled();
  await name.fill("Triage");
  await dialog.getByRole("button", { name: "Create", exact: true }).click();
  await expect(dialog).toBeHidden();
});

test("a shared view can be selected as the default from its menu", async ({ page }) => {
  await openStory(page, "pages-savedviewsscreen--read-only");
  const actions = page.getByRole("button", { name: "View actions" });
  await actions.click();
  await page.getByRole("menuitem", { name: "Set as default" }).click();
  await actions.click();
  await expect(page.getByRole("menuitem", { name: "Default view", exact: true })).toBeDisabled();
});

test("saving a copy keeps the source layout and suggests an independent name", async ({ page }) => {
  await openStory(page, "pages-savedviewsscreen--default");
  await page.getByRole("button", { name: "View actions" }).click();
  await page.getByRole("menuitem", { name: /Save as/ }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("textbox", { name: "View name" })).toHaveValue("Review queue copy");
  await expect(dialog.getByRole("combobox", { name: "Display type" })).toHaveCount(0);
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toBeHidden();
});

for (const appearance of ["light", "dark"]) {
  test("album matrix and task drawer share the " + appearance + " theme", async ({ page }) => {
    const id = "pages-savedviewsscreen--album-production";
    await page.goto("/iframe.html?id=" + id + "&viewMode=story&globals=appearance:" + appearance);
    await expect(page.locator("#storybook-root")).toHaveAttribute("data-story-ready", id);
    const matrix = page.getByRole("table");
    await expect(matrix.getByRole("columnheader")).toHaveCount(11);
    const card = matrix.locator(".template-matrix-cell:has(.template-matrix-preview)").first();
    const theme = await card.evaluate((element) => {
      const sample = document.createElement("span");
      element.append(sample);
      function resolve(value: string): string {
        sample.style.backgroundColor = value;
        return getComputedStyle(sample).backgroundColor;
      }
      const colors = {
        matrix: resolve("color-mix(in srgb, var(--kit-accent) 12%, transparent)"),
        done: resolve("color-mix(in srgb, #45b86d 16%, light-dark(white, #181a1d))"),
        doneHover: resolve("color-mix(in srgb, #45b86d 22%, light-dark(white, #181a1d))"),
        review: resolve("color-mix(in srgb, #a168e3 16%, light-dark(white, #181a1d))"),
        line: resolve("var(--kit-line)"),
        focus: resolve("var(--kit-focus)"),
        empty: resolve("var(--kit-heading-surface)"),
        surface: resolve("var(--kit-surface)"),
      };
      sample.remove();
      return colors;
    });
    await expect(page.getByRole("button", { name: "Matrix", exact: true })).toHaveCSS(
      "background-color",
      theme.matrix,
    );
    await expect(card).toHaveCSS("background-color", theme.done);
    await expect(card).toHaveCSS("box-shadow", "none");
    await expect(card).toHaveCSS("outline-style", "none");
    await expect(card.locator(".task-comment-count")).toHaveCount(0);
    const discussed = matrix.locator(".template-matrix-cell").filter({ hasText: "DES-22" });
    await expect(discussed.locator(".task-comment-count")).toHaveText("1");
    await expect(matrix.locator(".task-comment-count")).toHaveCount(1);
    const emptyCell = matrix.locator(".template-matrix-cell.missing").first();
    await expect(emptyCell).toHaveCSS("background-color", theme.empty);
    await expect(emptyCell).toHaveCSS("box-shadow", `${theme.line} 0px 0px 0px 1px inset`);
    await card.hover();
    await expect(card).toHaveCSS("outline-style", "none");
    await expect(card).toHaveCSS("box-shadow", "none");
    await expect(card).toHaveCSS("background-color", theme.doneHover);
    await card.getByRole("button", { name: /change status/i }).click();
    await page.getByRole("button", { name: "In review", exact: true }).click();
    await expect(card.getByRole("button", { name: /change status.*in review/i })).toBeVisible();
    await matrix.getByRole("columnheader").first().hover();
    await expect(card).toHaveCSS("box-shadow", "none");
    await expect(card).toHaveCSS("background-color", theme.review);
    await card.getByRole("button", { name: /open.*compose/i }).focus();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");
    await expect(card).toHaveCSS("outline-color", theme.focus);
    await expect(card).toHaveCSS("outline-style", "solid");
    await expect(card).toHaveCSS("outline-width", "2px");
    await page.keyboard.press("Enter");
    const drawer = page.getByRole("dialog");
    await expect(drawer).toHaveCSS("color-scheme", appearance);
    await expect(drawer).toHaveCSS("background-color", theme.surface);
    const selectedCard = page.locator(
      '.template-matrix-cell:has(.template-matrix-preview[aria-expanded="true"])',
    );
    await expect(selectedCard).toContainText("DES-10");
    await expect(selectedCard).toHaveCSS("outline-style", "solid");
    await expect(selectedCard).toHaveCSS("outline-color", theme.focus);
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expect(selectedCard).toHaveCount(0);
    await page.getByRole("button", { name: "Board", exact: true }).click();
    await expect(page.getByRole("button", { name: "Board", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await page.getByRole("button", { name: "Matrix", exact: true }).click();
    await expect(matrix).toBeVisible();
  });
}

test("matrix status and assignee circles stay aligned and equal when the assignee changes", async ({
  page,
}) => {
  await openStory(page, "pages-savedviewsscreen--album-production");
  const card = page.locator(".template-matrix-cell:has(.template-matrix-preview)").first();
  const assignee = card.getByRole("button", { name: /change assignee/i });
  const controls = card.locator(".task-card-status-trigger, .task-card-assignee-trigger");
  async function measureCircles(): Promise<Pick<DOMRect, "left" | "top" | "width" | "height">[]> {
    return controls.evaluateAll((buttons) =>
      buttons.flatMap((button) =>
        [button, ...button.children].map((element) => {
          const { left, top, width, height } = element.getBoundingClientRect();
          return { left, top, width, height };
        }),
      ),
    );
  }
  const assigned = await measureCircles();
  expect(assigned).toHaveLength(4);
  const [statusButton, , assigneeButton] = assigned;
  if (!statusButton || !assigneeButton) throw new Error("Missing matrix card controls");
  expect(assigneeButton.top - (statusButton.top + statusButton.height)).toBe(4);
  for (const circle of assigned) {
    expect(circle).toMatchObject({ width: 16, height: 16 });
    expect(circle.left).toBe(statusButton.left);
  }
  await assignee.click();
  await page.getByRole("button", { name: "Unassigned", exact: true }).click();
  await expect(assignee).toHaveAttribute("title", "Unassigned");
  expect(await measureCircles()).toEqual(assigned);
});

test("on narrow screens the matrix scrolls horizontally within the workspace", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openStory(page, "pages-savedviewsscreen--album-production");
  const matrix = page.locator(".template-matrix-scroll");
  expect(
    await matrix.evaluate((element) => {
      element.scrollLeft = 240;
      return element.scrollLeft;
    }),
  ).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

for (const width of [1024, 390]) {
  test(
    "scrolled matrix controls stay behind sticky headings at width " + width,
    async ({ page }) => {
      await page.setViewportSize({ width, height: 540 });
      await openStory(page, "pages-savedviewsscreen--album-production");
      const matrix = page.locator(".template-matrix-scroll");
      const hits = await matrix.evaluate((scroller, width) => {
        const rowSelector = width > 800 ? ".matrix-secondary-heading" : ".matrix-primary-heading";
        const rowHeader = scroller.querySelector("tbody " + rowSelector);
        const columnHeader = scroller
          .querySelector("thead .template-matrix-column-title")
          ?.closest("th");
        const status = scroller.querySelector(".task-card-status-trigger");
        const assignee = scroller.querySelector(".task-card-assignee-trigger");
        if (!rowHeader || !columnHeader || !status || !assignee)
          throw new Error("Missing album matrix headings or controls");
        function center(element: Element): { x: number; y: number } {
          const rect = element.getBoundingClientRect();
          return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
        }
        function headerOver(element: Element): Element | null {
          const { x, y } = center(element);
          return document.elementFromPoint(x, y)?.closest("th") ?? null;
        }
        scroller.scrollLeft = center(status).x - center(rowHeader).x;
        const rowCoversStatus = headerOver(status) === rowHeader;
        const rowCoversAssignee = headerOver(assignee) === rowHeader;
        scroller.scrollLeft = 0;
        scroller.scrollTop = center(status).y - center(columnHeader).y;
        const secondaryHeading = scroller.querySelector("thead .matrix-secondary-heading");
        if (!secondaryHeading) throw new Error("Missing component heading");
        const componentHeadingStaysAtTop =
          Math.abs(
            secondaryHeading.getBoundingClientRect().top - columnHeader.getBoundingClientRect().top,
          ) < 1;
        return {
          rowCoversStatus,
          rowCoversAssignee,
          columnCoversStatus: headerOver(status) === columnHeader,
          componentHeadingStaysAtTop,
        };
      }, width);
      expect(hits).toEqual({
        rowCoversStatus: true,
        rowCoversAssignee: true,
        columnCoversStatus: true,
        componentHeadingStaysAtTop: true,
      });
    },
  );
}

test("a long matrix title is available on hover and keyboard focus without resizing its cell", async ({
  page,
}) => {
  await openStory(page, "pages-savedviewsscreen--album-production");
  const card = page.locator(".template-matrix-cell").first();
  const preview = card.getByRole("button", { name: /^Open task / });
  const height = await card.evaluate((element) => element.clientHeight);
  await preview.click();
  const drawer = page.getByRole("dialog");
  await drawer.getByRole("button", { name: "Compose", exact: true }).click();
  const input = drawer.getByRole("heading", { level: 1 }).getByRole("textbox");
  const title = "Compose the extended instrumental arrangement " + "interlude".repeat(12);
  await input.fill(title);
  await input.press("Enter");
  await expect(drawer.getByRole("button", { name: title, exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(preview).toHaveAccessibleName("Open task " + title);
  await expect(card).not.toContainText(title);
  expect(await card.evaluate((element) => element.clientHeight)).toBe(height);
  await preview.hover();
  const tooltip = page.getByRole("tooltip");
  await expect(tooltip).toHaveText(title);
  await page.mouse.move(10, 10, { steps: 12 });
  await expect(tooltip).toBeHidden();
  await card.getByRole("button", { name: /change status/i }).focus();
  await page.keyboard.press("Shift+Tab");
  await expect(preview).toBeFocused();
  await expect(tooltip).toHaveText(title);
  await page.keyboard.press("Escape");
  await expect(tooltip).toBeHidden();
});

for (const surface of ["drawer", "page"] as const) {
  test(
    "task properties keep a common row height while editing in the " + surface,
    async ({ page }) => {
      if (surface === "drawer") {
        await page.setViewportSize({ width: 390, height: 844 });
        await openStory(page, "pages-savedviewsscreen--album-production");
        await page.getByRole("button", { name: "Open task Compose", exact: true }).first().click();
      } else {
        await openStory(page, "pages-taskdetailsscreen--default");
      }
      const panel = page.locator(".issue-properties");
      const rows = panel.locator(".issue-property");
      async function positions(): Promise<number[]> {
        return rows.evaluateAll((items) => {
          const top = items[0]?.getBoundingClientRect().top ?? 0;
          return items.map((row) => row.getBoundingClientRect().top - top);
        });
      }
      const initial = await positions();
      const heights = await rows.evaluateAll((items) =>
        items.map((row) => row.getBoundingClientRect().height),
      );
      expect(new Set(heights).size).toBe(1);
      expect(new Set(initial.slice(1).map((top, i) => top - (initial[i] ?? 0))).size).toBe(1);
      const date = rows.filter({ hasText: "Due date" });
      await date.getByRole("button").click();
      await expect(date.locator('input[type="date"]')).toBeFocused();
      expect(await positions()).toEqual(initial);
      await date.locator("input").press("Enter");
      const labels = rows.filter({ hasText: "Labels" });
      await labels.getByRole("button").click();
      const search = page.getByPlaceholder("Find or create a label…");
      await expect(search).toBeVisible();
      if (surface === "drawer") {
        for (const value of ["A very long production team label", "Another lengthy album label"]) {
          await search.fill(value);
          await search.press("Enter");
          await expect(page.getByRole("button", { name: "Remove label " + value })).toBeVisible();
        }
      }
      await search.press("Escape");
      await expect(search).toBeHidden();
      expect(await positions()).toEqual(initial);
    },
  );
}

test("a component can be found, replaced, created and cleared in the task drawer", async ({
  page,
}) => {
  await openStory(page, "pages-savedviewsscreen--album-production");
  const task = page.getByRole("table").getByRole("cell").filter({ hasText: "DES-10" });
  await task.getByRole("button", { name: "Open task Compose" }).click();
  const panel = page.locator(".issue-properties");
  const row = panel.locator(".issue-property").filter({ hasText: "Component" });
  await row.getByRole("button", { name: "Song", exact: true }).click();
  const search = page.getByRole("textbox", { name: "Find or create a component…" });
  await search.fill("vOc");
  await page.getByRole("button", { name: "Vocal", exact: true }).click();
  await expect(page.getByRole("button", { name: "Remove component Vocal" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Remove component Song" })).toHaveCount(0);
  await search.fill("  Arrangement  ");
  await search.press("Enter");
  await expect(page.getByRole("button", { name: "Remove component Arrangement" })).toBeVisible();
  await search.press("Escape");
  await expect(row.getByRole("button", { name: "Arrangement" })).toBeVisible();
  await expect(panel.getByRole("button", { name: "Make", exact: true })).toBeVisible();
  await expect(search).toBeHidden();
  await page.getByRole("button", { name: "Close task", exact: true }).click();
  await expect(task.locator("..").getByRole("rowheader", { name: "Arrangement" })).toBeVisible();
  await task.getByRole("button", { name: "Open task Compose" }).click();
  await row.getByRole("button", { name: "Arrangement" }).click();
  await page.getByRole("button", { name: "Remove component Arrangement" }).click();
  await search.press("Escape");
  await expect(row.getByRole("button", { name: "Add component" })).toBeVisible();
});

for (const form of ["createitemform", "subtaskform"]) {
  test("component selection in " + form + " keeps the form open", async ({ page }) => {
    await openStory(page, "organisms-" + form + "--default");
    await page
      .getByRole("button", { name: form === "createitemform" ? "Component" : "Web", exact: true })
      .click();
    const search = page.getByRole("textbox", { name: "Find or create a component…" });
    await search.fill("audio");
    await search.press("Enter");
    await search.press("Escape");
    await expect(search).toBeHidden();
    await expect(page.getByRole("button", { name: "Audio", exact: true })).toBeVisible();
  });
}

test("Hermes monitor selection follows chat history consent", async ({ page }) => {
  await openStory(page, "pages-chatsettings--default");
  const north = page.getByRole("checkbox", { name: "North" });
  const beacon = page.getByRole("checkbox", { name: "Beacon" });
  await expect(north).toBeChecked();
  await beacon.press("Space");
  await expect(beacon).toBeChecked();
  await expect(north).toBeChecked();
  await page.getByRole("button", { name: "Delete chat rules and clear queue" }).click();
  await expect(north).not.toBeChecked();
  await expect(beacon).not.toBeChecked();
  await north.click();
  const history = page.getByRole("switch");
  await history.click();
  await expect(north).toHaveCount(0);
  await history.click();
  await expect(north).not.toBeChecked();
  await openStory(page, "pages-chatsettings--not-configured");
  await expect(beacon).toBeDisabled();
});
