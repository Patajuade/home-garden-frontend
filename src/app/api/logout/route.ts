import { NextResponse } from "next/server";
import { paths } from "@/lib/paths";
import { SESSION_COOKIE } from "@/lib/session";

export function POST() {
  const response = new NextResponse(null, {
    status: 303,
    headers: { Location: paths.login },
  });
  response.cookies.delete(SESSION_COOKIE);
  return response;
}
