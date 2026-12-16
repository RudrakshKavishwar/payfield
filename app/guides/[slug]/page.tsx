import { AUTHOR_NAME, AUTHOR_BIO } from "@/lib/site-config";
import { readFileSync } from "node:fs";
import { evaluate } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import Link from "next/link";
import { notFound } from "next/navigation";
import { guides } from "@/lib/guides";
import { tools } from "@/lib/tools";
import { meta, updated, origin } from "@/lib/seo/site";
import { Page } from "@/components/Page";
export const dynamicParams = false;
export function generateStaticParams() {
  return guides.map(([slug]) => ({ slug }));
}
type Props = { params: Promise<{ slug: string }> };
async function lookup({ params }: Props) {
  const { slug } = await params;
  return guides.find((row) => row[0] === slug) ?? notFound();
}
export async function generateMetadata(p: Props) {
  const [slug, name, summary] = await lookup(p);
  return meta("/guides/" + slug, name, summary);
}
export default async function Guide(p: Props) {
  const [slug, title, description, tool] = await lookup(p);
  const path = "/guides/" + slug;
  // Evaluate only version-controlled files selected by the static allowlist.
  const { default: Body } = await evaluate(
    readFileSync("content/guides/" + slug + ".mdx", "utf8"),
    { ...runtime },
  );
  const article = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: title,
        description,
        dateModified: updated,
        datePublished: updated,
        author: {
          "@type": "Person",
          name: AUTHOR_NAME,
          description: AUTHOR_BIO,
          url: new URL("/about", origin).href,
        },
        url: new URL(path, origin).href,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          ["Home", "/"],
          ["Guides", "/guides"],
          [title, path],
        ].map(([name, url], i) => ({
          "@type": "ListItem",
          position: i + 1,
          name,
          item: new URL(url, origin).href,
        })),
      },
    ],
  };
  return (
    <Page title={title} path={path}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(article).replaceAll("<", "\\u003c"),
        }}
      />
      <Link href="/guides">All guides</Link>
      <aside className="byline">
        Written by <Link href="/about">{AUTHOR_NAME}</Link>{" "}
        <span>{AUTHOR_BIO}</span> ·{" "}
        <Link href="/data-status">Source review status</Link>
      </aside>
      <div className="guidecopy">
        <Body />
      </div>
      <Link className="button" href={"/calculators/" + tool}>
        Open {tools[tool][0]} →
      </Link>
    </Page>
  );
}
