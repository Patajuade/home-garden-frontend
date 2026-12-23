import { type NextRequest, NextResponse } from "next/server";
import { callApi } from "@/lib/call-api";
import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/session";
import type { TokenResponse } from "@/types/api";

export async function POST(request: NextRequest) {
  const answer = await callApi("/auth/login", {
    method: "POST",
    body: await request.text(),
  });
  if (!answer.ok) return new Response(null, { status: answer.status });

  const { accessToken, expiresIn }: TokenResponse = await answer.json();
  const response = new NextResponse(null, { status: 204 });
  response.cookies.set(
    SESSION_COOKIE,
    accessToken,
    sessionCookieOptions(expiresIn),
  );
  return response;
}
