import type { Config } from "jest";
import nextJest from "next/jest.js";

const config: Config = {
  // The tests in e2e/ are for Playwright.
  testMatch: ["<rootDir>/src/**/*.test.ts"],
};

export default nextJest({ dir: "./" })(config);
