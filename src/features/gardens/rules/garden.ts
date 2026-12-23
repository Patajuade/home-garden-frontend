import * as z from "zod";
import { parseNumber } from "@/lib/parse-number";

const areaMessage = "Enter a number above 0, like 2.5";
const locationMessage =
  "Fill in both the latitude and the longitude, or neither";

const coordinate = (limit: number) => {
  const message = `Enter a number from -${limit} to ${limit}`;
  return z
    .string()
    .transform((text) => (text.trim() === "" ? null : parseNumber(text)))
    .pipe(
      z.number(message).min(-limit, message).max(limit, message).nullable(),
    );
};

export const gardenSchema = z
  .object({
    gardenName: z
      .string()
      .trim()
      .min(1, "Enter a name")
      .max(60, "Use 60 characters or fewer"),
    totalSurfaceArea: z
      .string()
      .transform(parseNumber)
      .pipe(z.number(areaMessage).positive(areaMessage)),
    locationDescription: z
      .string()
      .trim()
      .max(200, "Use 200 characters or fewer")
      .transform((text) => text || null),
    latitude: coordinate(90),
    longitude: coordinate(180),
  })
  .refine(
    ({ latitude, longitude }) => latitude !== null || longitude === null,
    {
      path: ["latitude"],
      message: locationMessage,
    },
  )
  .refine(
    ({ latitude, longitude }) => longitude !== null || latitude === null,
    {
      path: ["longitude"],
      message: locationMessage,
    },
  );
