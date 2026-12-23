import { expect, type Page, test } from "@playwright/test";
import {
  type Account,
  accountWithGarden,
  existingAccount,
  failNext,
} from "./fake-api-client";
import { logIn, message } from "./log-in";

const field = (page: Page, name: string) => page.getByRole("textbox", { name });
const date = (page: Page) => page.getByLabel("Plantation date");
const button = (page: Page, name: string) => page.getByRole("button", { name });
const save = (page: Page) => button(page, "Save");
const dialog = (page: Page) =>
  page.getByRole("dialog", { includeHidden: true });
const plant = (page: Page, name: string) =>
  page.getByRole("row").filter({ hasText: name });

async function openGarden(page: Page, account: Account) {
  await logIn(page, account);
  await page.getByRole("link", { name: "Balcony" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Balcony");
}

async function openForm(page: Page) {
  await button(page, "Add a plant").click();
  await expect(dialog(page)).toHaveAccessibleName("Add a plant");
}

async function fillIn(page: Page, name: string, area: string) {
  await field(page, "Name").fill(name);
  await field(page, "Species").fill("Cucurbita maxima");
  await page.getByRole("radio", { name: "Vegetable" }).check();
  await date(page).fill("2026-05-20");
  await field(page, "Area needed (m²)").fill(area);
  await field(page, "Target humidity (0 to 100%)").fill("70");
}

test.describe("the plants of a garden", () => {
  test("shows a new plant with all its properties", async ({ page }) => {
    await openGarden(page, await accountWithGarden("Balcony"));
    await expect(page.getByText("No plants yet.")).toBeVisible();
    await openForm(page);
    await fillIn(page, "Pumpkin", "2,5");
    await save(page).click();

    await expect(dialog(page)).toHaveCount(0);
    await expect(button(page, "Add a plant")).toBeFocused();
    await expect(plant(page, "Pumpkin").getByRole("cell")).toHaveText([
      "Cucurbita maxima",
      "Vegetable",
      "20 May 2026",
      "2.5\u00a0m²",
      "70%",
      "EditDelete",
    ]);
  });

  test("says when there are none, even if the API answers null", async ({
    page,
  }) => {
    await page.route("/api/gardens/*/plants", (route) =>
      route.fulfill({ json: null }),
    );
    await openGarden(page, await accountWithGarden("Balcony"));

    await expect(page.getByText("No plants yet.")).toBeVisible();
  });

  test("shows them in a list on a phone", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await openGarden(page, await accountWithGarden("Balcony"));
    await openForm(page);
    await fillIn(page, "Pumpkin", "2");
    await save(page).click();

    const card = page.getByRole("listitem").filter({ hasText: "Pumpkin" });
    await expect(card).toContainText("Cucurbita maxima");
    await expect(card).toContainText("Vegetable · 2 m²");
    await expect(card).toContainText("Planted 20 May 2026");
    await expect(card).toContainText("70%");
    await expect(page.getByRole("table")).toBeHidden();
  });

  test("can be loaded again after several failures", async ({ page }) => {
    const account = await accountWithGarden("Balcony");
    for (let i = 0; i < 4; i++) await failNext("GET /plants", account);
    await openGarden(page, account);

    await expect(page.getByRole("status")).toHaveText("Loading the plants…");
    await expect(message(page, "We couldn't load the plants.")).toBeVisible({
      timeout: 15_000,
    });
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(page.getByText("No plants yet.")).toBeVisible();
  });

  test("can be loaded again after the connection is lost", async ({
    page,
    context,
  }) => {
    await logIn(page, await accountWithGarden("Balcony"));
    await expect(page.getByRole("link", { name: "Balcony" })).toBeVisible();
    await page.waitForLoadState("networkidle");
    await context.setOffline(true);
    await page.getByRole("link", { name: "Balcony" }).click();

    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Balcony");
    await expect(message(page, "We couldn't load the plants.")).toBeVisible({
      timeout: 15_000,
    });
    await context.setOffline(false);
    await expect(page.getByText("No plants yet.")).toBeVisible();
  });

  test("can't be seen by another account", async ({ page }) => {
    await openGarden(page, await accountWithGarden("Balcony"));
    const address = page.url();
    await page.getByRole("button", { name: "Log out" }).click();
    await expect(page).toHaveURL("/login");
    await logIn(page, await existingAccount());
    await expect(page.getByText("No gardens yet.")).toBeVisible();

    await page.goto(address);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "We can't find this garden",
    );
  });
});

