import { callApi } from "@/lib/call-api";

const fetchMock = jest.spyOn(globalThis, "fetch");
const log = jest.spyOn(console, "error").mockImplementation();

test("adds the token to the request", async () => {
  fetchMock.mockResolvedValue(new Response("[]"));

  await callApi("/gardens", { token: "abc" });

  const [, options] = fetchMock.mock.calls[0];
  expect(new Headers(options?.headers).get("Authorization")).toBe("Bearer abc");
});

test("logs a failure without the password or the token", async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 500 }));

  await callApi("/auth/login", {
    method: "POST",
    body: '{"password":"tomatoes like the sun"}',
    token: "abc",
  });

  expect(log.mock.lastCall).toEqual(["POST /auth/login", 500]);
});

test("answers 502 when the API can't be reached", async () => {
  const error = new TypeError("fetch failed");
  fetchMock.mockRejectedValue(error);

  const answer = await callApi("/gardens");

  expect(answer.status).toBe(502);
  expect(log.mock.lastCall).toEqual(["GET /gardens", error]);
});

test("answers 502 when the API takes too long", async () => {
  jest.spyOn(AbortSignal, "timeout").mockReturnValue(AbortSignal.abort());
  fetchMock.mockImplementation(async (_, options) => {
    options?.signal?.throwIfAborted();
    return new Response("[]");
  });

  const answer = await callApi("/gardens");

  expect(answer.status).toBe(502);
});
