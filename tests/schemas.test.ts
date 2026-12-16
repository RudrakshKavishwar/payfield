import nm from "../data/states/nm.json";
import { expect, it } from "vitest";
import { validate, schemas } from "../lib/data/schemas";
import federal from "../data/federal.json";
import fica from "../data/fica.json";
it.each([
  ["federal.json", federal],
  ["fica.json", fica],
] as const)("parses %s", (file, value) =>
  expect(validate(file, value)).toEqual(value),
);
it.each([
  { taxYear: 2025 },
  { verified: "true" },
  { source: "https://irs.gov.example" },
  { retrievedAt: "2026-02-30" },
])("rejects invalid provenance %j", (change) =>
  expect(() => schemas.federal.parse({ ...federal, ...change })).toThrow(),
);
it.each([{ from: 1 }, { to: null }, { rate: 2 }, { to: 0 }])(
  "rejects invalid bracket %j",
  (change) => {
    const copy = structuredClone(federal);
    Object.assign(copy.data.brackets.single[0], change);
    expect(() => schemas.federal.parse(copy)).toThrow();
  },
);
it("rejects an unknown data file", () =>
  expect(() => validate("other.json", fica)).toThrow());
it("rejects negative wages", () =>
  expect(() =>
    schemas.fica.parse({ ...fica, data: { ...fica.data, wageBase: -1 } }),
  ).toThrow());

it("rejects inverted exemption limits, missing per-person amounts and invalid dependent deductions", () => {
  const copy = structuredClone(nm);
  const t = copy.data.incomeTax;
  for (const patch of [
    { personalExemption: null },
    {
      exemptionReduction: {
        ...t.exemptionReduction,
        single: { ...t.exemptionReduction.single, end: 0 },
      },
    },
    { additionalDependents: { ...t.additionalDependents, skip: -1 } },
    { base: "wages" },
  ]) {
    expect(
      schemas.states.safeParse({
        ...copy,
        data: { ...copy.data, incomeTax: { ...t, ...patch } },
      }).success,
    ).toBe(false);
  }
});
