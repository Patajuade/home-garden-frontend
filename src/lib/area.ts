import type { Plant } from "@/types/api";

export type PlantArea = Pick<Plant, "surfaceAreaRequired">;

export function roundArea(area: number) {
  return Number(area.toFixed(6));
}

export function getUsedArea(plants: PlantArea[]) {
  const sum = plants.reduce(
    (total, { surfaceAreaRequired }) => total + surfaceAreaRequired,
    0,
  );
  return roundArea(sum);
}

export function formatArea(area: number) {
  return `${area}\u00a0m²`;
}
