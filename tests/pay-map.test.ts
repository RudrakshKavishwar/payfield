import { test, expect } from "vitest";
import { payMap, tiles, gap } from "../lib/calc/pay-map";
import { usOffer } from "../lib/calc/us-offer";
import { initial } from "../lib/calc/fields";
test("one tile per jurisdiction and the same take-home as the paycheck form", () => {
  const map = payMap("100000")!;
  expect(tiles).toHaveLength(51);
  expect(tiles.map((t) => t.code).sort()).toEqual(Object.keys(map).sort());
  // Compare the same salary, single status and no employee deductions.
  for (const state of ["TX", "CA"]) {
    const offer = usOffer({ ...initial("paycheck"), state, pay: "100000" });
    expect(map[state].net?.eq(offer.parts[0][1])).toBe(true);
  }
  expect(gap(map, "TX", "CA")).toBe(gap(map, "CA", "TX"));
  for (const row of Object.values(map))
    expect(row.shade === -1).toBe(row.net === null);
  expect(payMap("-1")).toBeUndefined();
});
