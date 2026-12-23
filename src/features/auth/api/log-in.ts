import { paths } from "@/lib/paths";
import { send } from "@/lib/send";
import type { LoginRequest } from "@/types/api";

export function logIn(values: LoginRequest) {
  return send(paths.api.login, values);
}
