import type { NextRequest } from "next/server";
import { forward } from "@/lib/forward";

export function GET(request: NextRequest) {
  return forward(request, "/auth/me");
}
