import { queryOptions, useQuery } from "@tanstack/react-query";
import { paths } from "@/lib/paths";
import { request } from "@/lib/send";
import type { Plant } from "@/types/api";

async function getPlants(gardenId: number) {
  const answer = await request(paths.api.gardenPlants(gardenId));
  const plants: Plant[] | null = await answer.json();
  return plants ?? [];
}

export function plantsQuery(gardenId: number) {
  return queryOptions({
    queryKey: ["plants", gardenId],
    queryFn: () => getPlants(gardenId),
  });
}

export function usePlants(gardenId: number) {
  return useQuery(plantsQuery(gardenId));
}
