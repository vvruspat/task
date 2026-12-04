import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = join(root, "deploy/coolify-watch-paths.json");
const mode = process.argv[2];
if (mode !== "--write" && mode !== "--check") {
  throw new Error("Run node deploy/watch-paths.mjs --write or --check");
}

function watchPaths(service) {
  const dockerfile = `deploy/${service}.Dockerfile`;
  const recipe = readFileSync(join(root, dockerfile), "utf8");
  const filter = recipe.match(/^RUN npx turbo run build --filter=(@task\/[\w-]+\.\.\.)$/m)?.[1];
  if (!filter) throw new Error(`Missing production build filter in ${dockerfile}`);
  const result = execFileSync(
    join(root, "node_modules/.bin/turbo"),
    ["ls", `--filter=${filter}`, "--output=json"],
    { cwd: root, encoding: "utf8" },
  );
  const { items } = JSON.parse(result).packages;
  if (!items.some(({ name }) => `${name}...` === filter)) {
    throw new Error(`Turbo did not return the application for ${dockerfile}`);
  }

  const paths = new Set([
    dockerfile,
    "package.json",
    "package-lock.json",
    "npm-shrinkwrap.json",
    ".npmrc",
    "turbo.json",
  ]);
  for (const { path } of items) {
    paths.add(`${path}/**`);
    const configPath = join(root, path, "tsconfig.json");
    if (!existsSync(configPath)) continue;
    const config = ts.readJsonConfigFile(configPath, ts.sys.readFile);
    const parsed = ts.parseJsonSourceFileConfigFileContent(config, ts.sys, dirname(configPath));
    if (parsed.errors.length)
      throw new Error(ts.flattenDiagnosticMessageText(parsed.errors[0].messageText, "\n"));
    for (const file of config.extendedSourceFiles ?? []) {
      const local = relative(root, file);
      if (!local.startsWith("node_modules/")) paths.add(local);
    }
  }

  return [
    ...Array.from(paths).sort(),
    "!**/*.test.ts",
    "!**/*.test.tsx",
    "!**/*.spec.ts",
    "!**/*.spec.tsx",
    "!**/README.md",
    "!**/.env.example",
    ...(items.some(({ name }) => name === "@task/ui")
      ? [
          "!packages/ui/.storybook/**",
          "!packages/ui/tests/**",
          "!packages/ui/src/**/*.stories.*",
          "!packages/ui/playwright.config.ts",
          "!packages/ui/tsconfig.stories.json",
        ]
      : []),
  ];
}

const config = Object.fromEntries(
  ["api", "bot", "web"].map((service) => [service, watchPaths(service)]),
);
const json = `${JSON.stringify(config, null, 2)}\n`;
if (mode === "--write") writeFileSync(output, json);
else if (readFileSync(output, "utf8") !== json) {
  throw new Error(
    "Production dependency paths changed. Regenerate with --write and sync the changed Watch Paths in Coolify.",
  );
}
