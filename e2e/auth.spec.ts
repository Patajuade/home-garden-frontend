import { expect, type Page, test } from "@playwright/test";
import {
  type Account,
  existingAccount,
  failNext,
  newAccount,
} from "./fake-api-client";

const email = (page: Page) =>
  page.getByRole("textbox", { name: "Email address" });
const password = (page: Page) =>
  page.getByRole("textbox", { name: "Password", exact: true });
const confirmPassword = (page: Page) =>
  page.getByRole("textbox", { name: "Confirm password" });
const message = (page: Page, text: string) =>
  page.getByRole("alert").filter({ hasText: text });

async function fillIn(page: Page, account: Account) {
  await email(page).fill(account.emailAddress);
  await password(page).fill(account.password);
}

async function fillInNew(page: Page, account: Account) {
  await fillIn(page, account);
  await confirmPassword(page).fill(account.password);
}

async function logIn(page: Page, account: Account) {
  await page.goto("/login");
  await fillIn(page, account);
  await page.getByRole("button", { name: "Log in" }).click();
}

async function expectMyGardens(page: Page) {
  await expect(page).toHaveTitle("My gardens - Home Garden");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "My gardens",
  );
}

test.describe("creating an account", () => {
  test("logs in right away", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Create an account" }).click();
    await expect(page).toHaveTitle("Create an account - Home Garden");
    await fillInNew(page, newAccount());
    await page.getByRole("button", { name: "Create account" }).click();

    await expectMyGardens(page);
  });

  test("an email address that is already used leads to the login page", async ({
    page,
  }) => {
    await page.goto("/register");
    await fillInNew(page, await existingAccount());
    await page.getByRole("button", { name: "Create account" }).click();

    await expect(email(page)).toHaveAccessibleDescription(
      "This email address already has an account. Log in",
    );
    await expect(email(page)).toBeFocused();
    await page.locator("form").getByRole("link", { name: "Log in" }).click();
    await expect(page).toHaveURL("/login");
  });

  test("keeps what people typed when it fails", async ({ page }) => {
    const account = newAccount();
    await failNext("/auth/register", account);
    await page.goto("/register");
    await fillInNew(page, account);
    const button = page.getByRole("button", { name: "Create account" });
    await button.click();

    await expect(
      message(page, "We couldn't create your account. Please try again."),
    ).toBeVisible();
    await expect(email(page)).toHaveValue(account.emailAddress);
    await expect(password(page)).toHaveValue(account.password);

    await button.click();
    await expectMyGardens(page);
  });

  test("says that the account is ready when only logging in fails", async ({
    page,
  }) => {
    const account = newAccount();
    await failNext("/auth/login", account);
    await page.goto("/register");
    await fillInNew(page, account);
    await page.getByRole("button", { name: "Create account" }).click();

    await expect(page.getByRole("status")).toHaveText(
      "Your account is ready. You can log in now.",
    );
    await fillIn(page, account);
    await page.getByRole("button", { name: "Log in" }).click();
    await expectMyGardens(page);
  });

  test("explains each mistake before it sends anything", async ({ page }) => {
    await page.goto("/register");
    await expect(password(page)).toHaveAccessibleDescription(
      "At least 15 characters. Three or four words work well.",
    );
    await page.getByRole("button", { name: "Create account" }).click();

    await expect(email(page)).toHaveAccessibleDescription(
      "Enter an email address, like name@example.com",
    );
    await expect(password(page)).toHaveAccessibleDescription(
      "At least 15 characters. Three or four words work well. Use at least 15 characters",
    );
    await expect(email(page)).toBeFocused();
  });

  test("checks that the two passwords are the same", async ({ page }) => {
    const account = newAccount();
    await page.goto("/register");
    await fillInNew(page, account);
    await password(page).fill("tomatoes like the son");
    await page.getByRole("button", { name: "Create account" }).click();

    await expect(confirmPassword(page)).toHaveAccessibleDescription(
      "The two passwords are different",
    );

    await password(page).fill(account.password);
    await expect(confirmPassword(page)).toHaveAccessibleDescription("");
  });
});

