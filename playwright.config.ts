import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:3457";
export default defineConfig({
  testDir: "tests/e2e",
  use: { baseURL, channel: process.env.PW_CHANNEL || undefined },
  globalSetup: "./tests/e2e/server.ts",
  projects: [
    { name: "desktop" },
    { name: "mobile", use: { viewport: { width: 375, height: 812 } } },
  ],
});
