"use client";
import { useRef, useState, useSyncExternalStore } from "react";
import {
  empty,
  formats,
  tones,
  draft,
  type Format,
  type Details,
} from "@/lib/negotiation";
import type { Market } from "@/lib/calc/negotiation";
import "./negotiation.css";
const subscribe = () => () => {};
export function Negotiation() {
  const india = useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(location.search).get("market") === "in",
    () => null,
  );
  return (
    <div inert={india === null} aria-busy={india === null}>
      <Editor key={String(india)} market={india ? "India" : "US"} />
    </div>
  );
}
function Editor({ market }: { market: Market }) {
  const [v, set] = useState(() => empty(market));
  const [format, select] = useState<Format>("Negotiation email");
  const [edits, save] = useState<
    Partial<Record<Format, { source: string; text: string }>>
  >({});
  const [notice, notify] = useState("");
  const area = useRef<HTMLTextAreaElement>(null);
  const india = v.market === "India";
  const negotiating = format !== "Accept offer" && format !== "Decline offer";
  const personal = format !== "HR call" && format !== "Salary justification";
  function update(patch: Partial<Details>) {
    set({ ...v, ...patch });
    notify("");
  }
  function change(m: Market) {
    if (v.market === m) return;
    const next = empty(m);
    if (
      (v.offer || v.target || Object.keys(edits).length) &&
      !confirm(
        "Switch currency and clear pay amounts and edited drafts? Other details will stay.",
      )
    )
      return;
    save({});
    update({ market: m, basis: next.basis, offer: "", target: "" });
  }
  let source = "",
    error = "";
  try {
    source = draft(v, format);
  } catch (e) {
    error = e instanceof Error ? e.message : "Check your details.";
  }
  const edit = edits[format],
    text = edit?.text ?? source;
  const stale = edit && edit.source !== source;
  function field(key: keyof Details, label: string, placeholder: string) {
    return (
      <label>
        {label}
        <input
          value={v[key]}
          maxLength={90}
          autoComplete="off"
          placeholder={placeholder}
          onChange={(e) => update({ [key]: e.target.value })}
        />
      </label>
    );
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      notify("Copied to clipboard.");
    } catch {
      area.current?.focus();
      area.current?.select();
      notify("Text selected. Use your device’s Copy command.");
    }
  }
  return (
    <div className="negotiate" lang={india ? "en-IN" : "en-US"}>
      <section className="neg-panel">
        <div className="neg-row">
          <h2>Offer details</h2>
          <button
            className="neg-link"
            onClick={() => {
              if (!confirm("Clear all details and edited drafts?")) return;
              set(empty(v.market));
              save({});
              select(formats[0]);
              notify("");
            }}
          >
            Clear all
          </button>
        </div>
        <div className="neg-switch" role="group" aria-label="Salary currency">
          {(["US", "India"] as const).map((m) => (
            <button
              key={m}
              aria-pressed={v.market === m}
              onClick={() => change(m)}
            >
              {m === "US" ? "US · USD ($)" : "India · INR (₹)"}
            </button>
          ))}
        </div>
        <div className="neg-grid">
          {field("role", "Job title", "Product designer")}
          {field("company", "Company", "Company name")}
          {format !== "Decline offer" && (
            <>
              <label className="neg-wide">
                Annual pay type
                <select
                  value={v.basis}
                  onChange={(e) => update({ basis: e.target.value })}
                >
                  {(india
                    ? ["fixed pay", "CTC"]
                    : ["base salary", "total compensation"]
                  ).map((b) => (
                    <option key={b} value={b}>
                      {b === "CTC" ? b : b[0].toUpperCase() + b.slice(1)}
                    </option>
                  ))}
                </select>
              </label>
              {field("offer", "Offered pay", india ? "18 lakh" : "95,000")}
              {negotiating &&
                field("target", "Target pay", india ? "21 lakh" : "110,000")}
            </>
          )}
          {negotiating && field("years", "Years of experience", "4")}
          <label>
            Tone
            <select
              value={v.tone}
              onChange={(e) =>
                update({ tone: e.target.value as Details["tone"] })
              }
            >
              {tones.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          {negotiating && (
            <label className="neg-wide">
              One relevant achievement
              <textarea
                rows={3}
                maxLength={500}
                placeholder="I redesigned onboarding and reduced support requests."
                value={v.achievement}
                onChange={(e) => update({ achievement: e.target.value })}
              />
            </label>
          )}
          {personal && (
            <>
              {field("recipient", "Recipient’s name", "Hiring manager")}
              {field("name", "Your name", "Your sign-off")}
            </>
          )}
        </div>
        <small>
          All fields are optional. Use the same pay type for both amounts. Leave
          out your current salary and confidential details.
        </small>
      </section>
      <section className="neg-panel neg-preview">
        <div className="neg-row">
          <h2>Your draft</h2>
          <span>Editable</span>
        </div>
        <div className="neg-tabs" role="group" aria-label="Draft format">
          {formats.map((f) => (
            <button
              key={f}
              aria-pressed={format === f}
              onClick={() => {
                select(f);
                notify("");
              }}
            >
              {f}
            </button>
          ))}
        </div>
        {error && <p role="alert">{error}</p>}
        {stale && !error && (
          <p role="status">
            Details changed. Your edits are preserved. Regenerate to use the new
            details.
          </p>
        )}
        <textarea
          ref={area}
          aria-label="Editable draft"
          value={text}
          readOnly={!!error}
          rows={14}
          spellCheck={false}
          onChange={(e) => {
            save({
              ...edits,
              [format]: {
                text: e.target.value,
                source: edit?.source ?? source,
              },
            });
            notify("");
          }}
        />
        <div className="neg-row">
          <button
            disabled={!text.trim() || !!error}
            className="neg-copy"
            onClick={copy}
          >
            Copy draft
          </button>
          {edit && (
            <button
              className="neg-link"
              onClick={() => {
                if (confirm("Replace your changes with a fresh draft?")) {
                  save({ ...edits, [format]: undefined });
                  notify("");
                }
              }}
            >
              Regenerate
            </button>
          )}
        </div>
        <small role="status">
          {notice ||
            "Review the wording and amounts before sharing. Nothing is sent automatically."}
        </small>
      </section>
    </div>
  );
}