test.describe("logging in", () => {
  test("doesn't say which of the two is wrong", async ({ page }) => {
    const account = await existingAccount();
    const text = "The email address or the password is wrong.";

    await logIn(page, { ...account, password: "a wrong password" });
    await expect(message(page, text)).toBeVisible();

    await logIn(page, newAccount());
    await expect(message(page, text)).toBeVisible();
  });

  test("keeps what people typed when it fails", async ({ page }) => {
    const account = await existingAccount();
    await failNext("/auth/login", account);
    await logIn(page, account);

    await expect(
      message(page, "We couldn't log you in. Please try again."),
    ).toBeVisible();
    await expect(email(page)).toHaveValue(account.emailAddress);
    await expect(password(page)).toHaveValue(account.password);
  });

  test("shows a message when the network is down", async ({
    page,
    context,
  }) => {
    await page.goto("/login");
    await fillIn(page, newAccount());
    await context.setOffline(true);
    await page.getByRole("button", { name: "Log in" }).click();

    await expect(
      message(page, "We couldn't log you in. Please try again."),
    ).toBeVisible();
  });

  test("sends the form once when people click several times", async ({
    page,
  }) => {
    let requests = 0;
    let letThrough = () => {};
    const wait = new Promise<void>((resolve) => (letThrough = resolve));
    await page.route("/api/login", async (route) => {
      requests += 1;
      await wait;
      await route.continue();
    });
    await page.goto("/login");
    await fillIn(page, await existingAccount());
    await page.getByRole("button", { name: "Log in" }).click({ clickCount: 3 });
    await password(page).press("Enter");
    await expect(
      page.getByRole("button", { name: "Logging in…" }),
    ).toBeDisabled();
    letThrough();

    await expectMyGardens(page);
    expect(requests).toBe(1);
  });

  test("forgets what people typed when they leave", async ({ page }) => {
    await page.goto("/login");
    await fillIn(page, newAccount());
    await page.getByRole("link", { name: "Create an account" }).click();
    await expect(
      page.getByRole("heading", { name: "Create an account" }),
    ).toBeVisible();

    const values = await page
      .locator("input")
      .evaluateAll((inputs: HTMLInputElement[]) =>
        inputs.map((input) => input.value),
      );
    expect(values).toEqual(values.map(() => ""));
  });
});

test.describe("the session", () => {
  test("is in a cookie that JavaScript can't read", async ({
    page,
    context,
  }) => {
    await logIn(page, await existingAccount());
    await expectMyGardens(page);

    const [cookie, ...others] = await context.cookies();
    expect(others).toEqual([]);
    expect(cookie).toMatchObject({
      name: "session",
      httpOnly: true,
      secure: true,
      sameSite: "Lax",
      path: "/",
    });
    const hours = (cookie.expires - Date.now() / 1000) / 3600;
    expect(hours).toBeCloseTo(24, 1);
    expect(await page.evaluate(() => document.cookie)).toBe("");
  });

  test("is needed to open a page", async ({ page }) => {
    await page.goto("/");

    await expect(page).toHaveURL("/login");
  });

  test("ends when people log out", async ({ page, context }) => {
    await logIn(page, await existingAccount());
    await page.getByRole("button", { name: "Log out" }).click();

    await expect(page).toHaveURL("/login");
    expect(await context.cookies()).toEqual([]);
    await page.waitForLoadState("networkidle");
    await page.goBack();
    await expect(page).toHaveURL("/login");
  });

  test("can't be changed by another site", async ({ request }) => {
    for (const path of ["/api/login", "/api/register", "/api/logout"]) {
      const answer = await request.post(path, {
        headers: { "Sec-Fetch-Site": "cross-site" },
      });
      expect(answer.status(), path).toBe(403);
    }
  });
});
