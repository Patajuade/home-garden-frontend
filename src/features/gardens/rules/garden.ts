import * as z from "zod";
import { getAreaMistake } from "@/features/gardens/rules/area";
import type { PlantArea } from "@/lib/area";
import { parseNumber } from "@/lib/parse-number";
import {
  numberBetween,
  typedArea,
  typedName,
  typedText,
} from "@/lib/typed-values";
import type { Garden } from "@/types/api";

const locationMessage =
  "Fill in both the latitude and the longitude, or neither";

function typedCoordinate(limit: number) {
  return z
    .string()
    .transform((text) => (text.trim() === "" ? null : parseNumber(text)))
    .pipe(numberBetween(-limit, limit).nullable());
}

export function createGardenSchema(plants: PlantArea[]) {
  return z
    .object({
      gardenName: typedName("Enter a name"),
      totalSurfaceArea: typedArea.refine(
        (area) => !getAreaMistake(area, plants),
        { error: ({ input }) => getAreaMistake(Number(input), plants) },
      ),
      locationDescription: typedText(200).transform((text) => text || null),
      latitude: typedCoordinate(90),
      longitude: typedCoordinate(180),
    })
    .refine(
      ({ latitude, longitude }) => latitude !== null || longitude === null,
      { path: ["latitude"], error: locationMessage },
    )
    .refine(
      ({ latitude, longitude }) => longitude !== null || latitude === null,
      { path: ["longitude"], error: locationMessage },
    );
}

export function formatCoordinates({
  latitude,
  longitude,
}: Pick<Garden, "latitude" | "longitude">) {
  if (latitude === null || longitude === null) return null;
  return `${latitude}, ${longitude}`;
}

export function getDeletionWarning(plantCount: number) {
  if (plantCount === 0) return "This can't be undone.";
  if (plantCount === 1) {
    return "Its plant will be deleted too. This can't be undone.";
  }
  return `Its ${plantCount} plants will be deleted too. This can't be undone.`;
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
