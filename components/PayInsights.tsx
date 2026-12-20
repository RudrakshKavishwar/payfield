"use client";
import { useState } from "react";
import {
  distribution,
  compareOffers,
  type Offer,
  type Extras,
} from "@/lib/calc/offers";
const colors = ["#08765b", "#f6b23c", "#5485a3", "#975d83"];
function PayChart({ offer }: { offer: Offer }) {
  const [selected, select] = useState(0);
  const parts = distribution(offer);
  if (!parts.length) return null;
  return (
    <div className="pay-chart">
      <h3>
        Where your annual {offer.grossLabel === "CTC" ? "CTC" : "pay"} goes
      </h3>
      <div className="pay-strip" aria-hidden="true">
        {parts.map((p, i) => (
          <i
            key={p.name}
            style={{
              width: p.size + "%",
              background: colors[i],
              opacity: i === selected ? 1 : 0.68,
            }}
          />
        ))}
      </div>
      <div className="pay-split">
        <div className="pay-ring" aria-hidden="true">
          <svg viewBox="0 0 120 120" fill="none">
            {parts.map((part, i) => (
              <circle
                key={part.name}
                cx="60"
                cy="60"
                r="49"
                transform="rotate(-90 60 60)"
                pathLength="100"
                stroke={colors[i]}
                strokeWidth={selected === i ? 17 : 12}
                strokeDasharray={part.size + " 100"}
                strokeDashoffset={part.offset}
                onClick={() => select(i)}
              />
            ))}
          </svg>
          <div>{parts[selected].percentage}</div>
        </div>
        <div className="pay-key">
          {parts.map((part, i) => (
            <button
              type="button"
              key={part.name}
              aria-pressed={selected === i}
              onClick={() => select(i)}
            >
              <span style={{ background: colors[i] }} />
              {part.name}
              <b>{part.amount}</b>
              <span className="part-percent">{part.percentage}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
const empty: Extras = { cost: "0", benefits: "0" };
function Comparison({
  a,
  b,
  close,
  swap,
  values,
  restore,
}: {
  a: Offer;
  b?: Offer;
  close: () => void;
  swap: () => void;
  values: Fields;
  restore: (v: Fields) => void;
}) {
  const [extras, set] = useState([empty, empty]);
  let report, error;
  try {
    if (b) report = compareOffers(a, b, extras[0], extras[1]);
  } catch (e) {
    error = e instanceof Error ? e.message : "Check your amounts.";
  }
  return (
    <div className="compare-panel">
      <h3>Compare job offers</h3>
      <p>
        Offer A is fixed while this page is open. Change the calculator inputs
        to update offer B. Enter rent, travel and other living costs as one
        monthly amount.
      </p>
      {values.ctc !== undefined && (
        <label>
          Offer B CTC (₹)
          <input
            inputMode="numeric"
            value={values.ctc}
            onChange={(e) =>
              restore({ ...values, ctc: e.target.value.replaceAll(",", "") })
            }
          />
        </label>
      )}
      <div className="offer-fields">
        {["A", "B"].map((name, i) => (
          <fieldset key={name}>
            <legend>Offer {name}</legend>
            <div>{(i === 0 ? a : b)?.location}</div>
            {(["cost", "benefits"] as const).map((key) => (
              <label key={key}>
                {key === "cost"
                  ? "Monthly living costs"
                  : "Annual extra benefits"}{" "}
                ({a.currency})
                <input
                  type="text"
                  inputMode="decimal"
                  value={extras[i][key]}
                  onChange={(e) =>
                    set(
                      extras.map((x, j) =>
                        i === j ? { ...x, [key]: e.target.value } : x,
                      ),
                    )
                  }
                />
              </label>
            ))}
          </fieldset>
        ))}
      </div>
      <p>
        Include only extra noncash benefits outside the pay figures. These are
        shown separately and don’t increase cash left.
      </p>
      {report ? (
        <>
          <p role="status" className="offer-delta">
            Take-home change (B − A){" "}
            <strong>
              {report.monthlyChange} monthly · {report.annualChange} annually
            </strong>
            <br />
            {report.summary}
          </p>
          <div
            className="offer-scroll"
            role="region"
            aria-label="Annual comparison"
            tabIndex={0}
          >
            <table>
              <thead>
                <tr>
                  <th scope="col">Annual</th>
                  <th scope="col">Offer A</th>
                  <th scope="col">Offer B</th>
                  <th scope="col">B − A</th>
                </tr>
              </thead>
              <tbody>
                {report.rows.map(([name, x, y, delta]) => (
                  <tr key={name}>
                    <th scope="row">{name}</th>
                    <td>{x}</td>
                    <td>{y}</td>
                    <td className={delta === "—" ? "" : "changed-value"}>
                      {delta}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <p className="error" role="status">
          {error || "Complete the calculator inputs to update offer B."}
        </p>
      )}
      <div className="offer-actions">
        <button
          type="button"
          disabled={!b}
          onClick={() => {
            swap();
            set([extras[1], extras[0]]);
          }}
        >
          Swap offers
        </button>
        <button type="button" onClick={close}>
          Clear comparison
        </button>
      </div>
    </div>
  );
}
type Fields = Record<string, string>;
export function PayInsights({
  offer,
  values,
  restore,
}: {
  offer?: Offer;
  values: Fields;
  restore: (fields: Fields) => void;
}) {
  const [saved, save] = useState<{ offer: Offer; values: Fields }>();
  return (
    <div className="pay-insights">
      {offer && <PayChart offer={offer} />}
      {saved ? (
        <Comparison
          values={values}
          restore={restore}
          a={saved.offer}
          b={offer}
          close={() => save(undefined)}
          swap={() => {
            if (offer) {
              save({ offer, values });
              restore(saved.values);
            }
          }}
        />
      ) : (
        offer && (
          <button
            type="button"
            className="compare-start"
            onClick={() => save({ offer, values })}
          >
            Compare job offers <span aria-hidden="true">→</span>
          </button>
        )
      )}
    </div>
  );
}
