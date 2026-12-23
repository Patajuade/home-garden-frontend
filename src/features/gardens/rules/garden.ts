import * as z from "zod";
import { getAreaMistake } from "@/features/gardens/rules/area";
import { parseNumber } from "@/lib/parse-number";
import { typedArea, typedName } from "@/lib/typed-values";
import type { Garden, Plant } from "@/types/api";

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

type PlantArea = Pick<Plant, "surfaceAreaRequired">;

export function createGardenSchema(plants: PlantArea[]) {
  return z
    .object({
      gardenName: typedName("Enter a name"),
      totalSurfaceArea: typedArea.refine(
        (area) => !getAreaMistake(area, plants),
        { error: ({ input }) => getAreaMistake(Number(input), plants) },
      ),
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
}

export function getTypedGarden(garden: Garden) {
  return {
    gardenName: garden.gardenName,
    totalSurfaceArea: String(garden.totalSurfaceArea),
    locationDescription: garden.locationDescription ?? "",
    latitude: String(garden.latitude ?? ""),
    longitude: String(garden.longitude ?? ""),
  };
}
