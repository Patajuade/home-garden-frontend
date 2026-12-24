import { queryOptions, useQuery } from "@tanstack/react-query";
import { paths } from "@/lib/paths";
import { request } from "@/lib/send";
import type { User } from "@/types/api";

async function getUser() {
  const answer = await request(paths.api.me);
  const user: User = await answer.json();
  return user;
}

export const userQuery = queryOptions({
  queryKey: ["user"],
  queryFn: getUser,
});

export function useUser() {
  return useQuery(userQuery);
}
