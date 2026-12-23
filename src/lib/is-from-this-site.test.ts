import { isFromThisSite } from "@/lib/is-from-this-site";

const host = "garden.example";

test.each([
  ["a page of the app", { "sec-fetch-site": "same-origin" }, true],
  ["another site", { "sec-fetch-site": "cross-site" }, false],
  ["another subdomain", { "sec-fetch-site": "same-site" }, false],
  ["an address typed by hand", { "sec-fetch-site": "none" }, false],
  ["the app, without HTTPS", { origin: "http://garden.example" }, true],
  ["another site, without HTTPS", { origin: "http://evil.example" }, false],
  ["a hidden origin", { origin: "null" }, false],
  ["something that isn't a browser", {}, false],
])("a request from %s", (_, headers, expected) => {
  expect(isFromThisSite(new Headers({ host, ...headers }))).toBe(expected);
});
