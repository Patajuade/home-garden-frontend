import type { NextRequest } from "next/server";
import { callApi } from "@/lib/call-api";

export async function POST(request: NextRequest) {
  const answer = await callApi("/auth/register", {
    method: "POST",
    body: await request.text(),
  });
  return new Response(null, { status: answer.status });
}
