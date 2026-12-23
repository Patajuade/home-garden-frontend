import { useMutation, useQueryClient } from "@tanstack/react-query";
import { gardensQuery } from "@/features/gardens/api/get-gardens";
import { paths } from "@/lib/paths";
import { request } from "@/lib/send";

function deleteGarden(gardenId: number) {
  return request(paths.api.garden(gardenId), { method: "DELETE" });
}

export function useDeleteGarden() {
  const queryClient = useQueryClient();
  const { queryKey } = gardensQuery;

  return useMutation({
    mutationFn: deleteGarden,
    onSuccess: (_answer, gardenId) => {
      queryClient.setQueryData(queryKey, (gardens) =>
        gardens?.filter((garden) => garden.gardenId !== gardenId),
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });
}
