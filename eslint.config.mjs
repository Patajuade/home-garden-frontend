import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const features = ["auth", "gardens", "plants"];

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      "import/no-restricted-paths": [
        "error",
        {
          zones: [
            ...features.map((feature) => ({
              target: `./src/features/${feature}`,
              from: "./src/features",
              except: [`./${feature}`],
              message: "A feature can't import another one.",
            })),
            {
              target: "./src/features",
              from: "./src/app",
              message: "A feature can't import a page.",
            },
            {
              target: ["./src/components", "./src/lib", "./src/types"],
              from: ["./src/features", "./src/app"],
              message: "Shared code can't import a feature or a page.",
            },
          ],
        },
      ],
    },
  },
  globalIgnores([".next/**", "next-env.d.ts", "coverage/**"]),
]);
