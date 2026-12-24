import { expect, type Page, test } from "@playwright/test";
import {
  accountWithGarden,
  existingAccount,
  failNext,
} from "./fake-api-client";
import {
  button,
  dialog,
  expireSession,
  field,
  hold,
  logIn,
  message,
  openGarden,
  title,
} from "./helpers";

const garden = (page: Page, name: string) =>
  page.getByRole("listitem").filter({ hasText: name });

const timeOutOnce = (page: Page) =>
  page.route("/api/gardens", (route) => route.fulfill({ status: 504 }), {
    times: 1,
  });

async function openForm(page: Page) {
  const list = page.getByRole("listitem").first();
  await expect(list.or(page.getByText("No gardens yet."))).toBeVisible();
  await button(page, "Add a garden").click();
  await expect(dialog(page)).toHaveAccessibleName("Add a garden");
}

async function fillIn(page: Page, name: string) {
  await field(page, "Name").fill(name);
  await field(page, "Total area (m²)").fill("2,5");
}

test.describe("the list of gardens", () => {
  test("says when there are no gardens", async ({ page }) => {
    await logIn(page, await existingAccount());

    await expect(page.getByText("No gardens yet.")).toBeVisible();
  });

  test("is empty when the API answers null", async ({ page }) => {
    await page.route("/api/gardens", (route) => route.fulfill({ json: null }));
    await logIn(page, await existingAccount());

    await expect(page.getByText("No gardens yet.")).toBeVisible();
  });

  test("still shows when the API fails once", async ({ page }) => {
    const account = await accountWithGarden("Balcony");
    await failNext("GET /gardens", account);
    await logIn(page, account);

    await expect(page.getByRole("status")).toHaveText("Loading your gardens…");
    await expect(garden(page, "Balcony")).toContainText("40 m²");
  });

  test("can be loaded again after several failures", async ({ page }) => {
    const account = await accountWithGarden("Balcony");
    for (let i = 0; i < 4; i++) await failNext("GET /gardens", account);
    await logIn(page, account);

    await expect(message(page, "We couldn't load your gardens.")).toBeVisible({
      timeout: 15_000,
    });
    await button(page, "Try again").click();
    await expect(garden(page, "Balcony")).toBeVisible();
  });

  test("stops after one try when the API takes too long", async ({ page }) => {
    await timeOutOnce(page);
    await logIn(page, await accountWithGarden("Balcony"));

    await expect(message(page, "We couldn't load your gardens.")).toBeVisible();
    await button(page, "Try again").click();
    await expect(garden(page, "Balcony")).toBeVisible();
  });

  test("shows at once when people come back", async ({ page }) => {
    await logIn(page, await accountWithGarden("Balcony"));
    await page.getByRole("link", { name: "Balcony" }).click();
    await expect(page).toHaveTitle("Balcony - Home Garden");

    await hold(page, "/api/gardens");
    const refresh = page.waitForRequest("/api/gardens");
    await page.getByRole("link", { name: "Back to my gardens" }).click();
    await expect(garden(page, "Balcony")).toBeVisible();
    await refresh;
  });

  test("says when it may be out of date", async ({ page }) => {
    await openGarden(page, await accountWithGarden("Balcony"));
    await page.waitForLoadState("networkidle");
    await timeOutOnce(page);
    await page.getByRole("link", { name: "Back to my gardens" }).click();

    const warning = message(page, "What you see may be out of date.");
    await expect(warning).toBeVisible();
    await expect(garden(page, "Balcony")).toBeVisible();
    await button(page, "Try again").click();
    await expect(warning).toBeHidden();
    await expect(garden(page, "Balcony")).toBeVisible();
  });

  test("leads to the login page when the session ends", async ({
    page,
    context,
  }) => {
    await logIn(page, await accountWithGarden("Balcony"));
    await expect(garden(page, "Balcony")).toBeVisible();
    await expireSession(context);
    await page.reload();

    await expect(page).toHaveTitle("Log in - Home Garden");
    expect(await context.cookies()).toEqual([]);
  });
});

