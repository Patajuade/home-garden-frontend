import { createServer } from "node:http";
import type { LoginRequest, TokenResponse } from "../src/types/api";

const passwords = new Map<string, string>();
const failures: string[] = [];

createServer(async (request, response) => {
  const answer = (status: number, body: object = {}) => {
    response.writeHead(status, { "Content-Type": "application/json" });
    response.end(JSON.stringify(body));
  };

  let text = "";
  for await (const chunk of request) text += chunk;
  if (request.url === "/ready") return answer(200);

  if (request.url === "/fail-next") {
    failures.push(text);
    return answer(200);
  }

  const { emailAddress, password, ...others } = JSON.parse(
    text,
  ) as LoginRequest;
  if (Object.keys(others).length > 0) return answer(400);

  const failure = failures.indexOf(`${request.url} ${emailAddress}`);
  if (failure !== -1) {
    failures.splice(failure, 1);
    return answer(500);
  }

  if (request.url === "/auth/register") {
    if (passwords.has(emailAddress)) return answer(409);
    passwords.set(emailAddress, password);
    return answer(201);
  }

  if (request.url === "/auth/login") {
    if (passwords.get(emailAddress) !== password) return answer(401);
    const token: TokenResponse = {
      accessToken: `token of ${emailAddress}`,
      expiresIn: 86400,
      tokenType: "Bearer",
    };
    return answer(200, token);
  }

  answer(404);
}).listen(3003, "127.0.0.1");
