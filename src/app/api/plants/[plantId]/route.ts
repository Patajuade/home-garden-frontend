import type { NextRequest } from "next/server";
import { forward } from "@/lib/forward";

type Context = RouteContext<"/api/plants/[plantId]">;

export async function PUT(request: NextRequest, { params }: Context) {
  const { plantId } = await params;
  return forward(request, `/plants/${Number(plantId)}`);
}

export async function DELETE(request: NextRequest, { params }: Context) {
  const { plantId } = await params;
  return forward(request, `/plants/${Number(plantId)}`);
}
