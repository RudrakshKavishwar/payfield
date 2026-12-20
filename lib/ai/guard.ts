import Decimal from "decimal.js";
import { templates, type Facts, type Kind } from "../explain";
import { allToolKeys, type IndiaTool } from "../india";
import { inr } from "../calc/in/money";
import { usd, percent } from "../calc/money";

const counts = new Set([
  "Jurisdictions with estimates",
  "Months",
  "Months to payoff",
]);
const rates = new Set([
  "Price difference",
  "Marginal federal rate",
  "Effective tax rate",
]);
function numberOf(value: string) {
  return new Decimal(value.replace(/[$₹,%\s]/g, ""));
}
const record = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);
export function parseFacts(body: unknown): Facts | null {
  if (
    !record(body) ||
    Object.keys(body).length !== 2 ||
    typeof body.kind !== "string" ||
    !Object.hasOwn(templates, body.kind) ||
    !record(body.figures)
  )
    return null;
  const kind = body.kind as Kind;
  const fields = templates[kind].fields;
  if (Object.keys(body.figures).length !== fields.length) return null;
  const figures: Record<string, string> = {};
  // Both inflation routes use the same fields. Require one currency throughout.
  const first = body.figures[fields[0]];
  const indian =
    kind === "inflation"
      ? typeof first === "string" && first.startsWith("₹")
      : allToolKeys.includes(kind as IndiaTool);
  const money = indian ? inr : usd;
  for (const key of fields) {
    const raw = body.figures[key];
    if (
      typeof raw !== "string" ||
      raw.length > 38 ||
      !/^[-₹$]*\d[\d,]*(?:\.\d{2})?%?$/.test(raw)
    )
      return null;
    if (counts.has(key)) {
      if (!/^(0|[1-9]\d{0,4})$/.test(raw)) return null;
    } else {
      const n = numberOf(raw);
      if (
        (rates.has(key)
          ? percent(n.div(100))
          : kind === "india-vs-us-salary" && key === "India monthly take-home"
            ? inr(n)
            : money(n)) !== raw
      )
        return null;
    }
    figures[key] = raw;
  }
  return { kind, figures };
}

// Retain only prose with references to the caller's fields. Reinsert canonical
// display strings on each request, including when the model rounded a figure.
export type Pattern = (string | number)[];
export function guard(text: string, facts: Facts): Pattern | null {
  if (
    !text.trim() ||
    text.length > 1500 ||
    /[^\x20-\x7E\n₹’‘“”–—]/u.test(text) ||
    /https?:|www\.|[<>@]|\.{1}\d+\.\d+|(?:^|[^\d])\.\d|\d(?:[a-z]|\s*\/)|\b(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\w+teen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|billion|lakh[s]?|crore[s]?|half|double|twice|percent|negative|minus)\b/i.test(
      text,
    )
  )
    return null;
  const values = Object.values(facts.figures);
  const parts: Pattern = [];
  let cursor = 0;
  for (const match of text.matchAll(/-?[$₹]?-?\d+(?:,\d+)*(?:\.\d+)?%?/g)) {
    const raw = match[0],
      before = text.slice(cursor, match.index);
    if (
      /[\d$₹%]|[-–—+]\s*$/.test(before) ||
      raw.includes("--") ||
      raw.match(/-/g)?.length === 2
    )
      return null;
    const clean = raw.replace(/[$₹%-]/g, "");
    if (
      clean.includes(",") &&
      !/^(?:\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})*,\d{3})(?:\.\d+)?$/.test(clean)
    )
      return null;
    const n = numberOf(raw),
      digits = clean.split(".")[1]?.length ?? 0;
    const unit = (s: string) => s.match(/[₹$%]/)?.[0];
    const matches = values.flatMap((v, i) =>
      unit(v) === unit(raw) &&
      numberOf(v).toDecimalPlaces(digits, Decimal.ROUND_HALF_UP).eq(n)
        ? [i]
        : [],
    );
    if (!matches.length || new Set(matches.map((i) => values[i])).size > 1)
      return null;
    parts.push(before, matches[0]);
    cursor = match.index + raw.length;
  }
  const tail = text.slice(cursor);
  if (!parts.length || /[\d$₹%]/.test(tail)) return null;
  return [...parts, tail];
}
export function render(pattern: Pattern, facts: Facts) {
  const values = Object.values(facts.figures);
  return pattern.map((p) => (typeof p === "number" ? values[p] : p)).join("");
}
