import { useMutation, useQueryClient } from "@tanstack/react-query";
import { plantsQuery } from "@/features/plants/api/get-plants";
import { paths } from "@/lib/paths";
import { send } from "@/lib/send";
import type { CreatePlant, Plant, UpdatePlant } from "@/types/api";

async function addPlant(plant: CreatePlant): Promise<Plant> {
  const answer = await send(paths.api.plants, plant);
  return answer.json();
}

async function editPlant(plantId: number, plant: UpdatePlant): Promise<Plant> {
  const answer = await send(paths.api.plant(plantId), plant, "PUT");
  return answer.json();
}

export function useSavePlant(gardenId: number, plantId?: number) {
  const queryClient = useQueryClient();
  const { queryKey } = plantsQuery(gardenId);

  return useMutation({
    mutationFn: (plant: CreatePlant) =>
      plantId ? editPlant(plantId, plant) : addPlant(plant),
    onSuccess: (saved) => {
      queryClient.setQueryData(queryKey, (plants) =>
        plantId
          ? plants?.map((one) => (one.plantId === plantId ? saved : one))
          : plants && [...plants, saved],
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });
}
