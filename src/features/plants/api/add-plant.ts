import { useMutation, useQueryClient } from "@tanstack/react-query";
import { plantsQuery } from "@/features/plants/api/get-plants";
import { paths } from "@/lib/paths";
import { send } from "@/lib/send";
import type { CreatePlant, Plant } from "@/types/api";

async function addPlant(plant: CreatePlant): Promise<Plant> {
  const answer = await send(paths.api.plants, plant);
  return answer.json();
}

export function useAddPlant(gardenId: number) {
  const queryClient = useQueryClient();
  const { queryKey } = plantsQuery(gardenId);

  return useMutation({
    mutationFn: addPlant,
    onSuccess: (plant) => {
      queryClient.setQueryData(
        queryKey,
        (plants) => plants && [...plants, plant],
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });
}
