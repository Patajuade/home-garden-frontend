import { createServer } from "node:http";
import type {
  CreateGarden,
  CreatePlant,
  Garden,
  Plant,
  RegisterRequest,
  TokenResponse,
  UpdateUser,
  User,
} from "../src/types/api";

const TOKEN = "token of ";
const passwords = new Map<string, string>();
const users = new Map<string, User>();
const gardens: (Garden & { owner: string })[] = [];
const plants: Plant[] = [];
const failures: string[] = [];
let lastId = 0;
const now = "2026-12-23 12:00:00";
const noLocation = {
  latitude: null,
  longitude: null,
  locationDescription: null,
};

createServer(async (request, response) => {
  const answer = (status: number, body: object = {}) => {
    response.writeHead(status, { "Content-Type": "application/json" });
    response.end(status === 204 ? undefined : JSON.stringify(body));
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
    const failure = failures.findIndex((expected) => {
      const [method, path, owner] = expected.split(" ");
      return (
        method === request.method &&
        request.url?.startsWith(path) &&
        owner === emailAddress
      );
    });
    if (failure !== -1) failures.splice(failure, 1);
    return failure !== -1;
  };

  if (route === "POST /auth/register" || route === "POST /auth/login") {
    const {
      emailAddress,
      password,
      firstName = null,
      lastName = null,
      ...others
    } = JSON.parse(text) as RegisterRequest;
    if (Object.keys(others).length > 0) return answer(400);
    if (shouldFail(emailAddress)) return answer(500);

    if (route === "POST /auth/register") {
      if (passwords.has(emailAddress)) return answer(409);
      passwords.set(emailAddress, password);
      const user = {
        userId: ++lastId,
        emailAddress,
        firstName,
        lastName,
        age: null,
        createdAt: now,
        updatedAt: now,
      };
      users.set(emailAddress, user);
      return answer(201, user);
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

  if (route === "GET /auth/me") return answer(200, users.get(owner));

  const user = users.get(owner);
  if (user && route === `PUT /users/${user.userId}`) {
    const noDetails = { firstName: null, lastName: null, age: null };
    const changes = JSON.parse(text) as UpdateUser;
    const isTaken = [...users.values()].some(
      (one) => one !== user && one.emailAddress === changes.emailAddress,
    );
    if (isTaken) return answer(409);
    return answer(200, Object.assign(user, noDetails, changes));
  }

  if (route === "GET /gardens") {
    return answer(
      200,
      gardens.filter((garden) => garden.owner === owner),
    );
  }

  if (route === "POST /gardens") {
    const garden = {
      ...noLocation,
      ...(JSON.parse(text) as CreateGarden),
      gardenId: ++lastId,
      createdAt: now,
      updatedAt: now,
      owner,
    };
    gardens.push(garden);
    return answer(201, garden);
  }

  const plantsOf = (gardenId: number) => {
    const garden = gardens.find((one) => one.gardenId === gardenId);
    if (garden?.owner !== owner) return undefined;
    return {
      total: garden.totalSurfaceArea,
      list: plants.filter((plant) => plant.gardenId === gardenId),
    };
  };

  const [, method, gardenPath] =
    route.match(/^(PUT|DELETE) \/gardens\/(\d+)$/) ?? [];
  if (gardenPath) {
    const garden = gardens.find((one) => one.gardenId === Number(gardenPath));
    if (!garden) return answer(404);
    if (garden.owner !== owner) return answer(403);
    if (method === "PUT") {
      const changes = { ...noLocation, ...JSON.parse(text) };
      return answer(200, Object.assign(garden, changes));
    }
    gardens.splice(gardens.indexOf(garden), 1);
    return answer(204);
  }

  const [, listedGarden] = route.match(/^GET \/plants\/garden\/(\d+)$/) ?? [];
  if (listedGarden) {
    const garden = plantsOf(Number(listedGarden));
    return garden ? answer(200, garden.list) : answer(403);
  }

  const [, action, plantPath] =
    route.match(/^(PUT|DELETE) \/plants\/(\d+)$/) ?? [];
  const existing = plants.find((one) => one.plantId === Number(plantPath));
  if (plantPath && !existing) return answer(404);
  if (existing && !plantsOf(existing.gardenId)) return answer(403);

  if (existing && action === "DELETE") {
    plants.splice(plants.indexOf(existing), 1);
    return answer(204);
  }

  if (route === "POST /plants" || existing) {
    const plant = JSON.parse(text) as CreatePlant;
    const garden = plantsOf(plant.gardenId);
    if (!garden) return answer(403);

    let used = plant.surfaceAreaRequired;
    for (const other of garden.list) {
      if (other !== existing) used += other.surfaceAreaRequired;
    }
    const hasTime = plant.plantationDate.includes("T");
    if (used > garden.total || !hasTime) return answer(400);

    if (existing) return answer(200, Object.assign(existing, plant));

    const saved = {
      ...plant,
      plantId: ++lastId,
      createdAt: now,
      updatedAt: now,
    };
    plants.push(saved);
    return answer(201, saved);
  }

  answer(404);
}).listen(3003, "127.0.0.1");
