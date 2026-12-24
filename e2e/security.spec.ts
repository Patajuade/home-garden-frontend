import { expect, test } from "@playwright/test";
import { accountWithGarden, FAKE_API } from "./fake-api-client";
import { openGarden } from "./helpers";

test("every answer has the security headers", async ({ request }) => {
  for (const path of ["/login", "/api/gardens"]) {
    const answer = await request.get(path);

    expect(answer.headers(), path).toMatchObject({
      "content-security-policy": expect.stringContaining(
        "frame-ancestors 'none'",
      ),
      "strict-transport-security": expect.stringContaining("max-age=63072000"),
      "x-content-type-options": "nosniff",
    });
  }
});

test("a page can't call another site", async ({ page }) => {
  await page.goto("/login");

  const call = page.evaluate(async (otherSite) => {
    await fetch(otherSite, { mode: "no-cors" });
  }, `${FAKE_API}/ready`);

  await expect(call).rejects.toThrow();
});

test("the page never receives the token", async ({ page }) => {
  const withToken: string[] = [];
  await page.route("**", async (route) => {
    const answer = await route.fetch();
    if ((await answer.text()).includes("token of")) {
      withToken.push(answer.url());
    }
    await route.fulfill({ response: answer });
  });
  await openGarden(page, await accountWithGarden("Balcony"));
  await page.unrouteAll({ behavior: "wait" });

  expect(withToken).toEqual([]);
});
