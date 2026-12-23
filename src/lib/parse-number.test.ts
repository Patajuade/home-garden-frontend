import { parseNumber } from "@/lib/parse-number";

test.each([
  ["40", 40],
  ["2.5", 2.5],
  ["2,5", 2.5],
  [" 40 ", 40],
  ["-0.0015", -0.0015],
  ["", NaN],
  ["2.5 m²", NaN],
  ["1,000.5", NaN],
  ["1e3", NaN],
])("reads %j as %d", (text, expected) => {
  expect(parseNumber(text)).toBe(expected);
});
