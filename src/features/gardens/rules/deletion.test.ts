import { getDeletionWarning } from "@/features/gardens/rules/deletion";

test.each([
  [0, "This can't be undone."],
  [1, "Its plant will be deleted too. This can't be undone."],
  [3, "Its 3 plants will be deleted too. This can't be undone."],
  [undefined, "Its plants will be deleted too. This can't be undone."],
])("deleting a garden with %s plants", (plantCount, warning) => {
  expect(getDeletionWarning(plantCount)).toBe(warning);
});
