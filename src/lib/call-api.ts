import "server-only";

const API_URL = process.env.API_URL ?? "http://127.0.0.1:3000";

type Options = { method?: string; body?: string; token?: string };

export async function callApi(path: string, options: Options = {}) {
  const { method, body, token } = options;
  const headers = new Headers();
  if (body) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  try {
    return await fetch(API_URL + path, { method, body, headers });
  } catch {
    return new Response(null, { status: 502 });
  }
}
