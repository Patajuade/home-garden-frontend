import "server-only";
import { type NextRequest, NextResponse } from "next/server";
import { callApi } from "@/lib/call-api";
import { SESSION_COOKIE } from "@/lib/session";

export async function forward(request: NextRequest, path: string) {
  const answer = await callApi(path, {
    method: request.method,
    body: (await request.text()) || undefined,
    token: request.cookies.get(SESSION_COOKIE)?.value,
  });

  const response = new NextResponse(answer.ok ? answer.body : null, {
    status: answer.status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
  });
  if (answer.status === 401) response.cookies.delete(SESSION_COOKIE);
  return response;
}
