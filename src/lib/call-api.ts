import "server-only";

const API_URL = process.env.API_URL ?? "http://127.0.0.1:3000";
const TIMEOUT_MS = 10_000;

type Options = { method?: string; body?: string; token?: string };

export async function callApi(path: string, options: Options = {}) {
  const { method = "GET", body, token } = options;
  const headers = new Headers();
  if (body) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const signal = AbortSignal.timeout(TIMEOUT_MS);

  try {
    const answer = await fetch(API_URL + path, {
      method,
      body,
      headers,
      signal,
    });
    if (!answer.ok) console.error(`${method} ${path}`, answer.status);
    return answer;
  } catch (error) {
    console.error(`${method} ${path}`, error);
    return new Response(null, { status: signal.aborted ? 504 : 502 });
  }
}
