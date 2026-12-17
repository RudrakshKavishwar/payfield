import { EstimateBanner } from "./EstimateBanner";
import { SITE_NAME } from "@/lib/site-config";
import Link from "next/link";
import { origin, updated } from "@/lib/seo/site";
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
        <>
          <EstimateBanner path={path} />
          {children}
        </>
      ) : (
        <article
          className={
            path.startsWith("/calculators/") ||
            path === "/data-status" ||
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
      <SourceList />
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