test.describe("adding a garden", () => {
  test("shows the new garden in the list", async ({ page }) => {
    await logIn(page, await accountWithGarden("Balcony"));
    await openForm(page);
    await fillIn(page, "Grandma's plot");
    await field(page, "Description").fill("Next to the station");
    await field(page, "Latitude").fill("51.4779");
    await field(page, "Longitude").fill("-0.0015");
    await button(page, "Save").click();

    await expect(page).toHaveTitle("Grandma's plot - Home Garden");
    await expect(title(page)).toHaveText("Grandma's plot");
    await page.getByRole("link", { name: "Back to my gardens" }).click();
    await expect(page.getByRole("listitem")).toHaveCount(2);
    await expect(dialog(page)).toHaveCount(0);
    const added = garden(page, "Grandma's plot");
    await expect(added).toContainText("Next to the station");
    await expect(added).toContainText("51.4779, -0.0015");
    await expect(added).toContainText("2.5 m²");
  });

  test("explains each mistake before it sends anything", async ({ page }) => {
    await logIn(page, await existingAccount());
    await openForm(page);
    await field(page, "Latitude").fill("51.4779");
    await button(page, "Save").click();

    await expect(field(page, "Name")).toBeFocused();
    await expect(field(page, "Name")).toHaveAccessibleDescription(
      "Enter a name",
    );
    await expect(field(page, "Total area (m²)")).toHaveAccessibleDescription(
      "Enter a number above 0, like 2.5",
    );

    await fillIn(page, "Balcony");
    await button(page, "Save").click();
    await expect(field(page, "Longitude")).toHaveAccessibleDescription(
      "Fill in both the latitude and the longitude, or neither",
    );

    await field(page, "Latitude").clear();
    await expect(field(page, "Longitude")).toHaveAccessibleDescription("");
  });

  test("keeps what people typed when it fails", async ({ page }) => {
    const account = await existingAccount();
    await logIn(page, account);
    await openForm(page);
    await failNext("POST /gardens", account);
    await fillIn(page, "Balcony");
    await button(page, "Save").click();

    await expect(
      message(page, "We couldn't save this garden. Please try again."),
    ).toBeVisible();
    await expect(field(page, "Name")).toHaveValue("Balcony");
    await expect(field(page, "Total area (m²)")).toHaveValue("2,5");

    await button(page, "Save").click();
    await page.getByRole("link", { name: "Back to my gardens" }).click();
    await expect(garden(page, "Balcony")).toHaveCount(1);
  });

  test("leads to the login page when the session ends", async ({
    page,
    context,
  }) => {
    await logIn(page, await existingAccount());
    await openForm(page);
    await expireSession(context);
    await fillIn(page, "Balcony");
    await button(page, "Save").click();

    await expect(page).toHaveTitle("Log in - Home Garden");
    expect(await context.cookies()).toEqual([]);
  });

  test("says at once that the connection is lost", async ({
    page,
    context,
  }) => {
    await logIn(page, await existingAccount());
    await openForm(page);
    await fillIn(page, "Balcony");
    await context.setOffline(true);
    await button(page, "Save").click();

    await expect(
      message(page, "We couldn't save this garden. Please try again."),
    ).toBeVisible();
    await expect(field(page, "Name")).toHaveValue("Balcony");
  });

  test("adds one garden when people click several times", async ({ page }) => {
    await logIn(page, await existingAccount());
    await openForm(page);
    await fillIn(page, "Balcony");
    await button(page, "Save").click({ clickCount: 3 });

    await expect(page).toHaveTitle("Balcony - Home Garden");
    await page.goto("/");
    await expect(garden(page, "Balcony")).toHaveCount(1);
  });

  test("opens empty after people cancel", async ({ page }) => {
    await logIn(page, await existingAccount());
    await openForm(page);
    await button(page, "Save").click();
    await fillIn(page, "Balcony");
    await button(page, "Cancel").click();
    await expect(dialog(page)).toHaveCount(0);
    await openForm(page);

    await expect(field(page, "Name")).toHaveValue("");
    await expect(field(page, "Total area (m²)")).toHaveValue("");
    await expect(field(page, "Name")).toHaveAccessibleDescription("");
  });
});

test.describe("a garden", () => {
  test("shows in full what its card cuts", async ({ page }) => {
    const name = "The garden behind the house of my grandmother in the hills";
    const description = "Next to the old station.\n".repeat(8).trim();
    await logIn(page, await existingAccount());
    await openForm(page);
    await fillIn(page, name);
    await field(page, "Description").fill(description);
    await button(page, "Save").click();
    await page.getByRole("link", { name: "Back to my gardens" }).click();

    const card = garden(page, name);
    const { height } = (await card.boundingBox())!;
    expect(height).toBeLessThan(150);
    await card.getByRole("link").press("Enter");
    await expect(title(page)).toHaveText(name);
    await expect(
      page.getByText("Next to the old station.").filter({ visible: true }),
    ).toHaveText(description, { useInnerText: true });
  });

  test("opens wherever people click on the card", async ({ page }) => {
    await logIn(page, await accountWithGarden("Balcony"));
    await garden(page, "Balcony").click({ position: { x: 5, y: 5 } });

    await expect(title(page)).toHaveText("Balcony");
    await page.reload();
    await expect(title(page)).toHaveText("Balcony");
  });

  test("says when it can't be found", async ({ page }) => {
    await logIn(page, await accountWithGarden("Balcony"));
    await expect(garden(page, "Balcony")).toBeVisible();
    await page.goto("/gardens/999999");

    await expect(title(page)).toHaveText("We can't find this garden");
  });
});

test.describe("a problem in the app", () => {
  test("shows a page for a wrong address", async ({ page }) => {
    await logIn(page, await accountWithGarden("Balcony"));
    await expect(garden(page, "Balcony")).toBeVisible();
    await page.goto("/wrong-address");

    await expect(page).toHaveTitle("Page not found - Home Garden");
    await page.getByRole("link", { name: "Back to my gardens" }).click();
    await expect(garden(page, "Balcony")).toBeVisible();
  });

  test("shows a page for a bug", async ({ page }) => {
    await page.route("/api/gardens", (route) => route.fulfill({ json: {} }), {
      times: 1,
    });
    await logIn(page, await accountWithGarden("Balcony"));

    await expect(page).toHaveTitle("Something went wrong - Home Garden");
    await expect(title(page)).toHaveText("Something went wrong");
    await button(page, "Try again").click();
    await expect(garden(page, "Balcony")).toBeVisible();
  });
});
