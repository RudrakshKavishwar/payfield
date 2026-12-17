import { readFileSync } from "node:fs";
// Cross-check live robots, sitemap and banners against the built search artifact.
const entries: { url: string }[] = JSON.parse(
  readFileSync(".next/server/app/search-index.json.body", "utf8"),
);
const paths = new Set(entries.map((x) => x.url));
export const isIndexable = (path: string) => paths.has(path);
