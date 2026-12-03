import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import test from "node:test";

const src = new URL("../src/", import.meta.url);
const tiers = ["atoms", "molecules", "organisms", "templates", "pages"];

test("each public product component has a colocated Storybook entry at its Atomic Design level", () => {
  const barrel = readFileSync(new URL("index.ts", src), "utf8");
  for (const tier of tiers) {
    const directory = new URL(tier + "/", src);
    for (const name of readdirSync(directory)) {
      if (name === "radix") continue;
      const component = new URL(name + "/" + name + ".tsx", directory);
      assert.ok(existsSync(component), component.pathname);
      assert.ok(barrel.includes(`"./${tier}/${name}/${name}.js"`), name);
      const story = readFileSync(new URL(name + "/" + name + ".stories.tsx", directory), "utf8");
      assert.match(story, new RegExp(`title:\\s*"${tier}/${name}"`, "i"), name);
    }
  }
});
