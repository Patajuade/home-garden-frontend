import { useMutation, useQueryClient } from "@tanstack/react-query";
import { gardensQuery } from "@/features/gardens/api/get-gardens";
import { paths } from "@/lib/paths";
import { send } from "@/lib/send";
import type { CreateGarden, Garden, UpdateGarden } from "@/types/api";

async function addGarden(garden: CreateGarden): Promise<Garden> {
  const answer = await send(paths.api.gardens, garden);
  return answer.json();
}

async function editGarden(
  gardenId: number,
  garden: UpdateGarden,
): Promise<Garden> {
  const answer = await send(paths.api.garden(gardenId), garden, "PUT");
  return answer.json();
}

export function useSaveGarden(gardenId?: number) {
  const queryClient = useQueryClient();
  const { queryKey } = gardensQuery;

  return useMutation({
    mutationFn: (garden: CreateGarden) =>
      gardenId ? editGarden(gardenId, garden) : addGarden(garden),
    onSuccess: (saved) => {
      queryClient.setQueryData(queryKey, (gardens) =>
        gardenId
          ? gardens?.map((one) => (one.gardenId === gardenId ? saved : one))
          : gardens && [...gardens, saved],
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });
}
