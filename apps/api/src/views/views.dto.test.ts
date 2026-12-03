import assert from "node:assert/strict";
import test from "node:test";
import { BadRequestException } from "@nestjs/common";
import { ParseCreateSavedViewBodyPipe, ParseUpdateSavedViewBodyPipe } from "./views.dto.js";

const projectId = "33333333-3333-4333-8333-333333333333";
const settings = {
  grouping: "status",
  subGrouping: "none",
  ordering: "title",
  orderDirection: "asc",
  showSubtasks: true,
  showEmptyGroups: false,
  displayProperties: ["status", "project", "status"],
  filters: [
    {
      field: "status",
      operator: "is",
      value: "44444444-4444-4444-8444-444444444444",
    },
    { field: "content", operator: "contains", value: "  release  " },
  ],
};

test("saved view create payload is normalized and de-duplicates display fields", () => {
  const result = new ParseCreateSavedViewBodyPipe().transform({
    name: "  Release board ",
    description: "",
    projectId,
    visibility: "workspace",
    layout: "board",
    settings,
  });
  assert.deepEqual(result, {
    name: "Release board",
    description: null,
    projectId,
    visibility: "workspace",
    layout: "board",
    settings: {
      ...settings,
      displayProperties: ["status", "project"],
      filters: [settings.filters[0], { field: "content", operator: "contains", value: "release" }],
    },
  });
});

test("saved view create payload accepts a template matrix", () => {
  const templateId = "55555555-5555-4555-8555-555555555555";
  const result = new ParseCreateSavedViewBodyPipe().transform({
    name: "  Songs matrix ",
    visibility: "private",
    layout: "matrix",
    settings: {
      ...settings,
      filters: [{ field: "template", operator: "is", value: templateId }],
    },
  });

  assert.equal(result.layout, "matrix");
  assert.equal(result.visibility, "private");
  assert.deepEqual(result.settings.filters, [
    { field: "template", operator: "is", value: templateId },
  ]);
});

test("saved view settings accept ordering by parent task title", () => {
  const result = new ParseCreateSavedViewBodyPipe().transform({
    name: "Parent task order",
    visibility: "private",
    layout: "list",
    settings: { ...settings, ordering: "parent_task_title" },
  });

  assert.equal(result.settings.ordering, "parent_task_title");
});

test("saved view pipes reject malformed settings and empty updates", () => {
  const createPipe = new ParseCreateSavedViewBodyPipe();
  const updatePipe = new ParseUpdateSavedViewBodyPipe();
  assert.throws(
    () =>
      createPipe.transform({
        name: "Board",
        visibility: "private",
        layout: "calendar",
        settings,
      }),
    BadRequestException,
  );
  assert.throws(
    () =>
      createPipe.transform({
        name: "Board",
        visibility: "private",
        layout: "board",
        settings: {
          ...settings,
          filters: [{ field: "status", operator: "contains", value: projectId }],
        },
      }),
    BadRequestException,
  );
  assert.throws(
    () =>
      createPipe.transform({
        name: "Board",
        visibility: "private",
        layout: "board",
        settings: { ...settings, grouping: "owner" },
      }),
    BadRequestException,
  );
  assert.throws(() => updatePipe.transform({}), BadRequestException);
  assert.deepEqual(updatePipe.transform({ projectId: null }), {
    projectId: null,
  });
  assert.deepEqual(updatePipe.transform({ visibility: "workspace" }), {
    visibility: "workspace",
  });
  assert.throws(() => updatePipe.transform({ visibility: "organization" }), BadRequestException);
});

test("Matrix row grouping survives save and accepts existing views without a setting", () => {
  const pipe = new ParseUpdateSavedViewBodyPipe();
  assert.equal(
    pipe.transform({ settings: { ...settings, matrixRowGrouping: "component" } }).settings
      ?.matrixRowGrouping,
    "component",
  );
  assert.doesNotThrow(() => pipe.transform({ settings }));
  assert.throws(
    () => pipe.transform({ settings: { ...settings, matrixRowGrouping: "template" } }),
    BadRequestException,
  );
});

test("two distinct matrix dimensions and their manual orders are validated on save", () => {
  const pipe = new ParseUpdateSavedViewBodyPipe();
  const matrixSettings = {
    ...settings,
    matrixRowGrouping: "component",
    matrixSubGrouping: "label",
    matrixGroupOrder: { label: ["  Composing ", "composing", "Mixing"] },
  };
  assert.deepEqual(pipe.transform({ settings: matrixSettings }).settings?.matrixGroupOrder, {
    label: ["composing", "mixing"],
  });
  for (const invalid of [
    { matrixSubGrouping: "component" },
    { matrixSubGrouping: "status" },
    { matrixGroupOrder: { bad: [] } },
    { matrixGroupOrder: { label: "mixing" } },
    { matrixGroupOrder: { label: [""] } },
  ]) {
    assert.throws(
      () => pipe.transform({ settings: { ...matrixSettings, ...invalid } }),
      BadRequestException,
    );
  }
});

test("list and board accept and preserve task fields on either grouping level", () => {
  for (const layout of ["list", "board"]) {
    for (const [grouping, subGrouping] of [
      ["component", "label"],
      ["label", "title"],
      ["title", "project"],
    ]) {
      const result = new ParseUpdateSavedViewBodyPipe().transform({
        layout,
        settings: { ...settings, grouping, subGrouping },
      });
      assert.equal(result.settings?.grouping, grouping);
      assert.equal(result.settings?.subGrouping, subGrouping);
    }
  }
});
