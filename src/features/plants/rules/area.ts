import { formatArea, getUsedArea, roundArea } from "@/lib/area";
import type { Plant } from "@/types/api";

type PlantArea = Pick<Plant, "plantId" | "surfaceAreaRequired">;

export function getAreaLeft(
  totalArea: number,
  plants: PlantArea[],
  editedPlantId?: number,
) {
  const others = plants.filter(({ plantId }) => plantId !== editedPlantId);
  return Math.max(0, roundArea(totalArea - getUsedArea(others)));
}

export function getAreaMistake(areaNeeded: number, areaLeft: number) {
  if (areaNeeded <= areaLeft) return undefined;
  return `This plant needs ${formatArea(areaNeeded)}, but this garden only has ${formatArea(areaLeft)} left.`;
}
