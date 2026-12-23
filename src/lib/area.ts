type WithArea = { surfaceAreaRequired: number };

export function roundArea(area: number) {
  return Number(area.toFixed(6));
}

export function sumAreas(plants: WithArea[]) {
  return plants.reduce(
    (total, { surfaceAreaRequired }) => total + surfaceAreaRequired,
    0,
  );
}

export function getUsedArea(plants: WithArea[]) {
  return roundArea(sumAreas(plants));
}

export function formatArea(area: number) {
  return `${roundArea(area)}\u00a0m²`;
}
