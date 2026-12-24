import AxeBuilder from "@axe-core/playwright";
import { expect, type Locator, type Page, test } from "@playwright/test";
import {
  accountWithGarden,
  existingAccount,
  newAccount,
} from "./fake-api-client";
import {
  button,
  date,
  dialog,
  editAccount,
  email,
  field,
  fillInAccount,
  hold,
  logIn,
  message,
  openGarden,
  password,
  plant,
  title,
} from "./helpers";

const WCAG_2_2_AA = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const widths = {
  "a phone with text at 200%": 200,
  "a small phone": 320,
  "a computer": 1280,
};

const longName = "Grandmother's climbing rose from the old garden wall";
const plants = [
  { plantName: "Basil", surfaceAreaRequired: 1 },
  { plantName: longName, surfaceAreaRequired: 2 },
];

const screens: Record<string, (page: Page) => Promise<void>> = {
  "the login page after a mistake": async (page) => {
    await logIn(page, newAccount());
    await expect(message(page, "is wrong")).toBeVisible();
  },
  "the login page with a new account": async (page) => {
    await page.goto("/login?account=ready");
    await expect(page.getByText("Your account is ready.")).toBeVisible();
  },
  "the page to create an account after a mistake": async (page) => {
    await page.goto("/register");
    await button(page, "Create account").click();
    await expect(page.getByText("Enter an email address")).toBeVisible();
  },
  "the gardens while they load": async (page) => {
    await hold(page, "/api/gardens");
    await logIn(page, await existingAccount());
    await expect(page.getByText("Loading your gardens…")).toBeVisible();
  },
  "the gardens when they can't be loaded": async (page) => {
    await page.route("/api/gardens", (route) => route.fulfill({ status: 400 }));
    await logIn(page, await existingAccount());
    await expect(message(page, "We couldn't load")).toBeVisible();
  },
  "the gardens when they may be out of date": async (page) => {
    await openGarden(page, await accountWithGarden("Balcony"));
    await page.waitForLoadState("networkidle");
    await page.route("/api/gardens", (route) => route.fulfill({ status: 400 }));
    await page.getByRole("link", { name: "Back to my gardens" }).click();
    await expect(message(page, "may be out of date")).toBeVisible();
  },
  "the gardens": async (page) => {
    await logIn(page, await accountWithGarden(longName));
    await expect(page.getByRole("listitem")).toBeVisible();
  },
  "the account": async (page) => {
    await logIn(page, await existingAccount());
    await button(page, "Your account").click();
    await expect(page.getByText("@example.com")).toBeVisible();
  },
  "the window to edit the account after a mistake": async (page) => {
    await logIn(page, await existingAccount());
    await editAccount(page);
    await email(page).fill("sam");
    await button(page, "Save").click();
    await expect(page.getByText("Enter an email address")).toBeVisible();
  },
  "the window to add a garden after a mistake": async (page) => {
    await logIn(page, await existingAccount());
    await expect(page.getByText("No gardens yet.")).toBeVisible();
    await button(page, "Add a garden").click();
    await button(page, "Save").click();
    await expect(page.getByText("Enter a name")).toBeVisible();
  },
  "a garden": async (page) => {
    await openGarden(page, await accountWithGarden("Balcony", 4, plants));
    await expect(plant(page, "Basil")).toBeVisible();
  },
  "a garden while its plants load": async (page) => {
    await hold(page, "/api/gardens/*/plants");
    await openGarden(page, await accountWithGarden("Balcony"));
    await expect(page.getByText("Loading the plants…")).toBeVisible();
  },
  "the window to add a plant after a mistake": async (page) => {
    await openGarden(page, await accountWithGarden("Balcony", 4, plants));
    await button(page, "Add a plant").click();
    await field(page, "Area needed (m²)").fill("3");
    await button(page, "Save").click();
    await expect(page.getByText("This plant needs 3")).toBeVisible();
  },
  "the window to delete a garden": async (page) => {
    await openGarden(page, await accountWithGarden("Balcony"));
    await button(page, "Delete garden").click();
    await expect(dialog(page)).toBeVisible();
  },
  "the page of a garden that doesn't exist": async (page) => {
    await logIn(page, await existingAccount());
    await expect(title(page)).toHaveText("My gardens");
    await page.goto("/gardens/999999");
    await expect(title(page)).toHaveText("We can't find this garden");
  },
  "the page for a wrong address": async (page) => {
    await logIn(page, await existingAccount());
    await expect(title(page)).toHaveText("My gardens");
    await page.goto("/wrong-address");
    await expect(title(page)).toHaveText("We can't find this page");
  },
  "the page for a bug": async (page) => {
    await page.route("/api/gardens/*/plants", (route) =>
      route.fulfill({ json: {} }),
    );
    await logIn(page, await accountWithGarden("Balcony"));
    await page.getByRole("link", { name: "Balcony" }).click();
    await expect(title(page)).toHaveText("Something went wrong");
  },
};

