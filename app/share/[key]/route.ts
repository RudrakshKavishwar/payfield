import { SITE_NAME } from "@/lib/site-config";
import { ImageResponse } from "next/og";
import { createElement as el } from "react";
import { pages } from "@/lib/seo/paths";
import { imageKey } from "@/lib/seo/site";
export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(pages).map((path) => ({ key: imageKey(path) }));
}
export async function GET(
  _: Request,
  { params }: { params: Promise<{ key: string }> },
) {
  const { key } = await params;
  const path = Object.keys(pages).find((x) => imageKey(x) === key);
  if (!path) return new Response(null, { status: 404 });
  const title = pages[path];
  const label = path.startsWith("/guides")
    ? "MONEY & CAREER GUIDES"
    : path.startsWith("/calculators/")
      ? "FINANCIAL CALCULATORS"
      : path.startsWith("/cost-of-living/")
        ? "COST OF LIVING"
        : "US MONEY & WORK";
  return new ImageResponse(
    el(
      "div",
      {
        style: {
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#103f37",
          color: "#fafaf4",
          padding: "72px 84px",
          fontWeight: 700,
        },
      },
      el(
        "div",
        { style: { display: "flex", alignItems: "center", fontSize: 47 } },
        ...[28, 42, 56].map((h) =>
          el("div", {
            key: h,
            style: {
              height: h,
              background: "#ffd080",
              width: 14,
              marginRight: 8,
              alignSelf: "flex-end",
            },
          }),
        ),
        el("span", { style: { marginLeft: 18 } }, "" + SITE_NAME + ""),
      ),
      el(
        "div",
        {
          style: {
            display: "flex",
            width: 1030,
            fontSize: title.length > 52 ? 70 : 82,
            lineHeight: 1.08,
            letterSpacing: -3,
          },
        },
        title,
      ),
      el(
        "div",
        {
          style: {
            display: "flex",
            borderTop: "2px solid #518477",
            paddingTop: 24,
            color: "#ffd080",
            fontSize: 26,
            letterSpacing: 3,
          },
        },
        label,
      ),
    ),
    { width: 1200, height: 630 },
  );
}
