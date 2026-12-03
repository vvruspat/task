import assert from "node:assert/strict";
import test from "node:test";
import { groupTasksByValue } from "./task-value-groups.ts";

test("group tasks at both levels by every distinct label and order missing values last", () => {
  const bare = { title: "Bare" };
  const recording = {
    title: "Take",
    component: "Vocal",
    metadata: { labels: ["Recording", " MIXING ", "Ｍｉｘｉｎｇ"] },
  };
  const composing = { title: "Song", component: " vocal ", metadata: { labels: ["Composing"] } };
  const unlabelled = { title: "Later", component: "Vocal" };
  const groups = groupTasksByValue([bare, recording, unlabelled, composing], "component");
  assert.deepEqual(
    groups.map((group) => group.title),
    ["Vocal", null],
  );
  const vocals = groups[0];
  assert.ok(vocals);
  const rows = groupTasksByValue(vocals.tasks, "label", ["composing", "recording", "mixing"]);
  assert.deepEqual(
    rows.map((row) => [row.key, row.tasks.map((task) => task.title)]),
    [
      ["composing", ["Song"]],
      ["recording", ["Take"]],
      ["mixing", ["Take"]],
      ["", ["Later"]],
    ],
  );
});
