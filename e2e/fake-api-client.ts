import { randomUUID } from "node:crypto";

const FAKE_API = "http://127.0.0.1:3003";

async function post(path: string, body: string, token?: string) {
  const answer = await fetch(FAKE_API + path, {
    method: "POST",
    body,
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!answer.ok) throw new Error(`The fake API answered ${answer.status}`);
}

export function newAccount() {
  return {
    emailAddress: `${randomUUID()}@example.com`,
    password: "tomatoes like the sun",
  };
}

export type Account = ReturnType<typeof newAccount>;

export async function existingAccount() {
  const account = newAccount();
  await post("/auth/register", JSON.stringify(account));
  return account;
}

export async function accountWithGarden(gardenName: string, totalArea = 40) {
  const account = await existingAccount();
  const garden = { gardenName, totalSurfaceArea: totalArea };
  const token = `token of ${account.emailAddress}`;
  await post("/gardens", JSON.stringify(garden), token);
  return account;
}

export function failNext(request: string, account: Account) {
  return post("/fail-next", `${request} ${account.emailAddress}`);
}
