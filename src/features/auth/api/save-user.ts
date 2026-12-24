import { useMutation, useQueryClient } from "@tanstack/react-query";
import { userQuery } from "@/features/auth/api/get-user";
import { paths } from "@/lib/paths";
import { send } from "@/lib/send";
import type { UpdateUser, User } from "@/types/api";

async function editUser(userId: number, values: UpdateUser): Promise<User> {
  const answer = await send(paths.api.user(userId), values, "PUT");
  return answer.json();
}

export function useSaveUser(userId: number) {
  const queryClient = useQueryClient();
  const { queryKey } = userQuery;

  return useMutation({
    mutationFn: (values: UpdateUser) => editUser(userId, values),
    onSuccess: (saved) => {
      queryClient.setQueryData(queryKey, saved);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });
}
