import { send } from "@/lib/send";
import type { LoginRequest } from "@/types/api";

export function logIn(values: LoginRequest) {
  return send("/api/login", values);
}
