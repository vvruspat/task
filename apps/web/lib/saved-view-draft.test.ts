import assert from "node:assert/strict";
import test from "node:test";
import {
  activeViewFilters,
  changeSavedViewLayout,
  changeViewGrouping,
  duplicateSavedViewDraft,
  type SavedViewDraft,
} from "./saved-view-draft.ts";

const draft: SavedViewDraft = {
  name: "Album matrix",
  description: null,
  projectId: null,
  visibility: "workspace",
  layout: "matrix",
  settings: {
    matrixGroupOrder: { label: ["composing", "mixing"] },
    grouping: "status",
    subGrouping: "none",
    ordering: "manual",
    orderDirection: "asc",
    showSubtasks: true,
    showEmptyGroups: false,
    displayProperties: ["status", "project"],
    filters: [
      { field: "template", operator: "is", value: "template-id" },
      { field: "status", operator: "is_not", value: "done" },
    ],
  },
};

test("changing to board defaults empty row grouping to parent task", () => {
  const board = changeSavedViewLayout(draft, "board");
  const list = changeSavedViewLayout(board, "list");
  const matrix = changeSavedViewLayout(list, "matrix");

  assert.equal(board.settings.subGrouping, "parent_task");
  assert.equal(matrix.layout, "matrix");
  assert.deepEqual(matrix.settings, { ...draft.settings, subGrouping: "parent_task" });
  assert.notEqual(matrix.settings.filters, draft.settings.filters);
});

test("reselecting board preserves an explicit empty row grouping", () => {
  const board = changeSavedViewLayout({ ...draft, layout: "board" }, "board");

  assert.equal(board.settings.subGrouping, "none");
});

test("duplicating a view preserves the current draft without sharing mutable settings", () => {
  const duplicate = duplicateSavedViewDraft(draft, "Album matrix copy", "private");

  assert.deepEqual(duplicate, {
    ...draft,
    name: "Album matrix copy",
    visibility: "private",
  });
  assert.notEqual(duplicate.settings, draft.settings);
  assert.notEqual(
    duplicate.settings.matrixGroupOrder?.label,
    draft.settings.matrixGroupOrder?.label,
  );
  assert.notEqual(duplicate.settings.displayProperties, draft.settings.displayProperties);
  assert.notEqual(duplicate.settings.filters, draft.settings.filters);
  assert.notEqual(duplicate.settings.filters[0], draft.settings.filters[0]);
});

test("Matrix ignores saved template filters while other layouts retain them", () => {
  assert.deepEqual(activeViewFilters(draft), [draft.settings.filters[1]]);
  assert.deepEqual(activeViewFilters(changeSavedViewLayout(draft, "list")), draft.settings.filters);
});

test("two shared dimensions follow a view across layouts, swap without duplicates, and keep an explicit empty level", () => {
  const component = changeViewGrouping(draft, 1, "component");
  const grouped = changeViewGrouping(component, 2, "label");
  const board = changeSavedViewLayout(grouped, "board");
  assert.deepEqual([board.settings.grouping, board.settings.subGrouping], ["component", "label"]);
  const swapped = changeViewGrouping(board, 1, "label");
  assert.deepEqual(
    [swapped.settings.matrixRowGrouping, swapped.settings.matrixSubGrouping],
    ["label", "component"],
  );
  const list = changeSavedViewLayout(swapped, "list");
  const single = changeViewGrouping(list, 2, "none");
  assert.equal(changeSavedViewLayout(single, "board").settings.subGrouping, "none");
  const status = changeViewGrouping(single, 1, "status");
  assert.equal(status.settings.grouping, "status");
  assert.equal(status.settings.matrixRowGrouping, "label");
});

test("an older customized Matrix opens in List or Board with its two configured dimensions", () => {
  const older: SavedViewDraft = {
    ...draft,
    settings: { ...draft.settings, matrixRowGrouping: "component", matrixSubGrouping: "label" },
  };
  for (const layout of ["list", "board"] as const) {
    const next = changeSavedViewLayout(older, layout);
    assert.deepEqual([next.settings.grouping, next.settings.subGrouping], ["component", "label"]);
  }
  const configured: SavedViewDraft = {
    ...older,
    settings: { ...older.settings, grouping: "project", subGrouping: "status" },
  };
  const board = changeSavedViewLayout(configured, "board");
  assert.deepEqual([board.settings.grouping, board.settings.subGrouping], ["project", "status"]);
});
