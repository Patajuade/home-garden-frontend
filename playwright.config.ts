import { defineConfig, devices } from "@playwright/test";

// Not 3001, so the tests can run while "npm run dev" is open.
const url = "http://localhost:3002";

export default defineConfig({
  testDir: "e2e",
  // A forgotten "test.only" would skip the other tests, so the CI refuses it.
  forbidOnly: !!process.env.CI,
  use: { baseURL: url },
  projects: [{ name: "chromium", use: devices["Desktop Chrome"] }],
  webServer: {
    command: "npx next start --port 3002",
    url,
  },
});
