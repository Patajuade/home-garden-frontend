import type { NextRequest } from "next/server";
import { forward } from "@/lib/forward";

export function GET(request: NextRequest) {
  return forward(request, "/gardens");
}

export function POST(request: NextRequest) {
  return forward(request, "/gardens");
}
