"use client";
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
export function IndiaCalculator({
  india,
  values,
}: {
  india: Tool;
  values?: Values;
}) {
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
  return (
    <div className="workspace">
      <section className="inputs">
        <div className="flex justify-between items-center">
          <h2>Your inputs</h2>
          <button type="button" onClick={() => set(initial())}>
            Reset
          </button>
        </div>
        <div className="fieldgrid">
          {active(india, v).map(([key, label, , options]) => {
            const update = (value: string) =>
              set({
                ...v,
                [key]: value,
                ...(key === "state" ? { pt: "" } : {}),
              });
            return (
              <label key={key}>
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
            );
          })}
        </div>
      </section>
      <section className="inputs">
        <h2>
          Results <EstimateLabel />
        </h2>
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
