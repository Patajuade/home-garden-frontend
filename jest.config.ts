import type { Config } from "jest";
import nextJest from "next/jest.js";

const config: Config = {
  testMatch: ["<rootDir>/src/**/*.test.ts"],
};

export default nextJest({ dir: "./" })(config);
