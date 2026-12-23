import { defineConfig, devices } from "@playwright/test";

const url = "http://localhost:3002";
const fakeApiUrl = "http://127.0.0.1:3003";

export default defineConfig({
  testDir: "e2e",
  forbidOnly: !!process.env.CI,
  use: { baseURL: url },
  projects: [{ name: "chromium", use: devices["Desktop Chrome"] }],
  webServer: [
    { command: "node e2e/fake-api.mts", url: `${fakeApiUrl}/ready` },
    {
      command: "npx next start --port 3002",
      url,
      env: { API_URL: fakeApiUrl },
    },
  ],
});
