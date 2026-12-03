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
    const surface = await card.evaluate((element) => getComputedStyle(element).backgroundColor);
    await card.getByRole("button", { name: /change status/i }).click();
    await page.getByRole("button", { name: "In review", exact: true }).click();
    await expect(card.getByRole("button", { name: /change status.*in review/i })).toBeVisible();
    await card.getByRole("button", { name: /open.*compose/i }).focus();
    await page.keyboard.press("Enter");
    const drawer = page.getByRole("dialog");
    await expect(drawer).toHaveCSS("color-scheme", appearance);
    await expect(drawer).toHaveCSS("background-color", surface);
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await page.getByRole("button", { name: "Board", exact: true }).click();
    await expect(page.getByRole("button", { name: "Board", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await page.getByRole("button", { name: "Matrix", exact: true }).click();
    await expect(matrix).toBeVisible();
  });
}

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
