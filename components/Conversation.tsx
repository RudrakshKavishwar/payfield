"use client";
import { useState, useRef } from "react";
import {
  answer,
  interpret,
  jurisdictions,
  type Scenario,
} from "@/lib/calc/ask";
const examples = [
  "I earn ₹18 lakh CTC in Hyderabad. How much will I receive monthly?",
  "I'm moving from Texas to California. What salary should I negotiate?",
  "What's the EMI on a ₹30 lakh loan at 8.5% for 20 years?",
];
function calculate(v: Scenario) {
  try {
    return { result: answer(v) };
  } catch (e) {
    return { prompt: e instanceof Error ? e.message : "Check your inputs." };
  }
}
export default function Conversation({ india }: { india: boolean }) {
  const [v, set] = useState<Scenario>(),
    [question, ask] = useState(""),
    [error, fail] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const { result, prompt } = v
    ? calculate(v)
    : { result: undefined, prompt: "" };
  function send(text: string) {
    try {
      set(interpret(text, v, india ? "INR" : "USD"));
      ask(text);
      fail("");
      if (input.current) input.current.value = "";
    } catch (e) {
      fail(e instanceof Error ? e.message : "Please rephrase your question.");
    }
    input.current?.focus();
  }
  function field(
    key: Exclude<keyof Scenario, "vehicle">,
    title: string,
    options?: string[][],
  ) {
    if (!v) return null;
    const props = {
      value: v[key],
      onChange: (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
      ) => {
        set({ ...v, [key]: e.target.value });
        fail("");
      },
    };
    return (
      <label>
        {title}
        {options ? (
          <select {...props}>
            <option value="" disabled>
              Select…
            </option>
            {options.map(([k, name]) => (
              <option key={k} value={k}>
                {name}
              </option>
            ))}
          </select>
        ) : (
          <input {...props} maxLength={16} inputMode="decimal" />
        )}
      </label>
    );
  }
  const states = jurisdictions.map((s) => [s.code, s.name]);
  return (
    <>
      {!v ? (
        <>
          <h2>What would you like to calculate?</h2>
          <p>
            Try a question about take-home pay, a US move or a US or Indian
            loan.
          </p>
          <div className="ask-examples">
            {examples.map((q) => (
              <button key={q} onClick={() => send(q)}>
                {q}
                <span aria-hidden="true">↗</span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="ask-query">{question}</div>
          <div aria-live="polite">
            {!error &&
              (result ? (
                <div className="ask-answer">
                  <div>{result.title} · Estimate</div>
                  <strong>{result.value}</strong>
                  {result.details.map(([label, value]) => (
                    <div key={label}>
                      <span>{label}</span>
                      <b>{value}</b>
                    </div>
                  ))}
                  <p>{result.note}</p>
                  <a href={result.link}>Open full calculator →</a>
                </div>
              ) : (
                <p>{prompt}</p>
              ))}
          </div>
          <div className="ask-fields">
            {field(
              "amount",
              v.mode === "india"
                ? "Annual CTC (₹)"
                : v.mode === "emi"
                  ? v.currency === "USD"
                    ? "Principal ($)"
                    : "Principal (₹)"
                  : "Annual gross ($)",
            )}
            {v.mode === "india" ? (
              <>
                {field("state", "Payroll location", [
                  ["TG", "Telangana"],
                  ["GJ", "Gujarat"],
                  ["MH", "Maharashtra · men"],
                  ["MH-W", "Maharashtra · women"],
                  ["Other", "Other / manual"],
                ])}
                {field("regime", "Regime", [
                  ["new", "New"],
                  ["old", "Old"],
                ])}
                {v.state === "Other" &&
                  field("pt", "Annual professional tax (₹)")}
              </>
            ) : v.mode === "emi" ? (
              <>
                {field("rate", "Annual rate (%)")}
                {field("months", "Months")}
              </>
            ) : (
              <>
                {field("from", "Current state", states)}
                {v.mode === "move" && (
                  <>
                    {field("to", "Destination", states)}
                    {field("cost", "Extra monthly costs ($)")}
                  </>
                )}
                {field("status", "Filing status", [
                  ["single", "Single"],
                  ["mfj", "Married jointly"],
                  ["hoh", "Head of household"],
                ])}
              </>
            )}
          </div>
          <button
            className="ask-clear"
            onClick={() => {
              set(undefined);
              ask("");
              fail("");
              if (input.current) input.current.value = "";
              input.current?.focus();
            }}
          >
            Start over
          </button>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input.current!.value);
        }}
      >
        <input
          ref={input}
          autoFocus
          autoComplete="off"
          required
          maxLength={400}
          placeholder={v ? "Ask a follow-up…" : "Type your question…"}
          aria-label="Your question"
        />
        <button aria-label="Send question">
          <svg
            width="21"
            height="21"
            viewBox="0 0 24 24"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 12h16m-7-7 7 7-7 7" />
          </svg>
        </button>
      </form>
      <small>
        Processed in this tab. Close to clear.{" "}
        {v &&
          "Source data awaits verification. For informational purposes only. Not tax or financial advice."}
      </small>
    </>
  );
}
