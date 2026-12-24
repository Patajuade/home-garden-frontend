import { randomUUID } from "node:crypto";

export const FAKE_API = "http://127.0.0.1:3003";

async function post(path: string, body: string, headers?: HeadersInit) {
  const answer = await fetch(FAKE_API + path, {
    method: "POST",
    body,
    headers,
  });
  if (!answer.ok) throw new Error(`The fake API answered ${answer.status}`);
  return answer.json();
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

export async function accountWithGarden(
  gardenName: string,
  totalArea = 40,
  plants: { plantName: string; surfaceAreaRequired: number }[] = [],
) {
  const account = await existingAccount();
  const garden = { gardenName, totalSurfaceArea: totalArea };
  const headers = { Authorization: `Bearer token of ${account.emailAddress}` };
  const { gardenId } = await post("/gardens", JSON.stringify(garden), headers);
  for (const plant of plants) {
    const others = {
      gardenId,
      species: "Ocimum basilicum",
      plantType: "vegetable",
      plantationDate: "2026-05-12T00:00:00Z",
      idealHumidityLevel: 60,
    };
    await post("/plants", JSON.stringify({ ...others, ...plant }), headers);
  }
  return account;
}

export function failNext(request: string, account: Account) {
  return post("/fail-next", `${request} ${account.emailAddress}`);
}
