"use client";
import { ResultTools } from "./ResultTools";
import { Assumptions } from "./Assumptions";
import { ExplainResult } from "./ExplainResult";
import { PayInsights } from "./PayInsights";
import { usOffer } from "@/lib/calc/us-offer";
import { Prepayment } from "./Prepayment";
import { CountryResults } from "./CountryResults";
import { Fragment, useState, useSyncExternalStore } from "react";
import type { Slug } from "@/lib/tools";
import {
  visible,
  worksheets,
  invalid,
  initial,
  debts,
  debtFields,
  type Values,
  type Field,
} from "@/lib/calc/fields";
import { calculate, type Result } from "@/lib/calc/results";
import { states } from "@/lib/data/states";
function InputField({
  field,
  value,
  change,
}: {
  field: Field;
  value: string;
  change: (s: string) => void;
}) {
  const bad = (!field.optional || !!value) && invalid(field, value);
  return (
    <label>
      {field.label}
      {field.options ? (
        <select value={value} onChange={(e) => change(e.target.value)}>
          {Object.entries(field.options).map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      ) : (
        <input
          required={!field.optional}
          aria-invalid={bad}
          type={field.month ? "month" : "text"}
          inputMode={field.month ? undefined : "decimal"}
          value={value}
          onChange={(e) => change(e.target.value)}
        />
      )}
      {bad && (
        <span className="error">
          {field.month
            ? "Choose a month."
            : "Enter a nonnegative number without commas."}
        </span>
      )}
    </label>
  );
}
function ResultCard({ result }: { result: Result }) {
  const t = result.table;
  const [expanded, setExpanded] = useState(false);
  return (
    <>
      {result.comparison ? (
        <CountryResults data={result.comparison} />
      ) : (
        <div className="results" aria-live="polite">
          <dl>
            {Object.entries(result.metrics).map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
      {result.note && <p className="note">{result.note}</p>}
      {result.source && <a href={result.source}>State tax reference ↗</a>}
      {t && (
        <details
          className="breakdown"
          open={!t.collapse || expanded}
          onToggle={(e) => {
            if (t.collapse) setExpanded(e.currentTarget.open);
          }}
        >
          <summary>{t.caption}</summary>
          {(!t.collapse || expanded) && (
            <div
              className="scroller"
              tabIndex={0}
              role="region"
              aria-label={t.caption}
            >
              <table>
                <thead>
                  <tr>
                    {t.headers.map((h) => (
                      <th scope="col" key={h}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(t.deferredRows?.() ?? t.rows).map(
                    ([label, ...cells], i) => (
                      <tr key={label}>
                        <th scope="row">
                          {t.links ? <a href={t.links[i]}>{label} ↗</a> : label}
                        </th>
                        {cells.map((c, j) => (
                          <td key={t.headers[j + 1]}>{c}</td>
                        ))}
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
          )}
        </details>
      )}
    </>
  );
}
const examples: Record<string, { slug: Slug; fields: Values; note: string }> = {
  salary: {
    slug: "paycheck",
    fields: { pay: "100000", state: "TX" },
    note: "Example for a single filer in Texas. Change the state to match yours.",
  },
  hourly: {
    slug: "salary-hourly",
    fields: { basis: "hourly", pay: "35", hours: "40", weeks: "52" },
    note: "Example with 40 hours a week and 52 paid weeks.",
  },
  house: {
    slug: "mortgage",
    fields: { price: "350000", down: "70000", insurance: "1500", tax: "1" },
    note: "Sample costs only. Change the price, rate, taxes and insurance until the monthly payment fits your budget. This does not determine loan eligibility.",
  },
  match: {
    slug: "retirement-401k",
    fields: { share: "6", match: "50", cap: "6" },
    note: "Example match of 50% up to 6% of salary. Compare different contribution rates with your actual plan.",
  },
};
function subscribe(refresh: () => void) {
  window.addEventListener("popstate", refresh);
  return () => window.removeEventListener("popstate", refresh);
}
export function USCalculator({
  slug,
  defaults,
}: {
  slug: Slug;
  defaults?: Values;
}) {
  const key = useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(location.search).get("example") ?? "",
    () => "",
  );
  const example =
    examples[key]?.slug === slug && !defaults ? examples[key] : undefined;
  return (
    <CalculatorForm
      key={key}
      slug={slug}
      defaults={defaults ?? example?.fields}
      note={example?.note}
    />
  );
}
function CalculatorForm({
  note,
  slug,
  defaults,
}: {
  slug: Slug;
  defaults?: Values;
  note?: string;
}) {
  const [v, set] = useState<Values>(() => ({ ...initial(slug), ...defaults }));
  const [list, update] = useState<Values[]>(debts);
  let result: Result | undefined,
    error = "";
  try {
    result = calculate(slug, v, list);
  } catch (e) {
    error = e instanceof Error ? e.message : "Review inputs.";
  }
  const state = states.find((x) => x.data.code === v.state);
  return (
    <div className="workspace">
      <section id="pay-inputs" className="inputs">
        {note && <p className="note">{note}</p>}
        {(slug === "paycheck" || slug === "salary-after-tax-by-state") && (
          <p className="mb-4 text-sm font-semibold">For US taxpayers</p>
        )}
        {(slug === "paycheck" || slug === "india-vs-us-salary") &&
          state &&
          state.data.confidence !== "complete" && (
            <p className="note" role="status">
              {state.data.name} — Estimate. Final {state.taxYear} figures not
              yet published/verified
            </p>
          )}
        {slug === "salary-after-tax-by-state" &&
          states.some((s) => s.data.confidence !== "complete") && (
            <p className="note">
              Estimate. Final {states[0].taxYear} figures not yet
              published/verified for{" "}
              {states
                .filter((s) => s.data.confidence !== "complete")
                .map((s) => s.data.name)
                .join(", ")}
              .
            </p>
          )}
        <div className="flex justify-between items-center">
          <h2>Your inputs</h2>
          <button
            type="button"
            onClick={() => {
              set({ ...initial(slug), ...defaults });
              update(debts);
            }}
          >
            Reset
          </button>
        </div>
        <div className="fieldgrid">
          {visible(slug, v).map((x) => (
            <Fragment key={x.id}>
              {slug === "india-vs-us-salary" &&
                ["ctc", "pay", "indiaBudget"].includes(x.id) && (
                  <div className="country-heading">
                    <h3>
                      {x.id === "ctc"
                        ? "India offer"
                        : x.id === "pay"
                          ? "US offer"
                          : "Monthly cost of living"}
                    </h3>
                    {x.id === "indiaBudget" && (
                      <p>
                        Enter comparable local budgets, including rent,
                        transport, healthcare and food. Avoid counting payroll
                        deductions twice.
                      </p>
                    )}
                  </div>
                )}
              <InputField
                field={x}
                key={x.id}
                value={v[x.id]}
                change={(s) =>
                  set({
                    ...v,
                    [x.id]: s,
                    ...(x.id === "region" ? { pt: "" } : {}),
                    ...(x.id === "basis"
                      ? { pay: s === "salary" ? "75000" : "30" }
                      : {}),
                    ...(x.id === "unit" ? { retirement: "0" } : {}),
                    ...([
                      "state",
                      "pay",
                      "status",
                      "basis",
                      "retirement",
                      "unit",
                      "health",
                      "frequency",
                      "hours",
                      "other",
                    ].includes(x.id)
                      ? {
                          stateTaxable: "",
                          suppliedTax: "",
                          ...Object.fromEntries(
                            worksheets(v.status).map((item) => [item.id, ""]),
                          ),
                        }
                      : {}),
                  })
                }
              />
            </Fragment>
          ))}
        </div>
        {slug === "salary-after-tax-by-state" &&
          worksheets(v.status).length > 0 && (
            <details>
              <summary>Complete missing states from worksheets</summary>
              <p className="scope">
                Optional annual amounts for this salary and filing status. Use
                state taxable income where a rate is available, or the tax
                itself where the schedule is missing. Changing salary or status
                clears these amounts.
              </p>
              <div className="fieldgrid">
                {worksheets(v.status).map((x) => (
                  <InputField
                    key={x.id}
                    field={{ ...x, optional: true }}
                    value={v[x.id] ?? ""}
                    change={(s) => set({ ...v, [x.id]: s })}
                  />
                ))}
              </div>
            </details>
          )}
        {slug === "debt-payoff" && (
          <>
            {list.map((item, i) => (
              <fieldset key={i}>
                <legend>Debt {i + 1}</legend>
                <div className="fieldgrid">
                  {debtFields.map((x) => (
                    <InputField
                      key={x.id}
                      field={x}
                      value={item[x.id]}
                      change={(s) =>
                        update(
                          list.map((entry, j) =>
                            j === i ? { ...entry, [x.id]: s } : entry,
                          ),
                        )
                      }
                    />
                  ))}
                </div>
                {list.length > 1 && (
                  <button
                    onClick={() => update(list.filter((_, j) => j !== i))}
                  >
                    Remove debt {i + 1}
                  </button>
                )}
              </fieldset>
            ))}
            <button
              className="add"
              onClick={() =>
                update([...list, { balance: "0", apr: "0", minimum: "0" }])
              }
            >
              + Add debt
            </button>
          </>
        )}
        <a className="jump-pay" href="#pay-results">
          View results ↓
        </a>
      </section>
      <section id="pay-results" tabIndex={-1} aria-label="Results">
        <Assumptions
          target="#pay-inputs"
          items={visible(slug, v).map((field) => [
            field.label,
            field.options?.[v[field.id]] ?? v[field.id] ?? "",
          ])}
        />
        {result ? (
          <>
            <a
              className="method-link"
              href={
                slug === "paycheck" && defaults
                  ? "/calculators/paycheck#method"
                  : "#method"
              }
            >
              How we calculate
            </a>
            <ResultCard result={result} />
            <Prepayment plan={result.prepayment} />
            <a className="jump-pay" href="#pay-inputs">
              Edit inputs ↑
            </a>
            <ResultTools kind={slug} result={result} />
            <ExplainResult kind={slug} result={result} />
          </>
        ) : (
          <div role="alert" className="note error">
            {error} {state && <a href={state.source}>State source ↗</a>}
          </div>
        )}
        {slug === "paycheck" && (
          <PayInsights
            offer={result ? usOffer(v) : undefined}
            values={v}
            restore={set}
          />
        )}
        {(slug === "paycheck" || slug === "salary-after-tax-by-state") && (
          <p className="note">
            Estimate. Excludes local taxes, SDI/PFL where not modeled, and
            employer-specific withholding.
          </p>
        )}
      </section>
    </div>
  );
}
