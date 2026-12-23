import type { NextRequest } from "next/server";
import { forward } from "@/lib/forward";

export async function GET(
  request: NextRequest,
  { params }: RouteContext<"/api/gardens/[gardenId]/plants">,
) {
  const { gardenId } = await params;
  return forward(request, `/plants/garden/${Number(gardenId)}`);
}
