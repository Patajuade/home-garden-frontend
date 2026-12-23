import { type NextRequest, NextResponse } from "next/server";
import { isFromThisSite } from "@/lib/is-from-this-site";
import { paths } from "@/lib/paths";
import { SESSION_COOKIE } from "@/lib/session";

const LOGGED_OUT_PAGES = [paths.login, paths.register];

export function proxy(request: NextRequest) {
  const { method, headers, nextUrl, cookies } = request;

  if (!["GET", "HEAD"].includes(method) && !isFromThisSite(headers)) {
    return new Response(null, { status: 403 });
  }

  if (nextUrl.pathname.startsWith("/api/")) return NextResponse.next();

  const isLoggedIn = cookies.has(SESSION_COOKIE);
  const isLoggedOutPage = LOGGED_OUT_PAGES.includes(nextUrl.pathname);
  if (!isLoggedIn && !isLoggedOutPage) {
    return NextResponse.redirect(new URL(paths.login, request.url));
  }
  if (isLoggedIn && isLoggedOutPage) {
    return NextResponse.redirect(new URL(paths.gardens, request.url));
  }

  const response = NextResponse.next();
  if (isLoggedIn) response.headers.set("Cache-Control", "no-store");
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|icon.svg).*)"],
};
