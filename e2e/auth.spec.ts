import { expect, type Page, test } from "@playwright/test";
import {
  type Account,
  existingAccount,
  failNext,
  newAccount,
} from "./fake-api-client";
import {
  button,
  dialog,
  editAccount,
  email,
  field,
  fillInAccount,
  hold,
  logIn,
  logOut,
  message,
  password,
  title,
} from "./helpers";

const confirmPassword = (page: Page) => field(page, "Confirm password");

async function fillInNew(page: Page, account: Account) {
  await fillInAccount(page, account);
  await confirmPassword(page).fill(account.password);
}

async function expectMyGardens(page: Page) {
  await expect(page).toHaveTitle("My gardens - Home Garden");
  await expect(title(page)).toHaveText("My gardens");
}

test.describe("creating an account", () => {
  test("logs in right away", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Create an account" }).click();
    await expect(page).toHaveTitle("Create an account - Home Garden");
    await fillInNew(page, newAccount());
    await button(page, "Create account").click();

    await expectMyGardens(page);
  });

  test("an email address that is already used leads to the login page", async ({
    page,
  }) => {
    await page.goto("/register");
    await fillInNew(page, await existingAccount());
    await button(page, "Create account").click();

    await expect(email(page)).toHaveAccessibleDescription(
      "This email address already has an account. Log in",
    );
    await expect(email(page)).toBeFocused();
    await page.locator("form").getByRole("link", { name: "Log in" }).click();
    await expect(page).toHaveURL("/login");
  });

  test("keeps what people typed when it fails", async ({ page }) => {
    const account = newAccount();
    await failNext("POST /auth/register", account);
    await page.goto("/register");
    await fillInNew(page, account);
    await button(page, "Create account").click();

    await expect(
      message(page, "We couldn't create your account. Please try again."),
    ).toBeVisible();
    await expect(email(page)).toHaveValue(account.emailAddress);
    await expect(password(page)).toHaveValue(account.password);

    await button(page, "Create account").click();
    await expectMyGardens(page);
  });

  test("says that the account is ready when only logging in fails", async ({
    page,
  }) => {
    const account = newAccount();
    await failNext("POST /auth/login", account);
    await page.goto("/login");
    await page.getByRole("link", { name: "Create an account" }).click();
    await expect(title(page)).toHaveText("Create an account");
    await fillInNew(page, account);
    await button(page, "Create account").click();

    await expect(
      page.getByText("Your account is ready. You can log in now."),
    ).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL("/login");
    await fillInAccount(page, account);
    await button(page, "Log in").click();
    await expectMyGardens(page);
  });

  test("explains each mistake before it sends anything", async ({ page }) => {
    await page.goto("/register");
    await expect(password(page)).toHaveAccessibleDescription(
      "At least 15 characters. Three or four words work well.",
    );
    await button(page, "Create account").click();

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
    await button(page, "Create account").click();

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
    await failNext("POST /auth/login", account);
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
    await fillInAccount(page, newAccount());
    await context.setOffline(true);
    await button(page, "Log in").click();

    await expect(
      message(page, "We couldn't log you in. Please try again."),
    ).toBeVisible();
  });

  test("opens the gardens even after a click on the header", async ({
    page,
  }) => {
    const account = await existingAccount();
    await page.goto("/login");
    await page.getByRole("link", { name: "Home Garden" }).click();
    await page.waitForLoadState("networkidle");
    await fillInAccount(page, account);
    await button(page, "Log in").click();

    await expectMyGardens(page);
  });

  test("sends the form once when people click several times", async ({
    page,
  }) => {
    const sent: string[] = [];
    page.on("request", (request) => sent.push(request.url()));
    const letThrough = await hold(page, "/api/login");
    await page.goto("/login");
    await fillInAccount(page, await existingAccount());
    await button(page, "Log in").click({ clickCount: 3 });
    await password(page).press("Enter");
    await expect(button(page, "Logging in…")).toBeDisabled();
    letThrough();

    await expectMyGardens(page);
    expect(sent.filter((url) => url.endsWith("/api/login"))).toHaveLength(1);
  });

  test("forgets what people typed when they leave", async ({ page }) => {
    await page.goto("/login");
    await fillInAccount(page, newAccount());
    await page.getByRole("link", { name: "Create an account" }).click();
    await expect(title(page)).toHaveText("Create an account");

    const values = await page
      .locator("input")
      .evaluateAll((inputs: HTMLInputElement[]) =>
        inputs.map((input) => input.value),
      );
    expect(values).toEqual(values.map(() => ""));
  });
});

test.describe("the account", () => {
  test("shows who is logged in", async ({ page }) => {
    const account = newAccount();
    await page.goto("/register");
    await field(page, "First name").fill("Sam");
    await field(page, "Last name").fill("Green");
    await fillInNew(page, account);
    await button(page, "Create account").click();
    await expectMyGardens(page);
    await button(page, "Your account").click();

    await expect(page.getByText("Sam Green")).toBeVisible();
    await expect(page.getByText(account.emailAddress)).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(page.getByText("Sam Green")).toBeHidden();
    await expect(button(page, "Your account")).toBeFocused();
  });

  test("only shows the email address when there is no name", async ({
    page,
  }) => {
    const account = await existingAccount();
    await logIn(page, account);
    await button(page, "Your account").click();

    await expect(page.locator("[popover]")).toHaveText(
      `Finished loading your account.${account.emailAddress}Edit accountLog out`,
    );
  });

  test("can be changed", async ({ page }) => {
    await logIn(page, await existingAccount());
    await editAccount(page);
    await expect(field(page, "First name")).toBeFocused();
    await field(page, "First name").fill("Sam");
    await field(page, "Last name").fill("Green");
    await email(page).fill(`new-${await email(page).inputValue()}`);
    await field(page, "Age").fill("41");
    await button(page, "Save").click();

    await expect(dialog(page)).toHaveCount(0);
    await expect(button(page, "Your account")).toBeFocused();
    await button(page, "Your account").click();
    await expect(page.getByText("Sam Green")).toBeVisible();
    await expect(page.getByText(/^new-/)).toBeVisible();
    await expect(page.getByText("Age: 41")).toBeVisible();
    await button(page, "Edit account").click();
    await expect(field(page, "Age")).toHaveValue("41");
  });

  test("can't take the email address of someone else", async ({ page }) => {
    const other = await existingAccount();
    await logIn(page, await existingAccount());
    await editAccount(page);
    await email(page).fill(other.emailAddress);
    await button(page, "Save").click();

    await expect(
      message(page, "This email address already has an account."),
    ).toBeVisible();
    await expect(email(page)).toHaveValue(other.emailAddress);
  });

  test("keeps what people typed when it can't be saved", async ({ page }) => {
    const account = await existingAccount();
    await failNext("PUT /users", account);
    await logIn(page, account);
    await editAccount(page);
    await field(page, "First name").fill("Sam");
    await button(page, "Save").click();
    await expect(
      message(page, "We couldn't save your account. Please try again."),
    ).toBeVisible();
    await expect(field(page, "First name")).toHaveValue("Sam");
    await button(page, "Save").click();

    await expect(dialog(page)).toHaveCount(0);
  });

  test("lets people log out when it can't be loaded", async ({ page }) => {
    await page.route("/api/me", (route) => route.fulfill({ status: 400 }));
    await logIn(page, await existingAccount());
    await button(page, "Your account").click();
    await expect(message(page, "We couldn't load your account.")).toBeVisible();
    await button(page, "Log out").click();

    await expect(page).toHaveURL("/login");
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
    await logOut(page);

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
