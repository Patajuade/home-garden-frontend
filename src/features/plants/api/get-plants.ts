import { queryOptions, useQuery } from "@tanstack/react-query";
import { paths } from "@/lib/paths";
import { request } from "@/lib/send";
import type { Plant } from "@/types/api";

async function getPlants(gardenId: number): Promise<Plant[]> {
  const answer = await request(paths.api.gardenPlants(gardenId));
  return answer.json();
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

export function usePlant(gardenId: number, plantId: number) {
  return useQuery({
    ...plantsQuery(gardenId),
    select: (plants) =>
      plants.find((plant) => plant.plantId === plantId) ?? null,
  });
}
