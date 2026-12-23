export class RequestError extends Error {
  constructor(readonly status: number) {
    super(`The server answered ${status}`);
  }
}

export async function send(path: string, data: object) {
  const answer = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!answer.ok) throw new RequestError(answer.status);
}
