import { expect, type Page, test } from "@playwright/test";
import { type Account, accountWithGarden, failNext } from "./fake-api-client";
import { logIn, message } from "./log-in";

const basil = { plantName: "Basil", surfaceAreaRequired: 1 };
const mint = { plantName: "Mint", surfaceAreaRequired: 2 };

const field = (page: Page, name: string) => page.getByRole("textbox", { name });
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const plant = (page: Page, name: string) =>
  page
    .getByRole("row")
    .filter({ has: page.getByRole("rowheader", { name, exact: true }) });
const dialog = (page: Page) => page.getByRole("dialog");
const inDialog = (page: Page, name: string) =>
  dialog(page).getByRole("button", { name });
const title = (page: Page) => page.getByRole("heading", { level: 1 });

async function openGarden(page: Page, account: Account) {
  await logIn(page, account);
  await page.getByRole("link", { name: "Balcony" }).click();
  await expect(title(page)).toHaveText("Balcony");
}

async function openGardenForm(page: Page) {
  await page.getByRole("link", { name: "Edit garden" }).click();
  await expect(title(page)).toHaveText("Edit garden");
}

async function openPlantForm(page: Page, name: string) {
  await page.getByRole("link", { name: `Edit ${name}` }).click();
  await expect(title(page)).toHaveText("Edit plant");
}

test.describe("editing a garden", () => {
  test("shows the change everywhere", async ({ page }) => {
    await openGarden(page, await accountWithGarden("Balcony", 6));
    await openGardenForm(page);
    await expect(field(page, "Name")).toHaveValue("Balcony");
    await expect(field(page, "Total area (m²)")).toHaveValue("6");
    await field(page, "Name").fill("Terrace");
    await field(page, "Description").fill("On the roof");
    await button(page, "Save").click();

    await expect(title(page)).toHaveText("Terrace");
    await expect(page.getByText("On the roof")).toBeVisible();
    await openGardenForm(page);
    await expect(field(page, "Name")).toHaveValue("Terrace");
    await page.goto("/");
    await expect(page.getByRole("listitem")).toHaveCount(1);
    await expect(page.getByRole("listitem")).toContainText("Terrace");
  });

  test("refuses an area smaller than its plants use", async ({ page }) => {
    await openGarden(
      page,
      await accountWithGarden("Balcony", 6, [basil, mint]),
    );
    await openGardenForm(page);
    await field(page, "Total area (m²)").fill("2.9");
    await button(page, "Save").click();
    await expect(field(page, "Total area (m²)")).toHaveAccessibleDescription(
      "The plants in this garden already use 3 m².",
    );

    await field(page, "Total area (m²)").fill("3");
    await button(page, "Save").click();
    await expect(title(page)).toHaveText("Balcony");
    await expect(page.getByRole("main")).toContainText("3 m²");
  });

  test("goes back to what is saved when people leave", async ({ page }) => {
    await openGarden(page, await accountWithGarden("Balcony"));
    await openGardenForm(page);
    await field(page, "Name").fill("Terrace");
    await page.getByRole("link", { name: "Cancel" }).click();
    await expect(title(page)).toHaveText("Balcony");
    await openGardenForm(page);
    await expect(field(page, "Name")).toHaveValue("Balcony");
  });

  test("keeps what people typed when it fails", async ({ page }) => {
    const account = await accountWithGarden("Balcony");
    await openGarden(page, account);
    await openGardenForm(page);
    await failNext("PUT /gardens", account);
    await field(page, "Name").fill("Terrace");
    await button(page, "Save").click();
    await expect(
      message(page, "We couldn't save this garden. Please try again."),
    ).toBeVisible();
    await expect(field(page, "Name")).toHaveValue("Terrace");

    await button(page, "Save").click();
    await expect(title(page)).toHaveText("Terrace");
  });
});

test.describe("editing a plant", () => {
  test("shows the change in the list", async ({ page }) => {
    await openGarden(
      page,
      await accountWithGarden("Balcony", 6, [basil, mint]),
    );
    await openPlantForm(page, "Basil");
    await expect(field(page, "Name")).toHaveValue("Basil");
    await expect(page.getByRole("radio", { name: "Vegetable" })).toBeChecked();
    await expect(
      page.getByLabel("Plantation date").filter({ visible: true }),
    ).toHaveValue("2026-05-12");
    await field(page, "Name").fill("Purple basil");
    await page.getByRole("radio", { name: "Flower" }).check();
    await field(page, "Target humidity").fill("0");
    await button(page, "Save").click();

    await expect(plant(page, "Purple basil").getByRole("cell")).toHaveText([
      "Ocimum basilicum",
      "Flower",
      "12 May 2026",
      "1\u00a0m²",
      "0%",
      "EditDelete",
    ]);
    await expect(page.getByRole("row")).toHaveCount(3);
  });

  test("doesn't count its area twice", async ({ page }) => {
    await openGarden(
      page,
      await accountWithGarden("Balcony", 6, [basil, mint]),
    );
    await openPlantForm(page, "Mint");
    await field(page, "Area needed (m²)").fill("5.1");
    await button(page, "Save").click();
    await expect(field(page, "Area needed (m²)")).toHaveAccessibleDescription(
      "This plant needs 5.1 m², but this garden only has 5 m² left.",
    );

    await field(page, "Area needed (m²)").fill("5");
    await button(page, "Save").click();
    await expect(plant(page, "Mint")).toContainText("5 m²");
  });

  test("goes back to what is saved when people leave", async ({ page }) => {
    await openGarden(page, await accountWithGarden("Balcony", 6, [basil]));
    await openPlantForm(page, "Basil");
    await field(page, "Name").fill("Mint");
    await page.getByRole("link", { name: "Cancel" }).click();
    await openPlantForm(page, "Basil");
    await expect(field(page, "Name")).toHaveValue("Basil");
  });

  test("says when the plant can't be found", async ({ page }) => {
    await openGarden(page, await accountWithGarden("Balcony"));
    await page.goto(`${page.url()}/plants/999999/edit`);
    await expect(page.getByText("We can't find this plant.")).toBeVisible();
  });
});

