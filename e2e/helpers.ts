import { type BrowserContext, expect, type Page } from "@playwright/test";
import type { Account } from "./fake-api-client";

export const title = (page: Page) => page.getByRole("heading", { level: 1 });
export const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
export const field = (page: Page, name: string) =>
  page.getByRole("textbox", { name });
export const date = (page: Page) => page.getByLabel("Planting date");
export const email = (page: Page) => field(page, "Email address");
export const password = (page: Page) =>
  page.getByRole("textbox", { name: "Password", exact: true });
export const message = (page: Page, text: string) =>
  page.getByRole("alert").filter({ hasText: text });
export const dialog = (page: Page) =>
  page.getByRole("dialog", { includeHidden: true });
export const plant = (page: Page, name: string) =>
  page
    .getByRole("row")
    .filter({ has: page.getByRole("rowheader", { name, exact: true }) });

export async function hold(page: Page, address: string) {
  const { promise, resolve } = Promise.withResolvers<void>();
  await page.route(address, async (route) => {
    await promise;
    await route.continue();
  });
  return resolve;
}

export async function fillInAccount(page: Page, account: Account) {
  await email(page).fill(account.emailAddress);
  await password(page).fill(account.password);
}

export async function logIn(page: Page, account: Account) {
  await page.goto("/login");
  await fillInAccount(page, account);
  await button(page, "Log in").click();
}

export async function editAccount(page: Page) {
  await button(page, "Your account").click();
  await button(page, "Edit account").click();
}

export async function logOut(page: Page) {
  await button(page, "Your account").click();
  await button(page, "Log out").click();
}

export async function expireSession(context: BrowserContext) {
  const [cookie] = await context.cookies();
  await context.addCookies([{ ...cookie, value: "expired" }]);
}

export async function openGarden(page: Page, account: Account) {
  await logIn(page, account);
  await page.getByRole("link", { name: "Balcony" }).click();
  await expect(title(page)).toHaveText("Balcony");
}
