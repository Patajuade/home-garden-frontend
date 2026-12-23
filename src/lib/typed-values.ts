import * as z from "zod";
import { parseNumber } from "@/lib/parse-number";

const MAX_LENGTH = 60;
const areaMessage = "Enter a number above 0, like 2.5";

export function typedName(emptyMessage: string) {
  return z
    .string()
    .trim()
    .min(1, emptyMessage)
    .max(MAX_LENGTH, `Use ${MAX_LENGTH} characters or fewer`);
}

export const typedArea = z
  .string()
  .transform(parseNumber)
  .pipe(z.number(areaMessage).positive({ error: areaMessage, abort: true }));
