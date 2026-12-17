import Link from "next/link";
import { SITE_NAME } from "@/lib/site-config";
import { readFileSync, readdirSync } from "node:fs";
import { meta } from "@/lib/seo/site";
import { Page } from "@/components/Page";
const title = "Data sources and review status";
export const metadata = meta(
  "/data-status",
  title,
  "Inspect every " +
    SITE_NAME +
    " dataset, its original source, retrieval date, tax year and manual verification status.",
);
export default function Status() {
  const files = readdirSync("data", { recursive: true, encoding: "utf8" })
    .filter((x) => x.endsWith(".json"))
    .sort();
  return (
    <Page path="/data-status" title={title}>
      <p>
        Files pass structural checks before publication. Pending means the owner
        still needs to check the figures against the linked source. A reviewed
        file can still have documented gaps.
      </p>
      <p>
        The tax year identifies the calculator release. BLS wages and BEA price
        indexes use the observation years shown below. The city selection uses
        employment, so population is intentionally blank.
      </p>
      <p>
        <Link href="/in">India calculators</Link> use the six files under in/.
        For tax year 2026–27, the EPF interest assumption and professional tax
        in unsupported locations require manual input. PPF projections hold the
        current rate constant.
      </p>
      <div
        className="scroller"
        tabIndex={0}
        role="region"
        aria-label="Dataset status"
      >
        <table>
          <thead>
            <tr>
              {[
                "File",
                "Tax year",
                "Observation",
                "Retrieved",
                "Review",
                "Source",
              ].map((h) => (
                <th key={h} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {files.map((file) => {
              const f = JSON.parse(readFileSync("data/" + file, "utf8"));
              return (
                <tr key={file}>
                  <th scope="row">{file.replaceAll("\\", "/")}</th>
                  <td>{f.taxYear}</td>
                  <td>
                    {f.data.observationYear ??
                      (file === "pairs.json" ? "2025" : "—")}
                  </td>
                  <td>{f.retrievedAt}</td>
                  <td>{f.verified ? "Verified" : "Pending"}</td>
                  <td>
                    <a href={f.source}>{new URL(f.source).hostname} ↗</a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Page>
  );
}
