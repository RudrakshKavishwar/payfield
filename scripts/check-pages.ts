import { readFileSync, readdirSync } from "node:fs";
import { audit } from "../lib/seo/quality.ts";
const root = ".next/server/app/";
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
    '"@type":"Organization"',
    'property="og:image"',
    'name="twitter:card"',
    "Last updated",
    'id="sources"',
    "For informational purposes only. Not financial or tax advice.",
  ])
    if (!html.includes(term)) throw Error("Missing " + term + " on " + path);
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)![1];
  const route = new URL(canonical).pathname;
  documents.set(route, html);
  const noindex = /<meta name="robots" content="[^"]*noindex/.test(html);
  if (noindex) excluded.add(new URL(canonical).href);
  return html;
}
for (const key of [
  "index",
  "guides",
  "data-status",
  "contact",
  "terms",
  "about",
  "privacy",
  "disclaimer",
  "take-home-pay",
  "salary-needed-to-rent",
  "cost-of-living",
])
  read(root + key + ".html");
for (const [hub, expected] of Object.entries({
  "take-home-pay": 51,
  "salary-needed-to-rent": 50,
  "cost-of-living": 30,
  calculators: 10,
  guides: 10,
})) {
  const files = readdirSync(root + hub).filter((f) => f.endsWith(".html"));
  if (files.length !== expected)
    throw Error("Expected " + expected + " pages under " + hub);
  const group: Record<string, string> = {};
  for (const f of files) {
    const html = read(root + hub + "/" + f);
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
console.log(
  "Checked unique metadata and page requirements on",
  unique[0].size,
  "pages",
);
const xml = readFileSync(root + "sitemap.xml.body", "utf8");
const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
if (
  urls.length !== unique[3].size - excluded.size ||
  new Set(urls).size !== urls.length ||
  xml.split("<lastmod>").length !== urls.length + 1 ||
  !readFileSync(root + "robots.txt.body", "utf8").includes("sitemap.xml")
)
  throw Error("Invalid crawler metadata");
for (const url of urls) {
  if (excluded.has(url) || !unique[3].has(url))
    throw Error("Unexpected sitemap URL " + url);
  const key = new URL(url).pathname.slice(1).replaceAll("/", "--") || "home";
  const png = readFileSync(root + "share/" + key + ".png.body");
  if (png.readUInt32BE(16) !== 1200 || png.readUInt32BE(20) !== 630)
    throw Error("Invalid image " + key);
}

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
  "sitemap",
  urls.length,
  "noindex",
  excluded.size,
);
