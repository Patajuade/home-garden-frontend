export function getDeletionWarning(plantCount: number) {
  if (plantCount === 0) return "This can't be undone.";
  if (plantCount === 1) {
    return "Its plant will be deleted too. This can't be undone.";
  }
  return `Its ${plantCount} plants will be deleted too. This can't be undone.`;
}
