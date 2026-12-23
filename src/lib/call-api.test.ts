import { callApi } from "@/lib/call-api";

const fetchMock = jest.spyOn(globalThis, "fetch");

test("adds the token to the request", async () => {
  fetchMock.mockResolvedValue(new Response("[]"));

  await callApi("/gardens", { token: "abc" });

  const [, options] = fetchMock.mock.calls[0];
  expect(new Headers(options?.headers).get("Authorization")).toBe("Bearer abc");
});

test("answers 502 when the API can't be reached", async () => {
  fetchMock.mockRejectedValue(new TypeError("fetch failed"));

  const answer = await callApi("/gardens");

  expect(answer.status).toBe(502);
});
