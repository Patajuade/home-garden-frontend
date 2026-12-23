import { useMutation, useQueryClient } from "@tanstack/react-query";
import { gardensQuery } from "@/features/gardens/api/get-gardens";
import { paths } from "@/lib/paths";
import { send } from "@/lib/send";
import type { CreateGarden, Garden } from "@/types/api";

async function addGarden(garden: CreateGarden): Promise<Garden> {
  const answer = await send(paths.api.gardens, garden);
  return answer.json();
}

export function useAddGarden() {
  const queryClient = useQueryClient();
  const { queryKey } = gardensQuery;

  return useMutation({
    mutationFn: addGarden,
    onSuccess: (garden) => {
      queryClient.setQueryData(
        queryKey,
        (gardens) => gardens && [...gardens, garden],
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });
}
