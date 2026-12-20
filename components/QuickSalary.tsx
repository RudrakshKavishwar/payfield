"use client";
import { Amounts, SalaryExtras } from "./IndiaExtras";
import { ExplainResult } from "./ExplainResult";
import { EstimateLabel } from "./EstimateLabel";
import Link from "next/link";
import {
  type ReactNode,
  useState,
  useContext,
  useSyncExternalStore,
} from "react";
import { compute, forms, type Values, type Output } from "@/lib/calc/in/ui";
import { SalaryDraft } from "./SalaryDraft";
const tool = "in-hand-salary";
const defaults = Object.fromEntries(
  forms[tool].map(([key, , value]) => [key, value]),
);
const states = forms[tool].find(([key]) => key === "state")![3]!;
const subscribe = () => () => {};
export function QuickSalary({ children }: { children: ReactNode }) {
  const example = useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(location.search).get("example") === "raise",
    () => false,
  );
  return (
    <SalaryForm key={String(example)} example={example}>
      {children}
    </SalaryForm>
  );
}
function SalaryForm({
  example,
  children,
}: {
  example: boolean;
  children: ReactNode;
}) {
  const draft = useContext(SalaryDraft);
  const [v, set] = useState<Values>(defaults);
  const [editing, edit] = useState(false);
  let result: Output | undefined,
    error = "";
  try {
    result = compute(tool, v);
  } catch (e) {
    error =
      e instanceof Error && !e.message.includes("DecimalError")
        ? e.message
        : "Check your CTC.";
  }
  return (
    <>
      {children}
      <section
        id="quick-salary"
        className="quick"
        aria-label="Quick in-hand salary"
      >
        <div>
          <h2>Quick in-hand salary</h2>
          <div className="quick-fields">
            <label>
              Annual CTC (₹)
              <input
                inputMode="numeric"
                maxLength={18}
                value={
                  editing || !v.ctc
                    ? v.ctc
                    : BigInt(v.ctc).toLocaleString("en-IN")
                }
                onBlur={() => edit(false)}
                onChange={(e) => {
                  const ctc = e.target.value.replace(/[₹,\s]/g, "");
                  if (/^\d*$/.test(ctc)) {
                    edit(true);
                    set({ ...v, ctc });
                  }
                }}
              />
            </label>
            <div>
              Tax regime
              <div className="regimes" role="group" aria-label="Tax regime">
                {["New", "Old"].map((regime) => (
                  <button
                    key={regime}
                    type="button"
                    aria-pressed={v.regime === regime}
                    onClick={() => set({ ...v, regime })}
                  >
                    {regime}
                  </button>
                ))}
              </div>
            </div>
            <label>
              Professional tax state
              <select
                value={v.state}
                onChange={(e) => set({ ...v, state: e.target.value, pt: "" })}
              >
                {states.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            {v.state === "Maharashtra" && (
              <label>
                Maharashtra wage category
                <select
                  value={v.category}
                  onChange={(e) => set({ ...v, category: e.target.value })}
                >
                  <option>Men</option>
                  <option>Women</option>
                </select>
              </label>
            )}
            {v.state === "Other" && (
              <label>
                Annual professional tax (₹)
                <input
                  type="number"
                  min="0"
                  value={v.pt}
                  onChange={(e) => set({ ...v, pt: e.target.value })}
                />
              </label>
            )}
          </div>
          <Amounts
            kind="ctc"
            value={v.ctc}
            change={(ctc) => set({ ...v, ctc })}
          />
          <p>
            Age {v.age}, basic {v.basic}% of CTC, HRA {v.received}% of basic,
            capped PF and ₹{BigInt(v.gratuity).toLocaleString("en-IN")} gratuity
            cost. Old regime assumes ₹{BigInt(v.rent).toLocaleString("en-IN")}{" "}
            annual non-metro rent.
          </p>
        </div>
        <div className="quick-net">
          <h3>
            Monthly take-home <EstimateLabel />
          </h3>
          <Link
            className="method-link"
            href="/in/calculators/in-hand-salary#method"
          >
            How we calculate
          </Link>
          <div aria-live="polite">
            {error ? (
              <span>{error}</span>
            ) : (
              <>
                <strong>{result?.items[0][1]}</strong>Annual income tax
                <b>
                  {result?.rows?.find(([label]) => label === "Income tax")?.[1]}
                </b>
              </>
            )}
          </div>
          <Link
            href="/in/calculators/in-hand-salary"
            onNavigate={() => {
              draft.save(v);
            }}
          >
            Full breakdown <span aria-hidden="true">→</span>
          </Link>
        </div>
        {result && <ExplainResult kind={tool} result={result} />}
      </section>
      <SalaryExtras
        v={v}
        example={example}
        change={(ctc) => set({ ...v, ctc })}
      />
    </>
  );
}