const scrollsSideways = (elements: HTMLElement[]) =>
  elements.some(({ scrollWidth, clientWidth }) => scrollWidth > clientWidth);

const lowerThan44px = (elements: HTMLElement[]) =>
  elements
    .filter((element) => element.checkVisibility())
    .filter((element) => element.getBoundingClientRect().height < 44)
    .map((element) => element.outerHTML);

const inPieces = (elements: Element[]) =>
  elements
    .filter(({ childNodes }) => {
      const texts = [...childNodes].filter((node) => node instanceof Text);
      return texts.length > 1;
    })
    .map((element) => element.outerHTML);

test.describe("everyone can use", () => {
  for (const [name, open] of Object.entries(screens)) {
    test(name, async ({ page }) => {
      const boxes = page.locator("html, dialog");
      const controls = page.locator(
        "a, button, input:not([type=radio]), textarea, label:has(input)",
      );
      await open(page);

      const texts = await page.locator("body *").evaluateAll(inPieces);
      expect.soft(texts, "texts in several pieces").toEqual([]);
      const lists = page.locator("ul:not([role=list])");
      await expect.soft(lists, "lists that Safari ignores").toHaveCount(0);

      for (const [device, width] of Object.entries(widths)) {
        await page.setViewportSize({ width, height: 800 });
        const axe = new AxeBuilder({ page }).withTags(WCAG_2_2_AA);
        const { violations } = await axe.analyze();
        const isTooWide = await boxes.evaluateAll(scrollsSideways);
        const tooLow = await controls.evaluateAll(lowerThan44px);

        expect.soft(violations, device).toEqual([]);
        expect.soft(isTooWide, device).toBe(false);
        expect.soft(tooLow, device).toEqual([]);
      }
    });
  }
});

test.describe("a screen reader", () => {
  test("says that the form is sent, then why it failed", async ({ page }) => {
    const letThrough = await hold(page, "/api/login");
    await page.goto("/login");
    const status = page.getByRole("status");
    const alert = page.locator("form").getByRole("alert");
    await expect(status).toBeEmpty();
    await expect(alert).toBeEmpty();
    await fillInAccount(page, newAccount());
    await password(page).press("Enter");
    await expect(status).toHaveText("Logging in…");
    letThrough();

    await expect(alert).toHaveText(
      "The email address or the password is wrong.",
    );
    await expect(status).toBeEmpty();
  });

  test("says when a list is loaded", async ({ page }) => {
    const letThrough = await hold(page, "/api/gardens");
    await logIn(page, await accountWithGarden("Balcony"));
    const status = page.getByRole("status");
    await expect(status).toHaveText("Loading your gardens…");
    letThrough();

    await expect(status).toHaveText("Finished loading your gardens.");
  });

  test("reads a garden in one go", async ({ page }) => {
    await logIn(page, await accountWithGarden("Balcony"));
    const card = page.getByRole("listitem").getByRole("link");

    await expect(card).toHaveAccessibleName("Balcony 40 m² Total area");
  });

  test("reads a plant in one go", async ({ page }) => {
    await page.setViewportSize({ width: widths["a small phone"], height: 640 });
    await openGarden(page, await accountWithGarden("Balcony", 4, plants));
    const card = page.getByRole("listitem").getByRole("button").first();

    await expect(card).toHaveAccessibleName(
      "Basil Ocimum basilicum 60% Target humidity Vegetable · 1 m² Planted 12 May 2026",
    );
    await card.click();
    await expect(dialog(page)).toHaveAccessibleName("Edit plant");
  });

  test("says when a garden opens", async ({ page }) => {
    await logIn(page, await accountWithGarden("Balcony"));
    await page.getByRole("link", { name: "Balcony" }).click();

    await expect(page).toHaveTitle("Balcony - Home Garden");
    await expect(page.locator("next-route-announcer")).toHaveText(
      /^(Garden|Balcony) - Home Garden$/,
    );
  });
});

