import { formatArea, getUsedArea, type PlantArea, roundArea } from "@/lib/area";

type SavedPlant = PlantArea & { plantId: number };

export function getAreaLeft(
  totalArea: number,
  plants: SavedPlant[],
  editedPlantId?: number,
) {
  const others = plants.filter(({ plantId }) => plantId !== editedPlantId);
  return Math.max(0, roundArea(totalArea - getUsedArea(others)));
}

export function formatAreaUse(totalArea: number, plants: SavedPlant[]) {
  const used = formatArea(getUsedArea(plants));
  const left = formatArea(getAreaLeft(totalArea, plants));
  return `${used} used, ${left} left`;
}

export function getAreaMistake(areaNeeded: number, areaLeft: number) {
  if (areaNeeded <= areaLeft) return undefined;
  return `This plant needs ${formatArea(areaNeeded)}, but this garden only has ${formatArea(areaLeft)} left.`;
}
