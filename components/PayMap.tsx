"use client";
import "./PayMap.css";
import { useMemo, useState } from "react";
import { payMap, tiles, gap } from "@/lib/calc/pay-map";
const palette = ["#dbede3", "#a8dac3", "#60bd9d", "#08745c", "#103f37"];
export function PayMap() {
  const [pay, setPay] = useState("100000"),
    [pair, setPair] = useState(["TX", "CA"]),
    [slot, setSlot] = useState(0),
    [hover, preview] = useState(""),
    [last, select] = useState("TX");
  const map = useMemo(
    () =>
      payMap(
        /^\d{1,3}(,\d{3})+(\.\d{1,2})?$/.test(pay)
          ? pay.replaceAll(",", "")
          : pay,
      ),
    [pay],
  );
  const active = map?.[hover || last];
  function pick(code: string, index: number) {
    const next = [...pair];
    if (next[1 - index] === code) next.reverse();
    else next[index] = code;
    setPair(next);
    select(code);
    preview("");
    setSlot(1 - index);
  }
  return (
    <div className="pay-atlas" id="state-map">
      <div>
        <h3>Take-home pay by state</h3>
        <p>Single filer · No extra deductions · Annual estimates</p>
        <label>
          Annual salary ($)
          <input
            inputMode="decimal"
            value={pay}
            onChange={(e) => setPay(e.target.value)}
          />
        </label>
        {map && active ? (
          <>
            <p className="map-preview" aria-live="polite">
              {active.name} · <strong>{active.annual}</strong>
            </p>
            <div
              className="tile-grid"
              onMouseLeave={() => preview("")}
              onBlur={() => preview("")}
            >
              {tiles.map(({ code, row, col }) => {
                const s = map[code];
                return (
                  <button
                    key={code}
                    style={{
                      gridColumn: col,
                      gridRow: row,
                      background: palette[s.shade] ?? "#e4e4df",
                      color: s.shade >= 3 ? "white" : "#103f37",
                    }}
                    aria-label={s.name + " " + s.annual}
                    aria-pressed={pair.includes(code)}
                    onMouseEnter={() => preview(code)}
                    onFocus={() => preview(code)}
                    onClick={() => pick(code, slot)}
                  >
                    {code}
                  </button>
                );
              })}
            </div>
            <div className="map-key">
              Lower{" "}
              {palette.map((color) => (
                <i key={color} style={{ background: color }} />
              ))}{" "}
              Higher · Grey = worksheet
            </div>
          </>
        ) : (
          <p role="alert">Enter a positive annual salary in dollars.</p>
        )}
      </div>
      {map && (
        <div>
          <h3>Compare two states</h3>
          <p>Tap a tile to set state {slot ? "B" : "A"}, or choose below.</p>
          <div className="state-pair">
            {pair.map((code, i) => (
              <div key={i}>
                <label>
                  State {i ? "B" : "A"}
                  <select
                    value={code}
                    onChange={(e) => pick(e.target.value, i)}
                  >
                    {Object.values(map).map((s) => (
                      <option key={s.code} value={s.code}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </label>
                <span className="interval">Monthly</span>
                <strong>{map[code].monthly}</strong>
                <span className="interval">Annual</span>
                <strong>{map[code].annual}</strong>
                <a href={"/take-home-pay/" + map[code].slug}>
                  {code} calculator →
                </a>
              </div>
            ))}
          </div>
          <p className="map-gap" role="status">
            {gap(map, pair[0], pair[1])}
          </p>
          <p className="note">
            Estimate. Source data awaits verification. Excludes local taxes,
            unmodelled payroll charges and employer-specific withholding.
          </p>
        </div>
      )}
    </div>
  );
}
