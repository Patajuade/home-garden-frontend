import * as z from "zod";
import { getAreaMistake } from "@/features/plants/rules/area";
import { parseNumber } from "@/lib/parse-number";
import { typedArea, typedName } from "@/lib/typed-values";
import type { Plant, PlantPlantType } from "@/types/api";

export const plantTypes: Record<PlantPlantType, string> = {
  vegetable: "Vegetable",
  fruit: "Fruit",
  flower: "Flower",
};

const humidityMessage = "Enter a number from 0 to 100";

export function createPlantSchema(areaLeft: number) {
  return z.object({
    plantName: typedName("Enter a name"),
    species: typedName("Enter a species"),
    plantType: z.enum(
      Object.keys(plantTypes) as PlantPlantType[],
      "Choose a type",
    ),
    plantationDate: z.iso
      .date("Enter a date")
      .transform((date) => `${date}T00:00:00Z`),
    surfaceAreaRequired: typedArea.refine(
      (area) => !getAreaMistake(area, areaLeft),
      { error: ({ input }) => getAreaMistake(Number(input), areaLeft) },
    ),
    idealHumidityLevel: z
      .string()
      .transform(parseNumber)
      .pipe(
        z
          .number(humidityMessage)
          .min(0, humidityMessage)
          .max(100, humidityMessage),
      ),
  });
}

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "long",
  timeZone: "UTC",
});

export function formatDate(date: string) {
  return dateFormat.format(new Date(date));
}

export function getTypedPlant(plant: Plant) {
  return {
    plantName: plant.plantName,
    species: plant.species,
    plantType: plant.plantType,
    plantationDate: new Date(plant.plantationDate).toISOString().slice(0, 10),
    surfaceAreaRequired: String(plant.surfaceAreaRequired),
    idealHumidityLevel: String(plant.idealHumidityLevel),
  };
}
