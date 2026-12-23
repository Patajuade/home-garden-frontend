import {
  createPlantSchema,
  formatDate,
  getTypedPlant,
} from "@/features/plants/rules/plant";

const typed = {
  plantName: "Pumpkin",
  species: "Cucurbita maxima",
  plantType: "vegetable",
  plantationDate: "2026-05-20",
  surfaceAreaRequired: "2",
  idealHumidityLevel: "70",
};

const mistakes = (changes: object, areaLeft = 10) => {
  const values = { ...typed, ...changes };
  const { error } = createPlantSchema(areaLeft).safeParse(values);
  return error?.issues.map(({ path, message }) => `${path}: ${message}`) ?? [];
};

test("turns what people type into the values of the API", () => {
  expect(createPlantSchema(2).parse(typed)).toEqual({
    plantName: "Pumpkin",
    species: "Cucurbita maxima",
    plantType: "vegetable",
    plantationDate: "2026-05-20T00:00:00Z",
    surfaceAreaRequired: 2,
    idealHumidityLevel: 70,
  });
});

test("asks for every value", () => {
  const empty = {
    plantName: "",
    species: " ",
    plantType: null,
    plantationDate: "",
    surfaceAreaRequired: "",
    idealHumidityLevel: "",
  };

  expect(mistakes(empty)).toEqual([
    "plantName: Enter a name",
    "species: Enter a species",
    "plantType: Choose a type",
    "plantationDate: Enter a date",
    "surfaceAreaRequired: Enter a number above 0, like 2.5",
    "idealHumidityLevel: Enter a number from 0 to 100",
  ]);
});

test.each(["0", "100", "62,5"])("accepts a humidity of %s", (humidity) => {
  expect(mistakes({ idealHumidityLevel: humidity })).toEqual([]);
});

test.each(["-1", "100.1", "wet"])("refuses a humidity of %s", (humidity) => {
  expect(mistakes({ idealHumidityLevel: humidity })).toEqual([
    "idealHumidityLevel: Enter a number from 0 to 100",
  ]);
});

test("refuses a plant that doesn't fit", () => {
  expect(mistakes({ surfaceAreaRequired: "3" }, 2)).toEqual([
    "surfaceAreaRequired: This plant needs 3\u00a0m², but this garden only has 2\u00a0m² left.",
  ]);
});

test("limits the names to 60 characters", () => {
  expect(mistakes({ species: "a".repeat(60) })).toEqual([]);
  expect(mistakes({ species: "a".repeat(61) })).toEqual([
    "species: Use 60 characters or fewer",
  ]);
});

test("writes a date in full", () => {
  expect(formatDate("2026-05-20T00:00:00Z")).toBe("20 May 2026");
});

test("saves the same plant when people change nothing", () => {
  const values = {
    plantName: "Basil",
    species: "Ocimum basilicum",
    plantType: "vegetable" as const,
    plantationDate: "2026-05-12T00:00:00Z",
    surfaceAreaRequired: 0.5,
    idealHumidityLevel: 0,
  };
  const ids = { plantId: 1, gardenId: 1, createdAt: "", updatedAt: "" };

  expect(
    createPlantSchema(1).parse(getTypedPlant({ ...values, ...ids })),
  ).toEqual(values);
});
