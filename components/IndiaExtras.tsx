"use client";
import { useState } from "react";
import { salaryView, hike, raised } from "@/lib/calc/in/salary-view";
import type { Values } from "@/lib/calc/in/ui";
const choices = {
  ctc: [
    "500000",
    "1000000",
    "1200000",
    "1500000",
    "2000000",
    "3000000",
    "5000000",
  ],
  sip: ["1000", "5000", "10000", "25000", "50000"],
  loan: ["1000000", "3000000", "5000000", "7500000", "10000000"],
  goal: ["1000000", "2500000", "5000000", "10000000", "20000000"],
};
export function Amounts({
  kind,
  value,
  change,
}: {
  kind: keyof typeof choices;
  value: string;
  change: (s: string) => void;
}) {
  return (
    <div className="in-chips">
      {choices[kind].map((x) => (
        <button
          type="button"
          key={x}
          aria-pressed={value === x}
          onClick={() => change(x)}
        >
          ₹{Number(x).toLocaleString("en-IN", { notation: "compact" })}
        </button>
      ))}
    </div>
  );
}
export function IndiaJump() {
  return (
    <nav className="india-jump" aria-label="Calculator sections">
      <a href="#india-inputs">Inputs ↑</a>
      <a href="#india-results">Results ↓</a>
    </nav>
  );
}
const colours = [
  "#08765b",
  "#c67525",
  "#5485a3",
  "#975d83",
  "#7a7343",
  "#483e70",
];
function AmountInput({
  label,
  value,
  change,
}: {
  label: string;
  value: string;
  change: (s: string) => void;
}) {
  const [focus, set] = useState(false);
  return (
    <label>
      {label}
      <input
        inputMode="numeric"
        maxLength={18}
        value={focus || !value ? value : BigInt(value).toLocaleString("en-IN")}
        onBlur={() => set(false)}
        onChange={(e) => {
          const raw = e.target.value.replace(/[₹,\s]/g, "");
          if (/^\d*$/.test(raw)) {
            set(true);
            change(raw);
          }
        }}
      />
    </label>
  );
}
export function SalaryExtras({
  v,
  change,
  example,
}: {
  v: Values;
  change: (s: string) => void;
  example: boolean;
}) {
  const [annual, period] = useState(false),
    [selected, select] = useState(0),
    [offer, setOffer] = useState<string | undefined>(
      example ? undefined : "1600000",
    );
  let view;
  try {
    view = salaryView(v);
  } catch {}
  const proposed = offer ?? (view ? raised(v.ctc) : "");
  let report;
  try {
    if (proposed) report = hike(v, proposed);
  } catch {}
  return (
    <div className="in-dashboard">
      {view && (
        <>
          <section className="in-panel">
            <h2>Old vs new regime</h2>
            <div className="in-pair">
              {(["Old", "New"] as const).map((name) => {
                const r = view.regimes[name];
                return (
                  <div
                    key={name}
                    className={view.winner === name ? "in-best" : ""}
                  >
                    <h3>{name} regime</h3>
                    Annual income tax<b>{r.tax}</b>Monthly take-home
                    <b>{r.monthly}</b>Effective rate<b>{r.effective}</b>
                  </div>
                );
              })}
            </div>
            <p className="in-verdict">
              {view.winner
                ? view.winner +
                  " regime saves " +
                  view.saving +
                  " a year in income tax."
                : "Both regimes give the same income tax."}
            </p>
            <p>
              Estimate using the quick salary inputs. Effective rate is income
              tax divided by gross salary. Other eligible claims can change the
              result.
            </p>
          </section>
          <section className="in-panel">
            <h2>Where your CTC goes</h2>
            <div className="regimes">
              {["Monthly", "Annual"].map((s, i) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={annual === !!i}
                  onClick={() => period(!!i)}
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="ctc-strip" aria-hidden="true">
              {view.parts.map((p, i) => (
                <span
                  key={p.name}
                  style={{
                    width: p.width + "%",
                    background: colours[i],
                    opacity: i === selected ? 1 : 0.58,
                  }}
                />
              ))}
            </div>
            {view.parts.map((p, i) => (
              <button
                type="button"
                key={p.name}
                className="ctc-row"
                aria-pressed={selected === i}
                onClick={() => select(i)}
              >
                <span
                  className="ctc-dot"
                  aria-hidden="true"
                  style={{ background: colours[i] }}
                />
                {p.name}
                <span>{p.share}</span>
                <b>{annual ? p.annual : p.monthly}</b>
              </button>
            ))}
            <p>
              Estimate for the {v.regime.toLowerCase()} regime. Employer PF and
              gratuity are included in CTC. Monthly figures are annual averages.
            </p>
          </section>
        </>
      )}
      <section className="in-panel" id="salary-hike">
        <h2>Compare a salary hike</h2>
        <p>
          Both offers use your quick salary settings for{" "}
          {v.state === "Other" ? "manual professional tax" : v.state} under the{" "}
          {v.regime.toLowerCase()} regime. Editing current CTC also updates the
          estimate above.
        </p>
        <div className="in-pair">
          <div>
            <AmountInput
              label="Current CTC (₹)"
              value={v.ctc}
              change={change}
            />
            Monthly take-home<b>{report?.current.monthly ?? "—"}</b>
          </div>
          <div>
            <AmountInput
              label="New offer (₹)"
              value={proposed}
              change={setOffer}
            />
            Monthly take-home<b>{report?.next.monthly ?? "—"}</b>
          </div>
        </div>
        <button
          className="raise-button"
          type="button"
          onClick={() => setOffer(undefined)}
        >
          Apply a 20% hike
        </button>
        {report ? (
          <div className="in-verdict" aria-live="polite">
            <span>
              Monthly change<b>{report.monthly}</b>
            </span>
            <span>
              Annual change<b>{report.annual}</b>
            </span>
            <span>
              Change in annual tax<b>{report.tax}</b>
            </span>
          </div>
        ) : (
          <p role="alert">Enter an offer that covers your salary components.</p>
        )}
        <p>Estimated difference in take-home pay after payroll deductions.</p>
      </section>
    </div>
  );
}
