import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  fullyParallel: true,
  workers: 4,
  use: {
    baseURL: "http://127.0.0.1:6106",
    browserName: "chromium",
    channel: process.env["PLAYWRIGHT_CHANNEL"],
    trace: "retain-on-failure",
  },
  webServer: {
    command: "vite preview --outDir storybook-static --host 127.0.0.1 --port 6106 --strictPort",
    url: "http://127.0.0.1:6106/index.json",
    reuseExistingServer: !process.env["CI"],
  },
});
