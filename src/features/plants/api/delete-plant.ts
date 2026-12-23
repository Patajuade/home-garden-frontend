import { useMutation, useQueryClient } from "@tanstack/react-query";
import { plantsQuery } from "@/features/plants/api/get-plants";
import { paths } from "@/lib/paths";
import { request } from "@/lib/send";

function deletePlant(plantId: number) {
  return request(paths.api.plant(plantId), { method: "DELETE" });
}

export function useDeletePlant(gardenId: number) {
  const queryClient = useQueryClient();
  const { queryKey } = plantsQuery(gardenId);

  return useMutation({
    mutationFn: deletePlant,
    onSuccess: (_answer, plantId) => {
      queryClient.setQueryData(queryKey, (plants) =>
        plants?.filter((plant) => plant.plantId !== plantId),
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });
}
