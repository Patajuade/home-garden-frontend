import type { Page } from "@playwright/test";
import type { Account } from "./fake-api-client";

export const email = (page: Page) =>
  page.getByRole("textbox", { name: "Email address" });
export const password = (page: Page) =>
  page.getByRole("textbox", { name: "Password", exact: true });
export const message = (page: Page, text: string) =>
  page.getByRole("alert").filter({ hasText: text });

export async function fillIn(page: Page, account: Account) {
  await email(page).fill(account.emailAddress);
  await password(page).fill(account.password);
}

export async function logIn(page: Page, account: Account) {
  await page.goto("/login");
  await fillIn(page, account);
  await page.getByRole("button", { name: "Log in" }).click();
}
