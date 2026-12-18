"use client";
import { createContext, useContext, useState } from "react";
import { explain, type Facts, type Kind } from "@/lib/explain";
import type { Output } from "@/lib/calc/in/ui";
import type { Result } from "@/lib/calc/results";
import "./explain.css";

export const ExplainEnabled = createContext(false);
function Alternative({ facts }: { facts: Facts }) {
  const [state, set] = useState<"idle" | "pending" | "failed" | "ready">(
    "idle",
  );
  const [text, show] = useState("");
  async function request() {
    set("pending");
    try {
      const response = await fetch("/api/explain", {
        method: "POST",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(facts),
        signal: AbortSignal.timeout(8500),
      });
      if (!response.ok || response.status === 204) throw Error();
      const { text } = await response.json();
      if (typeof text !== "string" || !text) throw Error();
      show(text);
      set("ready");
    } catch {
      set("failed");
    }
  }
  return (
    <div className="explain-option">
      <button
        type="button"
        onClick={request}
        disabled={state === "pending"}
        hidden={state === "ready"}
      >
        {state === "pending"
          ? "Requesting explanation…"
          : "Get an AI explanation"}
      </button>
      <small>
        Optional. Sends only the result figures and their labels to Anthropic.
      </small>
      <div role="status">
        {state === "failed" ? (
          "AI explanation unavailable. The explanation above still applies."
        ) : state === "ready" ? (
          <p>AI explanation · {text}</p>
        ) : null}
      </div>
    </div>
  );
}
export function ExplainResult({
  kind,
  result,
}: {
  kind: Kind;
  result: Result | Output;
}) {
  const enabled = useContext(ExplainEnabled);
  const { lang, text, tips, facts } = explain(kind, result);
  return (
    <section
      className="explain-result"
      aria-label="Explain my result"
      lang={lang}
    >
      <h3>
        Explain my result <span>Estimate</span>
      </h3>
      <p>{text}</p>
      <h4>What to try next</h4>
      <ul>
        {tips.map((tip) => (
          <li key={tip}>{tip}</li>
        ))}
      </ul>
      {enabled && <Alternative key={JSON.stringify(facts)} facts={facts} />}
    </section>
  );
}
