import { validateSite } from "./lib/site-config";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
const config = {
  experimental: { globalNotFound: true },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy-Report-Only",
            value:
              "default-src 'self'; script-src 'self' 'unsafe-inline' https://plausible.io; connect-src 'self' https://plausible.io; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
          },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
  serverExternalPackages: ["@mdx-js/mdx"],
  devIndicators: false as const,
  outputFileTracingRoot: process.cwd(),
  turbopack: { root: process.cwd() },
};
export default function setup(phase: string) {
  if (phase === PHASE_PRODUCTION_BUILD) validateSite();
  return config;
}
