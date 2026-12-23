import { createServer } from "node:http";
import type {
  CreateGarden,
  Garden,
  LoginRequest,
  TokenResponse,
} from "../src/types/api";

const TOKEN = "token of ";
const passwords = new Map<string, string>();
const gardens: (Garden & { owner: string })[] = [];
const failures: string[] = [];

createServer(async (request, response) => {
  const answer = (status: number, body: object = {}) => {
    response.writeHead(status, { "Content-Type": "application/json" });
    response.end(JSON.stringify(body));
  };

  let text = "";
  for await (const chunk of request) text += chunk;
  const route = `${request.method} ${request.url}`;
  if (route === "GET /ready") return answer(200);

  if (route === "POST /fail-next") {
    failures.push(text);
    return answer(200);
  }

  const shouldFail = (emailAddress: string) => {
    const failure = failures.indexOf(`${route} ${emailAddress}`);
    if (failure !== -1) failures.splice(failure, 1);
    return failure !== -1;
  };

  if (route === "POST /auth/register" || route === "POST /auth/login") {
    const { emailAddress, password, ...others } = JSON.parse(
      text,
    ) as LoginRequest;
    if (Object.keys(others).length > 0) return answer(400);
    if (shouldFail(emailAddress)) return answer(500);

    if (route === "POST /auth/register") {
      if (passwords.has(emailAddress)) return answer(409);
      passwords.set(emailAddress, password);
      return answer(201);
    }

    if (passwords.get(emailAddress) !== password) return answer(401);
    const token: TokenResponse = {
      accessToken: TOKEN + emailAddress,
      expiresIn: 86400,
      tokenType: "Bearer",
    };
    return answer(200, token);
  }

  const owner = request.headers.authorization?.split(TOKEN)[1] ?? "";
  if (!passwords.has(owner)) return answer(401);
  if (shouldFail(owner)) return answer(500);

  if (route === "GET /gardens") {
    return answer(
      200,
      gardens.filter((garden) => garden.owner === owner),
    );
  }

  if (route === "POST /gardens") {
    const now = "2026-12-23 12:00:00";
    const garden = {
      latitude: null,
      longitude: null,
      locationDescription: null,
      ...(JSON.parse(text) as CreateGarden),
      gardenId: gardens.length + 1,
      createdAt: now,
      updatedAt: now,
      owner,
    };
    gardens.push(garden);
    return answer(201, garden);
  }

  answer(404);
}).listen(3003, "127.0.0.1");
