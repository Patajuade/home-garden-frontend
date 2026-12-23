import { defineConfig } from "orval";

export default defineConfig({
  api: {
    input: "http://127.0.0.1:3000/openapi.json",
    output: {
      schemas: { path: "src/types/api.ts", mode: "single" },
      override: { header: false, enumGenerationType: "union" },
    },
    hooks: { afterAllFilesWrite: "prettier --write" },
  },
});
