import { queryOptions, useQuery } from "@tanstack/react-query";
import { paths } from "@/lib/paths";
import { request } from "@/lib/send";
import type { Garden } from "@/types/api";

async function getGardens(): Promise<Garden[]> {
  const answer = await request(paths.api.gardens);
  return answer.json();
}

export const gardensQuery = queryOptions({
  queryKey: ["gardens"],
  queryFn: getGardens,
});

export function useGardens() {
  return useQuery(gardensQuery);
}

export function useGarden(gardenId: number) {
  return useQuery({
    ...gardensQuery,
    select: (gardens) =>
      gardens.find((garden) => garden.gardenId === gardenId) ?? null,
  });
}
