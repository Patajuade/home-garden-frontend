import type { NextRequest } from "next/server";
import { forward } from "@/lib/forward";

type Context = RouteContext<"/api/users/[userId]">;

export async function PUT(request: NextRequest, { params }: Context) {
  const { userId } = await params;
  return forward(request, `/users/${Number(userId)}`);
}
