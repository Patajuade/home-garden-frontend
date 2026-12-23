export function isFromThisSite(headers: Headers) {
  const site = headers.get("sec-fetch-site");
  if (site) return site === "same-origin";

  const origin = headers.get("origin");
  return URL.parse(origin ?? "")?.host === headers.get("host");
}
