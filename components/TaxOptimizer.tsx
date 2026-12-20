"use client";
import { useState } from "react";
import { categories, keys, ageOptions } from "@/lib/calc/in/tax-optimizer";
import {
  defaults,
  grouped,
  comparison,
} from "@/lib/calc/in/tax-optimizer-view";
import { EstimateLabel } from "./EstimateLabel";
import { ResultTools } from "./ResultTools";
import { IndiaJump } from "./IndiaExtras";
import { ExplainResult } from "./ExplainResult";
import hra from "@/data/in/hra.json";

function Table({
  heading,
  columns,
  rows,
}: {
  heading: string;
  columns: string[];
  rows: string[][];
}) {
  return (
    <div className="scroller" role="region" aria-label={heading} tabIndex={0}>
      <table>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c} scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, ...cells]) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              {cells.map((value, i) => (
                <td key={columns[i + 1]}>{value}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function TaxOptimizer() {
  const [v, set] = useState(defaults),
    [editing, edit] = useState("");
  let result: ReturnType<typeof comparison> | undefined,
    error = "";
  try {
    result = comparison(v);
  } catch (e) {
    error = e instanceof Error ? e.message : "Review your amounts.";
  }
  function cash(key: string, label: string) {
    return (
      <label>
        {label}
        <input
          type="text"
          inputMode="decimal"
          maxLength={22}
          value={editing === key ? v[key] : grouped(v[key])}
          onFocus={(e) => e.currentTarget.select()}
          onBlur={() => edit("")}
          onChange={(e) => {
            edit(key);
            const raw = e.target.value.replace(/[₹,\s]/g, "");
            set({ ...v, [key]: raw });
          }}
        />
      </label>
    );
  }
  function choice(key: string, label: string, choices = ["No", "Yes"]) {
    return (
      <label>
        {label}
        <select
          value={v[key]}
          onChange={(e) => set({ ...v, [key]: e.target.value })}
        >
          {key === "age"
            ? ageOptions.map((a) => (
                <option key={a.value} value={a.value}>
                  {a.label}
                </option>
              ))
            : choices.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
    );
  }
  return (
    <div className="workspace">
      <IndiaJump />
      <section id="india-inputs" className="inputs">
        <div className="flex items-center justify-between">
          <h2>Your inputs</h2>
          <button type="button" onClick={() => set(defaults)}>
            Reset
          </button>
        </div>
        <div className="fieldgrid">
          {cash("salary", "Gross annual salary (₹)")}
          {choice("age", "Age band")}
        </div>
        <details>
          <summary>Other income and professional tax</summary>
          <div className="fieldgrid">
            {cash("other", "Other ordinary income excluding interest (₹)")}
            {cash("savings", "Savings interest earned (₹)")}
            {cash("term", "Time deposit interest earned (₹)")}
            {cash("professional", "Professional tax paid (₹)")}
          </div>
        </details>
        <details>
          <summary>Rent and house rent allowance</summary>
          <div className="fieldgrid">
            {cash("basic", "Eligible salary for HRA (₹)")}
            {cash("received", "HRA included in gross (₹)")}
            {cash("rent", "Annual rent paid (₹)")}
            {choice("city", "HRA location", ["Other", "Metro"])}
          </div>
          <p>
            Metro locations in this calculation include{" "}
            {hra.data.cities.join(", ")}.
          </p>
        </details>
        <h3 className="mt-6 font-bold">Eligible deductions</h3>
        <p>
          Enter annual amounts already counted and the extra amount you could
          substantiate. Room starts at zero. The limit shown includes existing
          claims.
        </p>
        {keys.map((k) => (
          <fieldset key={k} className="min-w-0 mt-4">
            <legend className="font-semibold">{categories[k]}</legend>
            {k === "interest" && (
              <p>
                Enter the interest earned above first. Claiming it here does not
                add income again.
              </p>
            )}
            {k === "healthFamily" &&
              choice("family", "Senior family member covered?")}
            {k === "healthParents" &&
              choice("parents", "Senior parent covered?")}
            {k === "homeInterest" &&
              choice("home", "Eligible for the higher self-occupied limit?")}
            <div className="fieldgrid">
              {cash("claimed-" + k, "Already claimed (₹)")}
              {cash("room-" + k, "Extra room (₹)")}
            </div>
            {result && <small>Limit · {result.limits[k]}</small>}
          </fieldset>
        ))}
      </section>
      <section id="india-results" className="inputs">
        <h2>
          Compare regimes <EstimateLabel />
        </h2>
        <a className="method-link" href="#method">
          How we calculate
        </a>
        {result ? (
          <>
            <div aria-live="polite">
              <p className="resultline">
                <span>{result.winner}</span>
                <strong>{result.minimum}</strong>
              </p>
              <p className="resultline">
                Regime difference<strong>{result.difference}</strong>
              </p>
              <p className="resultline">
                Tax saved within old regime<strong>{result.oldSaving}</strong>
              </p>
              <p className="resultline">
                Saved vs best current choice<strong>{result.saving}</strong>
              </p>
            </div>
            <h3 className="font-bold mt-5">Break-even point</h3>
            <p>{result.crossing}</p>
            <Table
              heading="Annual tax comparison"
              columns={["Annual", "Old", "New"]}
              rows={result.rows}
            />
            <>
              <ResultTools
                kind={"tax-saving-optimizer"}
                result={result.output}
              />
              <ExplainResult
                kind="tax-saving-optimizer"
                result={result.output}
              />
            </>
            <h3 className="font-bold">Savings by deduction</h3>
            <p>
              Ranked by the tax saved on the next rupee of eligible claim. A
              dash means no room remains. The last column tests all the extra
              room in that row alone. These savings can overlap.
            </p>
            <Table
              heading="Deductions ranked by marginal tax saving"
              columns={[
                "Category",
                "Claimed",
                "Extra room",
                "Next rupee",
                "Tax saved",
              ]}
              rows={result.ranking}
            />
          </>
        ) : (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <h3 className="font-bold">Assumptions</h3>
        <ul className="list-disc pl-5">
          <li>
            Resident salary and ordinary income only. Excludes business income
            and special-rate gains.
          </li>
          <li>
            Fixed HRA inputs and professional tax stay unchanged. Each regime
            uses its own standard deduction. Optional claims apply only to the
            old regime.
          </li>
          <li>
            Only include eligible amounts. Do not count an expense twice. A tax
            reduction does not cover the cost of a new expense.
          </li>
          <li>
            Break-even uses the first additional paisa that makes old tax
            strictly lower before display rounding.
          </li>
        </ul>
      </section>
    </div>
  );
}
