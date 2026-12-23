import { send } from "@/lib/send";
import type { RegisterRequest } from "@/types/api";

export function register(values: RegisterRequest) {
  return send("/api/register", values);
}
