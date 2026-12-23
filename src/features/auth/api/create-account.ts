import { paths } from "@/lib/paths";
import { send } from "@/lib/send";
import type { RegisterRequest } from "@/types/api";

export function createAccount(values: RegisterRequest) {
  return send(paths.api.register, values);
}
