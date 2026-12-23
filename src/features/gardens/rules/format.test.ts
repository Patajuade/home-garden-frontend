import { formatCoordinates } from "@/features/gardens/rules/format";

test.each([
  [51.4779, -0.0015, "51.4779, -0.0015"],
  [0, 0, "0, 0"],
  [null, null, null],
])("shows the coordinates %s and %s as %s", (latitude, longitude, expected) => {
  expect(formatCoordinates({ latitude, longitude })).toBe(expected);
});