test.describe("adding a garden and a plant", () => {
  test("works with the keyboard only", async ({ page }) => {
    const { keyboard } = page;

    async function tabTo(target: Locator) {
      const hasFocus = () => target.evaluate((one) => one.matches(":focus"));
      do await keyboard.press("Tab");
      while (!(await hasFocus()));
      await expect(target).toHaveCSS("outline-style", "solid");
    }

    const account = await existingAccount();
    await page.goto("/login");
    await tabTo(email(page));
    await keyboard.type(account.emailAddress);
    await tabTo(password(page));
    await keyboard.type(account.password);
    await keyboard.press("Enter");

    await expect(page.getByText("No gardens yet.")).toBeVisible();
    await tabTo(button(page, "Add a garden"));
    await keyboard.press("Enter");
    await expect(field(page, "Name")).toBeFocused();
    await keyboard.press("Escape");
    await expect(dialog(page)).toHaveCount(0);
    await expect(button(page, "Add a garden")).toBeFocused();
    await keyboard.press("Enter");
    await keyboard.type("Balcony");
    await tabTo(field(page, "Total area (m²)"));
    await keyboard.type("4");
    await tabTo(button(page, "Save"));
    await keyboard.press("Enter");

    await expect(page.getByText("No plants yet.")).toBeVisible();
    await expect(page.getByRole("main")).toBeFocused();
    await tabTo(button(page, "Add a plant"));
    await keyboard.press("Enter");
    await keyboard.type("Pumpkin");
    await tabTo(field(page, "Species"));
    await keyboard.type("Cucurbita maxima");
    await tabTo(page.getByRole("radio", { name: "Vegetable" }));
    await keyboard.press("ArrowRight");
    await expect(page.getByRole("radio", { name: "Fruit" })).toBeChecked();
    await tabTo(date(page));
    await keyboard.type("05202026");
    await expect(date(page)).toHaveValue("2026-05-20");
    await tabTo(field(page, "Area needed (m²)"));
    await keyboard.type("2");
    await tabTo(field(page, "Target humidity (0 to 100%)"));
    await keyboard.type("70");
    await keyboard.press("Enter");

    await expect(plant(page, "Pumpkin")).toBeVisible();
    await expect(button(page, "Add a plant")).toBeFocused();
  });

  test.describe("on a phone", () => {
    test.use({
      viewport: { width: widths["a small phone"], height: 640 },
      isMobile: true,
      hasTouch: true,
    });

    test("works with a finger", async ({ page }) => {
      await logIn(page, await existingAccount());
      await expect(page.getByText("No gardens yet.")).toBeVisible();
      await button(page, "Add a garden").tap();
      await field(page, "Name").fill("Balcony");
      await field(page, "Total area (m²)").fill("4");
      await button(page, "Save").tap();

      await button(page, "Add a plant").tap();
      await field(page, "Name").fill("Pumpkin");
      await field(page, "Species").fill("Cucurbita maxima");
      await page.getByText("Vegetable").tap();
      await date(page).fill("2026-05-20");
      await field(page, "Area needed (m²)").fill("2");
      await field(page, "Target humidity (0 to 100%)").fill("70");
      await button(page, "Save").tap();

      const card = page.getByRole("listitem").filter({ hasText: "Pumpkin" });
      await expect(card).toContainText("Cucurbita maxima");
      await expect(card).toContainText("Vegetable · 2 m²");
      await expect(card).toContainText("Planted 20 May 2026");
      await expect(card).toContainText("70%");
      await expect(page.getByRole("table")).toBeHidden();
    });
  });
});
