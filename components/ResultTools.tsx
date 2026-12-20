"use client";
import { useState, useEffect, useRef } from "react";
import { explain, type Kind } from "../lib/explain";
import type { Output } from "../lib/calc/in/ui";
import type { Result } from "../lib/calc/results";
import type { Trend } from "../lib/calc/trend";
import "./ResultTools.css";

function Timeline({ data }: { data: NonNullable<Trend> }) {
  const [selected, set] = useState<number>();
  const { points, title, zero } = data,
    last = points.length - 1;
  const index = Math.min(selected ?? last, last),
    point = points[index];
  return (
    <figure className="result-trend">
      <figcaption>
        <b>{title}</b>
        <br />
        {point.label} · <strong>{point.amount}</strong>
      </figcaption>
      <div
        className="plot"
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          set(Math.round(last * Math.max(0, (e.clientX - r.left) / r.width)));
        }}
      >
        <svg
          aria-hidden="true"
          width="100%"
          height="100%"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          <path
            d={`M0 ${zero}H100 M${point.x} 0V100`}
            stroke="#83ac9e"
            strokeDasharray="2 2"
            vectorEffect="non-scaling-stroke"
          />
          <polyline
            points={points.map((p) => p.x + "," + p.y).join(" ")}
            fill="none"
            stroke="#08795c"
            strokeWidth="3"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <i style={{ left: point.x + "%", top: point.y + "%" }} />
      </div>
      <input
        type="range"
        aria-label={title}
        aria-valuetext={point.label + " " + point.amount}
        min={0}
        max={last}
        value={index}
        onChange={(e) => set(+e.target.value)}
      />
      <div>
        <span>Start</span>
        <span>{points[last].label}</span>
      </div>
    </figure>
  );
}
function Preview({
  title,
  label,
  value,
}: {
  title: string;
  label: string;
  value: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [file, set] = useState<File>(),
    [error, fail] = useState(false);
  useEffect(() => {
    const canvas = ref.current!,
      c = canvas.getContext("2d")!;
    c.fillStyle = "#103f37";
    c.fillRect(0, 0, 1080, 1350);
    const line = (
      s: string,
      y: number,
      size: number,
      color = "#fafaf4",
      x = 90,
    ) => {
      c.fillStyle = color;
      c.font = "bold " + size + "px system-ui";
      c.fillText(s, x, y, 900);
    };
    c.fillStyle = "#85dfb9";
    for (let i = 0; i < 3; i++) {
      c.save();
      c.transform(1, 0, -0.22, 1, 90 + i * 28, 176);
      c.fillRect(0, 0, 19, -34 - i * 17);
      c.restore();
    }
    line("Payfield", 176, 76, undefined, 200);
    line(title, 395, 60);
    line("Estimate", 525, 42, "#85dfb9");
    line(label, 625, 56);
    line(value, 776, 112, "#ffbe4b");
    line("payfield.in", 1120, 64);
    line("Estimates only. Not tax or financial advice.", 1230, 36);
    let active = true;
    canvas.toBlob((blob) => {
      if (active && blob)
        set(new File([blob], "payfield-result.png", { type: "image/png" }));
    });
    return () => {
      active = false;
    };
  }, [title, label, value]);
  return (
    <>
      <canvas
        ref={ref}
        width="1080"
        height="1350"
        role="img"
        aria-label={title + " estimate, " + label + " " + value}
      />
      {file && navigator.canShare?.({ files: [file] }) && (
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.share({ files: [file] });
            } catch (e) {
              if ((e as Error).name !== "AbortError") fail(true);
            }
          }}
        >
          Share image
        </button>
      )}
      <button
        type="button"
        onClick={() => {
          const a = document.createElement("a");
          a.download = "payfield-result.png";
          a.href = ref.current!.toDataURL();
          a.click();
        }}
      >
        Download PNG
      </button>
      {error && (
        <p role="status">Download the image to share it in your app.</p>
      )}
    </>
  );
}
export function ResultTools({
  kind,
  result,
}: {
  kind: Kind;
  result: Result | Output;
}) {
  const [open, toggle] = useState(false),
    [choice, choose] = useState("");
  const figures = explain(kind, result).facts.figures;
  const labels = Object.keys(figures).filter(
    (key) => figures[key] && /\d/.test(figures[key]),
  );
  const label = labels.includes(choice) ? choice : labels[0];
  const title = kind
    .split("-")
    .map((w) =>
      ["sip", "swp", "gst", "emi", "ppf", "epf", "hra", "fd", "rd"].includes(w)
        ? w.toUpperCase()
        : w[0].toUpperCase() + w.slice(1),
    )
    .join(" ");
  return (
    <>
      {result.chart && <Timeline data={result.chart} />}
      {label && (
        <details
          className="result-share"
          onToggle={(e) => toggle(e.currentTarget.open)}
        >
          <summary>Share result as image</summary>
          <p>
            Only the selected figure appears with the calculator title. Check
            the preview before sharing. The image is created on your device.
          </p>
          <label>
            Figure to share
            <select value={label} onChange={(e) => choose(e.target.value)}>
              {labels.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </label>
          {open && (
            <Preview
              key={label + figures[label]}
              title={title}
              label={label}
              value={figures[label]}
            />
          )}
        </details>
      )}
    </>
  );
}
