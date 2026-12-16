import { it, expect } from "vitest";
import { fixed } from "../../lib/calc/money";
import { living } from "../../lib/calc/cost-of-living";
// BEA MARPP 2025. Austin 97.344 x 1000 maps to Denver 105.158 x 1000.
it("scales by the destination index", () => {
  const r = living(
    97344,
    "austin-round-rock-san-marcos-tx",
    "denver-aurora-centennial-co",
  );
  expect(fixed(r.salary)).toBe("105158.00");
  expect(r.categories).toHaveLength(4);
  expect(() => living(1, "x", "y")).toThrow();
});
