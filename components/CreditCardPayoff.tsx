"use client";
import { useState } from "react";
import { creditCardPayoff } from "@/lib/calc/credit-card-payoff";
import { usd } from "@/lib/calc/money";
import { inr } from "@/lib/calc/in/money";

export function CreditCardPayoff({ india }: { india: boolean }) {
  const [balance, setBalance] = useState(india ? "100000" : "5000");
  const [apr, setApr] = useState("24");
  const [payment, setPayment] = useState(india ? "5000" : "250");
  const [extra, setExtra] = useState(india ? "1000" : "50");
  const [month, setMonth] = useState("");
  const currency = india ? "₹" : "$",
    format = india ? inr : usd;
  let result: ReturnType<typeof creditCardPayoff> | undefined,
    error = "";
  try {
    result = creditCardPayoff(balance, apr, payment, extra, month);
  } catch (e) {
    error = e instanceof Error ? e.message : "Review the inputs.";
  }
  return (
    <div className="workspace">
      <section className="inputs" id="credit-inputs">
        <h2>Your inputs</h2>
        <div className="fieldgrid">
          {(
            [
              [`Card balance (${currency})`, balance, setBalance],
              ["Annual interest rate (%)", apr, setApr],
              [`Monthly payment (${currency})`, payment, setPayment],
              [`Extra monthly payment (${currency})`, extra, setExtra],
            ] as const
          ).map(([label, value, change]) => (
            <label key={label}>
              {label}
              <input
                type="number"
                min="0"
                step="any"
                value={value}
                onChange={(event) => change(event.target.value)}
              />
            </label>
          ))}
          <label>
            First payment month
            <input
              type="month"
              value={month}
              onChange={(event) => setMonth(event.target.value)}
            />
          </label>
        </div>
      </section>
      <section className="inputs">
        <h2>
          Results {india && <span className="estimate-label">Estimate</span>}
        </h2>
        <a href="#method">How we calculate</a>
        {error && <p role="alert">{error}</p>}
        {result && (
          <div aria-live="polite">
            {(
              [
                ["Regular payment", result.baseline],
                ["With extra payment", result.accelerated],
              ] as const
            ).map(([label, value]) => (
              <div className="results" key={label}>
                <h3>{label}</h3>
                {value.error ? (
                  <p>{value.error}</p>
                ) : (
                  <dl>
                    <div>
                      <dt>Time to payoff</dt>
                      <dd>{value.months} months</dd>
                    </div>
                    <div>
                      <dt>Estimated payoff month</dt>
                      <dd>{value.date ?? "No balance"}</dd>
                    </div>
                    <div>
                      <dt>Total interest</dt>
                      <dd>
                        {value.interest === null ? "—" : format(value.interest)}
                      </dd>
                    </div>
                  </dl>
                )}
              </div>
            ))}
            {result.monthsSaved !== null && result.interestSaved !== null && (
              <p className="note">
                Extra payments save {result.monthsSaved} months and{" "}
                {format(result.interestSaved)} in interest.
              </p>
            )}
          </div>
        )}
        <p>
          Assumes a constant APR, monthly interest and fixed payments, with no
          new spending, fees or missed payments. Actual card issuers may
          calculate interest daily.
        </p>
      </section>
    </div>
  );
}
