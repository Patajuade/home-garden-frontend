import { formatArea, getUsedArea } from "@/lib/area";
import type { Plant } from "@/types/api";

export function getAreaMistake(
  totalArea: number,
  plants: Pick<Plant, "surfaceAreaRequired">[],
) {
  const usedArea = getUsedArea(plants);
  if (totalArea >= usedArea) return undefined;
  return `The plants in this garden already use ${formatArea(usedArea)}.`;
}
