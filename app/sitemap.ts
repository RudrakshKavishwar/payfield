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
      lastModified: updated,
    }));
}
