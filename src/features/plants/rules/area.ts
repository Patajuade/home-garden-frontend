import { formatArea, getUsedArea, type PlantArea, roundArea } from "@/lib/area";

export function getAreaLeft(
  totalArea: number,
  plants: (PlantArea & { plantId: number })[],
  editedPlantId?: number,
) {
  const others = plants.filter(({ plantId }) => plantId !== editedPlantId);
  return Math.max(0, roundArea(totalArea - getUsedArea(others)));
}

export function getAreaMistake(areaNeeded: number, areaLeft: number) {
  if (areaNeeded <= areaLeft) return undefined;
  return `This plant needs ${formatArea(areaNeeded)}, but this garden only has ${formatArea(areaLeft)} left.`;
}
