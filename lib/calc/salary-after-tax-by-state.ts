import { paycheck, type Pay } from "./paycheck";
import { states } from "../data/states";
export function compare(
  input: Omit<Pay, "state" | "stateTaxable" | "suppliedTax">,
  sort: "name" | "net" | "tax",
  ascending: boolean,
  entries: Record<string, string> = {},
) {
  return states
    .map(({ data, source }) => {
      const info = { name: data.name, code: data.code, source };
      try {
        const { annual } = paycheck({
          ...input,
          state: data.code,
          stateTaxable: data.incomeTax.type
            ? entries[data.code] || undefined
            : undefined,
          suppliedTax: !data.incomeTax.type
            ? entries[data.code] || undefined
            : undefined,
        });
        return {
          ...info,
          net: annual.net,
          tax: annual.stateTax,
          issue: entries[data.code]
            ? data.incomeTax.type === null
              ? "Uses supplied annual tax."
              : "Uses supplied taxable income."
            : "",
        };
      } catch (error) {
        if (
          !(error instanceof Error) ||
          !/^(State |Enter annual state)/.test(error.message)
        )
          throw error;
        return { ...info, net: null, tax: null, issue: error.message };
      }
    })
    .sort((a, b) => {
      const dir = ascending ? 1 : -1;
      if (sort === "name") return dir * a.name.localeCompare(b.name);
      const x = a[sort],
        y = b[sort];
      return x && y
        ? dir * x.cmp(y)
        : x
          ? -1
          : y
            ? 1
            : a.name.localeCompare(b.name);
    });
}
