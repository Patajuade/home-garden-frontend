import { getAreaMistake } from "@/features/gardens/rules/area";

const plants = [{ surfaceAreaRequired: 0.1 }, { surfaceAreaRequired: 0.2 }];

test.each([
  [0.5, plants],
  [0.3, plants],
  [1, []],
])("a garden can have a total area of %d m²", (totalArea, itsPlants) => {
  expect(getAreaMistake(totalArea, itsPlants)).toBeUndefined();
});

test("a garden can't be smaller than what its plants use", () => {
  expect(getAreaMistake(0.2, plants)).toBe(
    "The plants in this garden already use 0.3\u00a0m².",
  );
});
