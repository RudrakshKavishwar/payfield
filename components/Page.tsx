import { EstimateBanner } from "./EstimateBanner";
import { SITE_NAME } from "@/lib/site-config";
import Link from "next/link";
import { origin, updated as siteUpdated } from "@/lib/seo/site";
import { SourceList } from "./SourceList";
import { AdSlot } from "./AdSlot";
export function Page({
  path,
  title,
  children,
}: {
  path: string;
  title: string;
  children: React.ReactNode;
}) {
  const updated = path === "/salary-negotiation" ? "2026-12-18" : siteUpdated;
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type":
              path === "/about"
                ? "AboutPage"
                : path === "/contact"
                  ? "ContactPage"
                  : "WebPage",
            publisher: {
              "@type": "Organization",
              "@id": new URL("/#organization", origin).href,
              name: SITE_NAME,
              url: origin.href,
            },
            name: title,
            url: new URL(path, origin).href,
            dateModified: updated,
          }).replaceAll("<", "\\u003c"),
        }}
      />
      {path === "/" ? (
        children
      ) : (
        <article
          className={
            path.startsWith("/calculators/") ||
            path === "/data-status" ||
            path === "/salary-negotiation" ||
            path === "/guides"
              ? "calculator"
              : /^\/(take-home-pay|salary-needed-to-rent|cost-of-living)/.test(
                    path,
                  )
                ? "local"
                : undefined
          }
        >
          <Link href="/">&larr; Home</Link>
          <h1>{title}</h1>
          <EstimateBanner path={path} />
          {children}
        </article>
      )}
      <AdSlot id="before-sources" />
      {path === "/salary-negotiation" ? (
        <section id="sources" className="sources">
          <h2>Reference materials</h2>
          <p>
            These templates use your offer letter and the information you enter.
            They do not estimate market pay. For US wage comparisons, see the{" "}
            <a href="https://www.bls.gov/oes/">
              Bureau of Labor Statistics occupational wage tables
            </a>
            .
          </p>
        </section>
      ) : (
        <SourceList />
      )}
      <p className="stamp">
        Last updated{" "}
        <time dateTime={updated}>
          {new Intl.DateTimeFormat("en-US", {
            dateStyle: "long",
            timeZone: "UTC",
          }).format(new Date(updated))}
        </time>{" "}
        · Data
        <Link href="/data-status">review status</Link>
      </p>
    </>
  );
}