test.describe("adding a plant", () => {
  test("refuses a plant that doesn't fit", async ({ page }) => {
    await openGarden(page, await accountWithGarden("Balcony", 5));
    await openForm(page);
    await fillIn(page, "Pumpkin", "3");
    await save(page).click();
    await expect(plant(page, "Pumpkin")).toBeVisible();

    await openForm(page);
    await fillIn(page, "Tomato", "3");
    await save(page).click();
    await expect(field(page, "Area needed (m²)")).toBeFocused();
    await expect(field(page, "Area needed (m²)")).toHaveAccessibleDescription(
      "This plant needs 3\u00a0m², but this garden only has 2\u00a0m² left.",
    );

    await field(page, "Area needed (m²)").fill("2");
    await save(page).click();
    await expect(plant(page, "Tomato")).toBeVisible();
  });

  test("explains each mistake before it sends anything", async ({ page }) => {
    await openGarden(page, await accountWithGarden("Balcony"));
    await openForm(page);
    await save(page).click();

    await expect(field(page, "Name")).toBeFocused();
    await expect(field(page, "Name")).toHaveAccessibleDescription(
      "Enter a name",
    );
    await expect(field(page, "Species")).toHaveAccessibleDescription(
      "Enter a species",
    );
    await expect(
      page.getByRole("group", { name: "Type" }),
    ).toHaveAccessibleDescription("Choose a type");
    await expect(date(page)).toHaveAccessibleDescription("Enter a date");
    await expect(
      field(page, "Target humidity (0 to 100%)"),
    ).toHaveAccessibleDescription("Enter a number from 0 to 100");
  });

  test("keeps what people typed when it fails", async ({ page }) => {
    const account = await accountWithGarden("Balcony");
    await openGarden(page, account);
    await openForm(page);
    await failNext("POST /plants", account);
    await fillIn(page, "Pumpkin", "2");
    await save(page).click();

    await expect(
      message(page, "We couldn't save this plant. Please try again."),
    ).toBeVisible();
    await expect(field(page, "Name")).toHaveValue("Pumpkin");
    await expect(page.getByRole("radio", { name: "Vegetable" })).toBeChecked();
    await expect(date(page)).toHaveValue("2026-05-20");

    await save(page).click({ clickCount: 3 });
    await expect(plant(page, "Pumpkin")).toHaveCount(1);
    await page.reload();
    await expect(plant(page, "Pumpkin")).toHaveCount(1);
  });

  test("explains when the API refuses 0.1 m² and 0.2 m² in 0.3 m²", async ({
    page,
  }) => {
    await openGarden(page, await accountWithGarden("Balcony", 0.3));
    await openForm(page);
    await fillIn(page, "Basil", "0.1");
    await save(page).click();
    await expect(plant(page, "Basil")).toBeVisible();

    await openForm(page);
    await fillIn(page, "Mint", "0.2");
    await save(page).click();
    await expect(
      message(page, "The service refused this plant."),
    ).toBeVisible();
    await expect(field(page, "Name")).toHaveValue("Mint");
  });

  test("opens empty after people cancel", async ({ page }) => {
    await openGarden(page, await accountWithGarden("Balcony"));
    await openForm(page);
    await fillIn(page, "Pumpkin", "100");
    await save(page).click();
    await button(page, "Cancel").click();
    await expect(dialog(page)).toHaveCount(0);
    await openForm(page);

    await expect(field(page, "Name")).toHaveValue("");
    await expect(
      page.getByRole("radio", { name: "Vegetable" }),
    ).not.toBeChecked();
    await expect(date(page)).toHaveValue("");
    await expect(field(page, "Area needed (m²)")).toHaveAccessibleDescription(
      "",
    );
  });

  test("closes and forgets when people leave the page", async ({ page }) => {
    await openGarden(page, await accountWithGarden("Balcony"));
    await openForm(page);
    await fillIn(page, "Pumpkin", "2");
    await page.goBack();
    await expect(page).toHaveTitle("My gardens - Home Garden");
    await expect(dialog(page)).toHaveCount(0);
    await page.goForward();
    await expect(page).toHaveTitle("Garden - Home Garden");
    await expect(button(page, "Add a plant")).toBeVisible();
    await expect(dialog(page)).toHaveCount(0);

    await openForm(page);
    await expect(field(page, "Name")).toHaveValue("");
  });
});
