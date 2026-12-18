import { isIndexable } from "../lib/seo/indexing";
import type { MetadataRoute } from "next";
import { pages } from "../lib/seo/paths";
import { origin, updated } from "../lib/seo/site";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return Object.keys(pages)
    .filter(isIndexable)
    .map((path) => ({
      url: new URL(path, origin).href,
      lastModified:
        path === "/salary-negotiation" ||
        path === "/in/calculators/tax-saving-optimizer" ||
        path === "/in/guides/how-to-choose-tax-regime"
          ? "2026-12-18"
          : path === "/in" || path.startsWith("/in/")
            ? "2026-12-17"
            : updated,
    }));
}
