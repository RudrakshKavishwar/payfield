import { readFileSync, readdirSync, statSync } from "node:fs";
import { audit } from "../lib/seo/quality.ts";
import { join, resolve } from "node:path";

const root = resolve(
  import.meta.dirname,
  "..",
  process.env.NEXT_DIST_DIR?.trim() || ".next",
  "server",
  "app",
);
function output(name: string, directory = false) {
  const path = join(root, name);
  const stat = statSync(path, { throwIfNoEntry: false });
  if (directory ? !stat?.isDirectory() : !stat?.isFile()) {
    console.error(
      "Page audit failed. Missing Next.js build output at " +
        path +
        ". Run pnpm build locally before pnpm check:pages, or run pnpm verify:all. For a custom build directory, set NEXT_DIST_DIR to the Next.js distDir.",
    );
    process.exit(1);
  }
  return path;
}
output(".", true);
const excluded = new Set<string>();
const documents = new Map<string, string>();
const unique = [
  new Set<string>(),
  new Set<string>(),
  new Set<string>(),
  new Set<string>(),
];
function read(path: string) {
  const html = readFileSync(path, "utf8");
  const fields = [
    /<title>(.*?)<\/title>/g,
    /<meta name="description" content="([^"]+)"/g,
    /<h1[^>]*>(.*?)<\/h1>/gs,
    /<link rel="canonical" href="([^"]+)"/g,
  ];
  fields.forEach((pattern, i) => {
    const matches = [...html.matchAll(pattern)];
    const v = matches[0]?.[1];
    if (matches.length !== 1 || !v || unique[i].has(v))
      throw Error("Missing or duplicated " + pattern + " in " + path);
    unique[i].add(i === 3 ? new URL(v).href : v);
  });
  for (const term of [
    "application/ld+json",
    'property="og:image"',
    'name="twitter:card"',
    "Last updated",
    'id="sources"',
    ...(path.includes(join("app", "in") + ".html") ||
    path.includes(
      join("app", "in") + (process.platform === "win32" ? "\\" : "/"),
    )
      ? [
          'lang="en-IN"',
          "For Indian taxpayers",
          "For informational purposes only. Not tax or financial advice.",
        ]
      : ["For informational purposes only. Not financial or tax advice."]),
  ])
    if (!html.includes(term)) throw Error("Missing " + term + " on " + path);
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)![1];
  const route = new URL(canonical).pathname;
  const structured = [
    ...html.matchAll(
      /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g,
    ),
  ]
    .map(([, json]) => JSON.stringify(JSON.parse(json)))
    .join("\n");
  for (const type of ["WebSite", "Organization", "Person", "SearchAction"]) {
    const count = structured.split('"@type":"' + type + '"').length - 1;
    const expected =
      route === "/" && ["WebSite", "Organization"].includes(type) ? 1 : 0;
    if (count !== expected)
      throw Error("Unexpected " + type + " count on " + route);
  }
  documents.set(route, html);
  const directives = [...html.matchAll(/<meta\b[^>]*>/gi)]
    .map(([tag]) => tag)
    .filter((tag) => /\bname="(?:robots|googlebot)"/i.test(tag));
  const noindex = directives.some((tag) =>
    /\bcontent="[^"]*\b(?:noindex|none)\b/i.test(tag),
  );
  if (route === "/" && noindex) throw Error("Homepage denies indexing");
  const usResult =
    route === "/credit-card-payoff" ||
    /^\/(calculators|take-home-pay|salary-needed-to-rent|cost-of-living)\//.test(
      route,
    );
  const indiaResult =
    route === "/in" ||
    route === "/in/credit-card-payoff" ||
    /^\/in\/(calculators|in-hand-salary|emi)\//.test(route);
  if (
    (usResult && noindex) !== html.includes('data-estimate="true"') ||
    indiaResult !== html.includes('class="estimate-label">Estimate</span>')
  )
    throw Error("Unexpected estimate notice on " + route);
  if (noindex) excluded.add(new URL(canonical).href);
  return html;
}
for (const key of [
  "index",
  "guides",
  "data-status",
  "financial-calendar",
  "emergency-fund",
  "credit-card-payoff",
  "contact",
  "terms",
  "about",
  "privacy",
  "disclaimer",
  "take-home-pay",
  "salary-needed-to-rent",
  "cost-of-living",
])
  read(output(key + ".html"));
