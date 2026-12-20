import { isIndexable } from "./indexing";
import { SITE_NAME, SITE_URL, CONTACT_EMAIL } from "../site-config";
import type { Metadata } from "next";
export const origin = new URL(SITE_URL);
export const email = CONTACT_EMAIL;
export const publisher = { "@id": new URL("/#organization", origin).href };
export const updated = "2026-12-16";
export const imageKey = (path: string) =>
  (path.slice(1).replaceAll("/", "--") || "home") + ".png";
export function meta(
  path: string,
  title: string,
  description: string,
): Metadata {
  const image = new URL("/share/" + imageKey(path), origin).href;
  const full = path === "/" ? title : title + " | " + SITE_NAME;
  return {
    robots: { index: isIndexable(path), follow: true },
    openGraph: {
      type: path.includes("/guides/") ? "article" : "website",
      title: full,
      description,
      url: new URL(path, origin),
      siteName: SITE_NAME,
      locale: path.startsWith("/in") ? "en_IN" : "en_US",
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title: full,
      description,
      images: [image],
    },
    title: full,
    description,
    alternates: { canonical: new URL(path, origin) },
  };
}
