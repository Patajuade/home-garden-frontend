import type { NextRequest } from "next/server";
import { forward } from "@/lib/forward";

type Context = RouteContext<"/api/gardens/[gardenId]">;

export async function PUT(request: NextRequest, { params }: Context) {
  const { gardenId } = await params;
  return forward(request, `/gardens/${Number(gardenId)}`);
}

export async function DELETE(request: NextRequest, { params }: Context) {
  const { gardenId } = await params;
  return forward(request, `/gardens/${Number(gardenId)}`);
}