read(output(join("in", "credit-card-payoff.html")));
for (const [hub, expected] of Object.entries({
  "take-home-pay": 51,
  "salary-needed-to-rent": 50,
  "cost-of-living": 30,
  calculators: 13,
  guides: 10,
})) {
  const files = readdirSync(output(hub, true)).filter((f) =>
    f.endsWith(".html"),
  );
  if (files.length !== expected)
    throw Error("Expected " + expected + " pages under " + hub);
  const group: Record<string, string> = {};
  for (const f of files) {
    const html = read(output(join(hub, f)));
    if (hub === "guides") {
      const body =
        html.match(/<div class="guidecopy">([\s\S]*?)<\/div>/)?.[1] ?? "";
      const count = body
        .replace(/<h2>.*?<\/h2>/gs, " ")
        .replace(/<[^>]*>/g, " ")
        .trim()
        .split(/\s+/).length;
      if (
        count < 800 ||
        count > 1200 ||
        !/href="https:\/\/([\w-]+\.)*(irs|ssa|bls|bea|huduser)\.gov\//.test(
          body,
        )
      )
        throw Error(f + " guide length or citation " + count);
      console.log(f, count);
      continue;
    }
    if (hub === "calculators") continue;
    const prose =
      html.match(/<div data-editorial="body">([\s\S]*?)<\/div>/)?.[1] ?? "";
    group[f] = [...prose.matchAll(/<p>([\s\S]*?)<\/p>/g)]
      .map((m) => m[1].replace(/<[^>]*>|&\w+;|&#\d+;/g, " "))
      .join(" ");
  }
  if (hub !== "calculators" && hub !== "guides") console.log(hub, audit(group));
}
read(output("in.html"));
const indiaGroups: Record<string, Record<string, string>> = {
  salary: {},
  emi: {},
};
for (const [folder, count] of Object.entries({
  calculators: 14,
  "in-hand-salary": 25,
  guides: 9,
  emi: 6,
})) {
  const directory = output(join("in", folder), true);
  const files = readdirSync(directory, {
    recursive: true,
    encoding: "utf8",
  }).filter((x) => x.endsWith(".html"));
  if (files.length !== count)
    throw Error("Unexpected India route count " + folder);
  for (const file of files) {
    const html = read(output(join("in", folder, file)));

    if (folder === "guides") {
      const body =
        html.match(/<div class="guidecopy">([\s\S]*?)<\/div>/)?.[1] ?? "";
      const words = body
        .replace(/<h2>.*?<\/h2>/gs, " ")
        .replace(/<[^>]*>/g, " ")
        .trim()
        .split(/\s+/).length;
      const links = [...body.matchAll(/href="([^"]+)"/g)];
      if (
        words < 800 ||
        words > 1000 ||
        !links.length ||
        links.some(
          (m) =>
            !/^https:\/\/([\w-]+\.)*(egazette.gov.in|incometax.gov.in|epfindia.gov.in|mahagst.gov.in|tgct.gov.in|rbi.org.in|cbic.gov.in|gstcouncil.gov.in|nsiindia.gov.in|indiapost.gov.in)\//.test(
              m[1],
            ),
        )
      )
        throw Error(file + " India guide length or citations " + words);
      console.log(file, words);
    } else if (folder !== "calculators") {
      const prose =
        html.match(/data-editorial="body">([\s\S]*?)<\/div>/)?.[1] ?? "";
      indiaGroups[folder === "emi" ? "emi" : "salary"][file] = [
        ...prose.matchAll(/<p>([\s\S]*?)<\/p>/g),
      ]
        .map((m) => m[1].replace(/<[^>]*>|&\w+;|&#\d+;/g, " "))
        .join(" ");
    }
  }
}
for (const [key, group] of Object.entries(indiaGroups)) {
  const report = audit(group);
  if (report.max >= 0.8)
    throw Error("India similarity limit " + report.closest);
  console.log("India", key, report);
}
console.log(
  "Checked unique metadata and page requirements on",
  unique[0].size,
  "pages",
);
const xml = readFileSync(output("sitemap.xml.body"), "utf8");
const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
if (
  !urls.some((url) => new URL(url).pathname === "/") ||
  urls.length !== unique[3].size - excluded.size ||
  new Set(urls).size !== urls.length ||
  xml.split("<lastmod>").length !== urls.length + 1 ||
  !readFileSync(output("robots.txt.body"), "utf8").includes("sitemap.xml")
)
  throw Error("Invalid crawler metadata");
for (const url of urls) {
  if (excluded.has(url) || !unique[3].has(url))
    throw Error("Unexpected sitemap URL " + url);
  const key = new URL(url).pathname.slice(1).replaceAll("/", "--") || "home";
  const png = readFileSync(output(join("share", key + ".png.body")));
  if (png.readUInt32BE(16) !== 1200 || png.readUInt32BE(20) !== 630)
    throw Error("Invalid image " + key);
}

const search: { url: string }[] = JSON.parse(
  readFileSync(output("search-index.json.body"), "utf8"),
);
const allowed = new Set(urls.map((url) => new URL(url).pathname));
if (
  search.length !== allowed.size ||
  search.some(({ url }) => !allowed.delete(url))
)
  throw Error("Search index differs from sitemap");
let links = 0;
for (const [route, html] of documents) {
  for (const [, href] of html.matchAll(/<a [^>]*?href="([/#][^"]*)"/g)) {
    const target = new URL(href, "https://local.test" + route);
    const destination = documents.get(target.pathname);
    if (
      !destination ||
      (target.hash &&
        !destination.includes('id="' + target.hash.slice(1) + '"'))
    )
      throw Error("Broken link " + route + " -> " + href);
    links++;
  }
}
console.log(
  "Internal links",
  links,
  "indexable",
  urls.length,
  "noindex",
  excluded.size,
);
