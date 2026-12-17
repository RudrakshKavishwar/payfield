import Layout from "@/components/SiteLayout";
import Link from "next/link";
import { Page } from "@/components/Page";
import { meta } from "@/lib/seo/site";
const title = "Page not found";
export const metadata = {
  ...meta(
    "/404",
    title,
    "Find a paycheck, mortgage or rent calculator or browse all tools.",
  ),
  robots: { index: false },
};
export default function Missing() {
  return (
    <Layout>
      <Page path="/404" title={title}>
        <p>We couldn’t find that address. Try one of these calculators.</p>
        <ul>
          {["paycheck", "mortgage", "rent-affordability"].map((slug) => (
            <li key={slug}>
              <Link href={"/calculators/" + slug}>
                {slug.replaceAll("-", " ")} calculator
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/#calculators">Browse all calculators</Link>
      </Page>
    </Layout>
  );
}
