import { gardenSchema } from "@/features/gardens/rules/garden";

const typed = {
  gardenName: "Back garden",
  totalSurfaceArea: "40",
  locationDescription: "",
  latitude: "",
  longitude: "",
};

const mistakes = (changes: Partial<typeof typed>) => {
  const { error } = gardenSchema.safeParse({ ...typed, ...changes });
  return error?.issues.map(({ path, message }) => `${path}: ${message}`) ?? [];
};

test("needs a name and a total area, and nothing else", () => {
  expect(gardenSchema.parse(typed)).toEqual({
    gardenName: "Back garden",
    totalSurfaceArea: 40,
    locationDescription: null,
    latitude: null,
    longitude: null,
  });
});

test("turns what people type into the values of the API", () => {
  const garden = gardenSchema.parse({
    gardenName: " Grandma's plot ",
    totalSurfaceArea: "2,5",
    locationDescription: " Next to the station ",
    latitude: "0",
    longitude: "-0.0015",
  });

  expect(garden).toEqual({
    gardenName: "Grandma's plot",
    totalSurfaceArea: 2.5,
    locationDescription: "Next to the station",
    latitude: 0,
    longitude: -0.0015,
  });
});

test("refuses an empty name", () => {
  expect(mistakes({ gardenName: "  " })).toEqual(["gardenName: Enter a name"]);
});

test.each([
  ["gardenName", 60],
  ["locationDescription", 200],
])("limits %s to %d characters", (field, limit) => {
  expect(mistakes({ [field]: "a".repeat(limit) })).toEqual([]);
  expect(mistakes({ [field]: "a".repeat(limit + 1) })).toEqual([
    `${field}: Use ${limit} characters or fewer`,
  ]);
});

test.each(["", "0", "-1", "big"])("refuses %j as a total area", (area) => {
  expect(mistakes({ totalSurfaceArea: area })).toEqual([
    "totalSurfaceArea: Enter a number above 0, like 2.5",
  ]);
});

test.each([
  ["90", "180", []],
  ["-90", "-180", []],
  ["90.1", "0", ["latitude: Enter a number from -90 to 90"]],
  ["0", "-180.1", ["longitude: Enter a number from -180 to 180"]],
  ["north", "0", ["latitude: Enter a number from -90 to 90"]],
])("checks the coordinates %s, %s", (latitude, longitude, expected) => {
  expect(mistakes({ latitude, longitude })).toEqual(expected);
});

test.each([
  ["latitude", { longitude: "-0.0015" }],
  ["longitude", { latitude: "51.4779" }],
])("asks for the %s when only the other one is there", (missing, changes) => {
  expect(mistakes(changes)).toEqual([
    `${missing}: Fill in both the latitude and the longitude, or neither`,
  ]);
});
