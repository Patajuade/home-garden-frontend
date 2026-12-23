export class RequestError extends Error {
  constructor(readonly status: number) {
    super(`The server answered ${status}`);
  }
}

export async function request(path: string, options?: RequestInit) {
  const answer = await fetch(path, options);
  if (!answer.ok) throw new RequestError(answer.status);
  return answer;
}

export function send(path: string, data: object, method = "POST") {
  return request(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}
