import assert from "node:assert/strict";
import test from "node:test";
import { buildSubtaskMatrix, moveMatrixGroup } from "@task/ui/view-models";
import { filterTaskHierarchy } from "./task-hierarchy.ts";

const hero = { id: "hero", title: "05. Hero", sourceSkillId: "song" };
const intro = { id: "intro", title: "Intro", sourceSkillId: "another-template" };
const manual = { id: "demo", title: "Demo", sourceSkillId: null };
const vocals = { id: "vocals", parentTaskId: hero.id, title: "Make Vocal", component: "Vocals" };
const backing = {
  ...vocals,
  id: "backing",
  title: "Record backing vocals",
  component: "  VOCALS ",
};
const lyrics = { id: "lyrics", title: "Make Lyrics", parentTaskId: hero.id };
const other = {
  ...vocals,
  id: "other",
  parentTaskId: intro.id,
  title: "  ＭＡＫＥ   vocal ",
  sourceSkillId: "other",
};

test("matches all direct children across template and manual roots by normalized title", () => {
  const nested = { ...vocals, id: "deep", parentTaskId: vocals.id, title: "Nested" };
  const repeated = { ...vocals, id: "repeat" };
  const matrix = buildSubtaskMatrix([manual, hero, intro, vocals, other, nested, repeated, lyrics]);
  assert.deepEqual(matrix.columns, [manual, hero, intro]);
  assert.deepEqual(
    matrix.groups.map((g) => ({ title: g.title, cells: g.rows[0]?.cells })),
    [
      { title: "Make Vocal", cells: [[], [vocals, repeated], [other]] },
      { title: "Make Lyrics", cells: [[], [lyrics], []] },
    ],
  );
});

test("groups every task sharing a component and distinguishes absent values from literal labels", () => {
  const literal = { ...lyrics, id: "literal", component: "No component" };
  const blank = { ...lyrics, id: "blank", component: "   " };
  const matrix = buildSubtaskMatrix([hero, intro, vocals, backing, other, lyrics, literal, blank], {
    matrixRowGrouping: "component",
  });
  assert.deepEqual(
    matrix.groups.map((g) => ({ title: g.title, cells: g.rows[0]?.cells })),
    [
      { title: "Vocals", cells: [[vocals, backing], [other]] },
      { title: "No component", cells: [[literal], []] },
      { title: null, cells: [[lyrics, blank], []] },
    ],
  );
});

test("a matching child retains its parent column under view filters", () => {
  const tasks = filterTaskHierarchy(
    [hero, intro, vocals, other, lyrics],
    (task) => task.id === vocals.id,
  );
  const matrix = buildSubtaskMatrix(tasks);
  assert.deepEqual(matrix.columns, [hero]);
  assert.deepEqual(matrix.groups[0]?.rows[0]?.cells, [[vocals]]);
});

test("groups components by label in saved stage order, retains unlabelled tasks last and deduplicates labels", () => {
  const mixing = {
    ...vocals,
    metadata: { labels: ["Mixing", " Recording ", "ｍｉｘｉｎｇ", "   ", false] },
  };
  const composing = { ...backing, metadata: { labels: ["Composing"] } };
  const tasks = [hero, intro, lyrics, mixing, other, composing];
  const order = { label: ["composing", "recording", "mixing"] };
  const matrix = buildSubtaskMatrix(tasks, {
    matrixRowGrouping: "component",
    matrixSubGrouping: "label",
    matrixGroupOrder: order,
  });
  assert.deepEqual(
    matrix.groups.map((group) => group.title),
    ["Vocals", null],
  );
  assert.deepEqual(
    matrix.groups[0]?.rows.map((row) => [row.title, row.cells]),
    [
      ["Composing", [[composing], []]],
      ["Recording", [[mixing], []]],
      ["Mixing", [[mixing], []]],
      [null, [[], [other]]],
    ],
  );
  assert.deepEqual(matrix.groups[1]?.rows[0]?.cells, [[lyrics], []]);
  const reversed = buildSubtaskMatrix(tasks, {
    matrixRowGrouping: "label",
    matrixSubGrouping: "component",
    matrixGroupOrder: order,
  });
  assert.deepEqual(
    reversed.groups.map((group) => group.title),
    ["Composing", "Recording", "Mixing", null],
  );
  assert.deepEqual(
    reversed.groups.at(-1)?.rows.map((row) => row.title),
    ["Vocals", null],
  );
  assert.deepEqual(
    moveMatrixGroup(matrix.choices.label, ["composing", "hidden", "recording", "mixing"], 1, -1),
    ["recording", "hidden", "composing", "mixing"],
  );
});
