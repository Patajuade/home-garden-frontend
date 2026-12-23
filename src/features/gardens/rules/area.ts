import { formatArea, getUsedArea, type PlantArea } from "@/lib/area";

export function getAreaMistake(totalArea: number, plants: PlantArea[]) {
  const usedArea = getUsedArea(plants);
  if (totalArea >= usedArea) return undefined;
  return `The plants in this garden already use ${formatArea(usedArea)}.`;
}
