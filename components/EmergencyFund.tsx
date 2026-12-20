"use client";
import { useState } from "react";
import { emergencyFund } from "@/lib/calc/emergency-fund";
import { usd } from "@/lib/calc/money";
import { inr } from "@/lib/calc/in/money";

export function EmergencyFund() {
  const [expenses, setExpenses] = useState("3000");
  const [months, setMonths] = useState("6");
  const [saved, setSaved] = useState("0");
  const [monthly, setMonthly] = useState("500");
  const [currency, setCurrency] = useState("USD");
  const format = currency === "INR" ? inr : usd;
  let result: ReturnType<typeof emergencyFund> | undefined;
  try {
    result = emergencyFund(expenses, Number(months), saved, monthly);
  } catch {}
  return (
    <div className="workspace">
      <section className="inputs" id="emergency-inputs">
        <h2>Your inputs</h2>
        <div className="fieldgrid">
          <label>Currency<select value={currency} onChange={(event) => setCurrency(event.target.value)}><option value="USD">US dollars ($)</option><option value="INR">Indian rupees (₹)</option></select></label>
          {(
            [
              ["Monthly essential expenses", expenses, setExpenses],
              ["Target months of expenses", months, setMonths],
              ["Current emergency savings", saved, setSaved],
              ["Monthly savings", monthly, setMonthly],
            ] as const
          ).map(([label, value, change]) => (
            <label key={label}>
              {label}
              <input
                type="number"
                min="0"
                value={value}
                onChange={(event) => change(event.target.value)}
              />
            </label>
          ))}
        </div>
      </section>
      <section className="inputs">
        <h2>Results</h2>
        <a href="#method">How we calculate</a>
        {result ? (
          <div className="results" aria-live="polite">
            <dl>
              <div>
                <dt>Savings goal</dt>
                <dd>{format(result.target)}</dd>
              </div>
              <div>
                <dt>Still needed</dt>
                <dd>{format(result.remaining)}</dd>
              </div>
              <div>
                <dt>Time to goal</dt>
                <dd>
                  {result.monthsToGoal === null
                    ? "Add monthly savings to estimate"
                    : `${result.monthsToGoal} months`}
                </dd>
              </div>
            </dl>
          </div>
        ) : (
          <p role="alert">
            Enter valid nonnegative amounts and a whole number of months between
            1 and 120.
          </p>
        )}
        <p className="note">
          Assumes expenses and contributions stay constant and excludes interest
          and inflation.
        </p>
      </section>
    </div>
  );
}
