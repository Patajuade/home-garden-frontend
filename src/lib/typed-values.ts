import * as z from "zod";
import { parseNumber } from "@/lib/parse-number";

const areaMessage = "Enter a number above 0, like 2.5";

export function typedText(maxLength: number) {
  return z
    .string()
    .trim()
    .max(maxLength, `Use ${maxLength} characters or fewer`);
}

export function typedName(emptyMessage: string) {
  return typedText(60).min(1, emptyMessage);
}

export function numberBetween(min: number, max: number) {
  const message = `Enter a number from ${min} to ${max}`;
  return z.number(message).min(min, message).max(max, message);
}

export const typedArea = z
  .string()
  .transform(parseNumber)
  .pipe(z.number(areaMessage).positive({ error: areaMessage, abort: true }));
