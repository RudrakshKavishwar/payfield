"use client";
import { Prepayment } from "./Prepayment";
import { Assumptions } from "./Assumptions";
import { Amounts, IndiaJump } from "./IndiaExtras";
import { Fragment, useSyncExternalStore } from "react";
import { ResultTools } from "./ResultTools";
import { ExplainResult } from "./ExplainResult";
import { PayInsights } from "./PayInsights";
import { indiaOffer } from "@/lib/calc/in/offer";
import { EstimateLabel } from "./EstimateLabel";
import { SalaryDraft } from "./SalaryDraft";
import { useState, useContext, useEffect } from "react";
import type { Tool } from "@/lib/india";
import {
  active,
  compute,
  forms,
  type Values,
  type Output,
} from "@/lib/calc/in/ui";
const presets: Record<string, { tool: Tool; fields: Values }> = {
  salary: { tool: "in-hand-salary", fields: { ctc: "1200000" } },
  crore: { tool: "sip-goal", fields: { target: "10000000" } },
  home: { tool: "emi", fields: { principal: "5000000", kind: "home" } },
  tax: { tool: "income-tax", fields: { salary: "1500000" } },
  withdraw: {
    tool: "swp",
    fields: { opening: "10000000", withdrawal: "50000" },
  },
};
const subscribe = () => () => {};
export function IndiaCalculator(props: { india: Tool; values?: Values }) {
  const key = useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(location.search).get("example") ?? "",
    () => "",
  );
  const preset = presets[key];
  return (
    <Form
      key={key}
      {...props}
      values={
        props.values ??
        (preset?.tool === props.india ? preset.fields : undefined)
      }
    />
  );
}
function Form({ india, values }: { india: Tool; values?: Values }) {
  const initial = () => ({
    ...Object.fromEntries(forms[india].map(([k, , x]) => [k, x])),
    ...values,
  });
  const { values: draft, save } = useContext(SalaryDraft);
  const [v, set] = useState<Values>(() =>
    india === "in-hand-salary" && !values && draft ? draft : initial(),
  );
  useEffect(() => {
    save();
  }, [save]);
  let result: Output | undefined,
    error = "";
  try {
    result = compute(india, v);
  } catch (e) {
    error =
      e instanceof Error && !e.message.includes("DecimalError")
        ? e.message
        : "Enter a valid number.";
  }
  const table = result?.rows && (
    <div
      className="scroller"
      tabIndex={0}
      role="region"
      aria-label="Detailed results"
    >
      <table>
        <thead>
          <tr>
            {result.headers?.map((x) => (
              <th key={x} scope="col">
                {x}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {result.rows.map(([name, ...cols]) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              {cols.map((c, i) => (
                <td key={i}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
  const fields = active(india, v);
  const advanced: Partial<Record<Tool, string[]>> = {
    "in-hand-salary": [
      "basic",
      "received",
      "cap",
      "employer",
      "gratuity",
      "variable",
    ],
    "income-tax": ["other", "bank", "time", "professional"],
    sip: ["step", "inflation"],
    emi: ["fee", "extra", "month"],
  };
  const extra = advanced[india] ?? [];
  function renderFields(group: typeof fields) {
    return (
      <div className="fieldgrid">
        {group.map(([key, label, , options]) => {
          const kind =
            key === "ctc" || key === "salary"
              ? "ctc"
              : india === "sip" && key === "payment"
                ? "sip"
                : india === "emi" && key === "principal"
                  ? "loan"
                  : (india === "sip-goal" && key === "target") ||
                      (india === "swp" && key === "opening")
                    ? "goal"
                    : undefined;
          const update = (value: string) =>
            set({ ...v, [key]: value, ...(key === "state" ? { pt: "" } : {}) });
          return (
            <Fragment key={key}>
              <div className="in-field">
                <label>
                  {label}
                  {options ? (
                    <select
                      value={v[key]}
                      onChange={(e) => update(e.target.value)}
                    >
                      {options.map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="number"
                      step="any"
                      value={v[key]}
                      onChange={(e) => update(e.target.value)}
                    />
                  )}
                </label>
                {kind && <Amounts kind={kind} value={v[key]} change={update} />}
              </div>
            </Fragment>
          );
        })}
      </div>
    );
  }
  return (
    <div className="workspace">
      <IndiaJump />
      <section id="india-inputs" className="inputs">
        <div className="flex justify-between items-center">
          <h2>Your inputs</h2>
          <button type="button" onClick={() => set(initial())}>
            Reset
          </button>
        </div>
        {renderFields(fields.filter(([k]) => !extra.includes(k)))}
        {extra.length > 0 && (
          <details>
            <summary>
              Advanced settings{india === "emi" ? " · Fees and prepayment" : ""}
            </summary>
            {renderFields(fields.filter(([k]) => extra.includes(k)))}
          </details>
        )}{" "}
      </section>
      <section id="india-results" className="inputs">
        <Assumptions
          target="#india-inputs"
          items={fields.map(([key, label]) => [label, v[key] ?? ""])}
        />
        <h2>
          Results <EstimateLabel />
        </h2>
        <a className="method-link" href="#method">
          How we calculate
        </a>
        <div aria-live="polite">
          {error ? (
            <p className="error" role="alert">
              {error}
            </p>
          ) : (
            result?.items.map(([k, x]) => (
              <p className="resultline" key={k}>
                <span>{k}</span>
                <strong>{x}</strong>
              </p>
            ))
          )}
        </div>
        {result && (
          <>
            <Prepayment plan={result.prepayment} once />
            <ResultTools kind={india} result={result} />
            <ExplainResult kind={india} result={result} />
          </>
        )}
        {india === "in-hand-salary" && (
          <PayInsights
            offer={result ? indiaOffer(v) : undefined}
            values={v}
            restore={set}
          />
        )}
        {india === "emi" && table ? (
          <details>
            <summary>Full amortization schedule</summary>
            {table}
          </details>
        ) : (
          table
        )}
      </section>
    </div>
  );
}
