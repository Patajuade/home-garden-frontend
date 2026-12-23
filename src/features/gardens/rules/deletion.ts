export function getDeletionWarning(plantCount?: number) {
  if (plantCount === 0) return "This can't be undone.";
  if (plantCount === 1) {
    return "Its plant will be deleted too. This can't be undone.";
  }
  const plants = plantCount ? `${plantCount} plants` : "plants";
  return `Its ${plants} will be deleted too. This can't be undone.`;
}
