import { formatArea, getUsedArea, roundArea, sumAreas } from "@/lib/area";
import type { Plant } from "@/types/api";

type PlantArea = Pick<Plant, "plantId" | "surfaceAreaRequired">;

function withoutPlant(plants: PlantArea[], editedPlantId?: number) {
  return plants.filter(({ plantId }) => plantId !== editedPlantId);
}

export function getAreaLeft(
  totalArea: number,
  plants: PlantArea[],
  editedPlantId?: number,
) {
  const others = withoutPlant(plants, editedPlantId);
  return Math.max(0, roundArea(totalArea - getUsedArea(others)));
}

export function getAreaMistake(areaNeeded: number, areaLeft: number) {
  if (areaNeeded <= areaLeft) return undefined;
  return `This plant needs ${formatArea(areaNeeded)}, but this garden only has ${formatArea(areaLeft)} left.`;
}

export function getAreaToSend(
  areaNeeded: number,
  totalArea: number,
  plants: PlantArea[],
  editedPlantId?: number,
) {
  const others = withoutPlant(plants, editedPlantId);
  return Math.min(areaNeeded, totalArea - sumAreas(others));
}
