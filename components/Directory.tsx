"use client";
import { useState } from "react";
import { index, type Entry } from "@/lib/search";
import type { Hub } from "@/lib/calc/local/catalog";
import { levels, payPath, titleAmount } from "@/lib/india";

const popular = [
  "california",
  "texas",
  "florida",
  "new-york",
  "pennsylvania",
  "illinois",
  "ohio",
  "georgia",
  "north-carolina",
  "michigan",
];
const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
export function Directory({ hub, entries }: { hub: Hub; entries: string[][] }) {
  const [query, setQuery] = useState("");
  const [titles, setTitles] = useState<Map<string, string>>();
  const state = hub === "take-home-pay",
    city = hub === "salary-needed-to-rent";
  const kind = state ? "state" : city ? "city" : "comparison";
  const path = (slug: string) => "/" + hub + "/" + slug;
  const picks = state
    ? popular
    : entries.slice(0, city ? 5 : 3).map(([slug]) => slug);
  const chips = picks.map((slug) => entries.find((e) => e[0] === slug)!);
  function load() {
    if (!titles)
      void index()
        .then((items: Entry[]) =>
          setTitles(new Map(items.map((x) => [x.url, x.title]))),
        )
        .catch(() => {
          /* Visible labels remain searchable offline. */
        });
  }
  const term = normalize(query);
  const results = entries
    .filter(([slug, label]) =>
      term
        ? normalize([label, slug, titles?.get(path(slug))].join(" ")).includes(
            term,
          )
        : !picks.includes(slug),
    )
    .sort((a, b) => a[1].localeCompare(b[1], "en"));
  const count = term ? results.length : entries.length;
  const link = ([slug, label]: string[]) => (
    <a key={slug} href={path(slug)}>
      {label}
    </a>
  );
  return (
    <section className="directory" aria-label={kind + " directory"}>
      <div className="filterline">
        <label>
          Filter by {state ? "state" : "city"}
          <input
            type="search"
            placeholder={state ? "Try Ohio" : "Try Austin"}
            onFocus={load}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <span role="status">
          {state && !term
            ? "50 states + DC (51)"
            : count + " " + (count === 1 ? kind : city ? "cities" : kind + "s")}
        </span>
      </div>
      {!term && (
        <div>
          <h2>Popular</h2>
          <div className="chips">{chips.map(link)}</div>
        </div>
      )}
      <h2>
        {term ? "Matches" : "More " + (city ? "cities" : kind + "s") + " A–Z"}
      </h2>
      <div className="directory-list">{results.map(link)}</div>
      {!count && (
        <p>
          No matches. Try another {state ? "state" : "city"} or clear the
          filter.
        </p>
      )}
    </section>
  );
}
export function SalaryLevels() {
  const [value, setValue] = useState("");
  const rows = levels.filter((n) => String(n).includes(value.trim()));
  return (
    <>
      <div className="chips scroll-chips">
        {[5, 8, 10, 15, 20, 30, 50].map((n) => (
          <a key={n} href={payPath(n)}>
            {titleAmount(n)}
          </a>
        ))}
      </div>
      <details className="levels">
        <summary>Browse all CTC levels</summary>
        <label>
          Filter CTC in lakh
          <input
            type="search"
            inputMode="numeric"
            placeholder="e.g. 15"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        </label>
        <table>
          <thead>
            <tr>
              <th scope="col">CTC</th>
              <th scope="col">Link</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((n) => (
              <tr key={n}>
                <th scope="row">{titleAmount(n)}</th>
                <td>
                  <a
                    href={payPath(n)}
                    aria-label={"View salary for " + titleAmount(n)}
                  >
                    View salary →
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p role="status">No matching CTC levels.</p>}
      </details>
    </>
  );
}
