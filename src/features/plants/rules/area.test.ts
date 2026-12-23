import {
  getAreaLeft,
  getAreaMistake,
  getAreaToSend,
} from "@/features/plants/rules/area";
import { formatArea } from "@/lib/area";

const basil = { plantId: 1, surfaceAreaRequired: 1 };
const tomato = { plantId: 2, surfaceAreaRequired: 2.5 };

describe("the area left in a garden", () => {
  test("is the whole garden when there are no plants", () => {
    expect(getAreaLeft(10, [])).toBe(10);
  });

  test("is what the plants don't use", () => {
    expect(getAreaLeft(10, [basil, tomato])).toBe(6.5);
  });

  test("doesn't count the plant that people edit", () => {
    expect(getAreaLeft(10, [basil, tomato], tomato.plantId)).toBe(9);
  });

  test("is right with decimals", () => {
    const plants = [
      { plantId: 1, surfaceAreaRequired: 0.1 },
      { plantId: 2, surfaceAreaRequired: 0.2 },
    ];

    expect(getAreaLeft(0.4, plants)).toBe(0.1);
    expect(getAreaLeft(0.3, plants)).toBe(0);
  });

  test("is never below 0", () => {
    expect(getAreaLeft(2, [tomato])).toBe(0);
  });
});

describe("a plant", () => {
  test.each([
    [2, 3],
    [3, 3],
    [0.2, getAreaLeft(0.3, [{ plantId: 1, surfaceAreaRequired: 0.1 }])],
  ])("that needs %d m² fits in %d m²", (areaNeeded, areaLeft) => {
    expect(getAreaMistake(areaNeeded, areaLeft)).toBeUndefined();
  });

  test("that doesn't fit gives both areas", () => {
    expect(getAreaMistake(3, 2)).toBe(
      "This plant needs 3\u00a0m², but this garden only has 2\u00a0m² left.",
    );
  });

  test("can grow when people edit it, up to the area left", () => {
    const areaLeft = getAreaLeft(4, [basil, tomato], tomato.plantId);

    expect(getAreaMistake(3, areaLeft)).toBeUndefined();
    expect(getAreaMistake(3.1, areaLeft)).toBe(
      "This plant needs 3.1\u00a0m², but this garden only has 3\u00a0m² left.",
    );
  });
});

describe("the area sent to the API", () => {
  const planted = [{ plantId: 1, surfaceAreaRequired: 0.1 }];

  test("is what people typed when there is space", () => {
    expect(getAreaToSend(0.2, 1, planted)).toBe(0.2);
  });

  test("never goes over the total area, even without rounding", () => {
    const area = getAreaToSend(0.2, 0.3, planted);

    expect(0.1 + 0.2).toBeGreaterThan(0.3);
    expect(0.1 + area).toBeLessThanOrEqual(0.3);
    expect(formatArea(area)).toBe("0.2\u00a0m²");
  });
});
