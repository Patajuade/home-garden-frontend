import { expect, test } from "@playwright/test";

test("the home page shows my gardens", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("My gardens - Home Garden");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "My gardens",
  );
});