test.describe("deleting a plant", () => {
  test("frees its area, with the keyboard only", async ({ page }) => {
    await openGarden(
      page,
      await accountWithGarden("Balcony", 3, [basil, mint]),
    );
    await button(page, "Delete Mint").press("Enter");
    await expect(dialog(page)).toHaveAccessibleName("Delete “Mint”?");
    await expect(inDialog(page, "Cancel")).toBeFocused();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");

    await expect(plant(page, "Mint")).toHaveCount(0);
    await expect(plant(page, "Basil")).toBeVisible();
    await expect(dialog(page)).toBeHidden();
    await expect(page.getByRole("heading", { name: "Plants" })).toBeFocused();
    await openPlantForm(page, "Basil");
    await field(page, "Area needed (m²)").fill("3");
    await button(page, "Save").click();
    await expect(plant(page, "Basil")).toContainText("3 m²");
  });

  test("changes nothing when people cancel", async ({ page }) => {
    await openGarden(page, await accountWithGarden("Balcony", 6, [basil]));
    await button(page, "Delete Basil").click();
    await inDialog(page, "Cancel").click();
    await expect(dialog(page)).toBeHidden();
    await expect(button(page, "Delete Basil")).toBeFocused();
    await button(page, "Delete Basil").click();
    await page.keyboard.press("Escape");
    await expect(dialog(page)).toBeHidden();
    await page.reload();
    await expect(plant(page, "Basil")).toBeVisible();
  });

  test("can be tried again when it fails", async ({ page }) => {
    const account = await accountWithGarden("Balcony", 6, [basil, mint]);
    await openGarden(page, account);
    await failNext("DELETE /plants", account);
    await button(page, "Delete Basil").click();
    await inDialog(page, "Delete").click();
    const failure = message(page, "We couldn't delete this plant.");
    await expect(failure).toBeVisible();

    await inDialog(page, "Cancel").click();
    await button(page, "Delete Mint").click();
    await expect(failure).toBeHidden();
    await inDialog(page, "Cancel").click();
    await button(page, "Delete Basil").click();
    await inDialog(page, "Delete").click();
    await expect(dialog(page)).toBeHidden();
    await expect(plant(page, "Basil")).toHaveCount(0);
    await expect(plant(page, "Mint")).toBeVisible();
  });
});

test.describe("deleting a garden", () => {
  test("goes back to the gardens", async ({ page }) => {
    await openGarden(
      page,
      await accountWithGarden("Balcony", 6, [basil, mint]),
    );
    await expect(plant(page, "Mint")).toBeVisible();
    await button(page, "Delete garden").click();
    await expect(dialog(page)).toContainText("Delete “Balcony”?");
    await expect(dialog(page)).toContainText(
      "Its 2 plants will be deleted too. This can't be undone.",
    );
    await inDialog(page, "Delete").click();

    await expect(title(page)).toHaveText("My gardens");
    await expect(page.getByText("No gardens yet.")).toBeVisible();
    await page.goBack();
    await expect(title(page)).toHaveText("We can't find this garden");
  });

  test("can be tried again when it fails", async ({ page }) => {
    const account = await accountWithGarden("Balcony");
    await openGarden(page, account);
    await failNext("DELETE /gardens", account);
    await button(page, "Delete garden").click();
    await inDialog(page, "Delete").click();
    await expect(
      message(page, "We couldn't delete this garden. Please try again."),
    ).toBeVisible();

    await inDialog(page, "Delete").click();
    await expect(title(page)).toHaveText("My gardens");
  });

  test("closes the window when people leave", async ({ page }) => {
    await openGarden(page, await accountWithGarden("Balcony"));
    await button(page, "Delete garden").click();
    await page.goBack();
    await expect(title(page)).toHaveText("My gardens");
    await page.goForward();
    await expect(title(page)).toHaveText("Balcony");
    await expect(dialog(page)).toBeHidden();
  });
});
