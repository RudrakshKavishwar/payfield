import { OfflineNotice } from "./AppOptions";
import { ExplainEnabled } from "./ExplainResult";
import { Header } from "./Header";
import { WebAnalytics } from "./WebAnalytics";
import { SITE_NAME } from "@/lib/site-config";
import { ConsentBanner } from "@/components/ConsentBanner";
import Link from "next/link";
import "@/app/globals.css";
export const metadata = {
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg", apple: "/payfield-180.png" },
  appleWebApp: { capable: true, title: "Payfield" },
  other: {
    "google-adsense-account": "ca-pub-6114166891346064",
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION?.trim() || undefined,
  },
};
export default function Layout({
  children,
  india = false,
}: {
  children: React.ReactNode;
  india?: boolean;
}) {
  return (
    <html lang={india ? "en-IN" : "en-US"} suppressHydrationWarning>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{const t=localStorage.getItem('payfield-theme');if(t==='dark'||t==='light'||t==='system')document.documentElement.dataset.theme=t}catch{}",
          }}
        />
        <a className="sr-only focus:not-sr-only" href="#content">
          Skip to content
        </a>
        <Header india={india} />
        <OfflineNotice />
        <main className="wrap" id="content">
          <ExplainEnabled value={process.env.AI_EXPLAIN_ENABLED === "true"}>
            {children}
          </ExplainEnabled>
        </main>
        <ConsentBanner scriptId={process.env.PLAUSIBLE_SCRIPT_ID?.trim()} />
        {process.env.NODE_ENV === "production" &&
          process.env.VERCEL_ENV === "production" && <WebAnalytics />}
        <footer>
          <div className="wrap">
            <strong>
              <Link href="/">{SITE_NAME} home</Link>
            </strong>
            <nav aria-label="Legal">
              <Link href="/data-status">Data status</Link>
              <Link href="/privacy">Privacy</Link>
              <Link href="/terms">Terms</Link>
              <Link href="/disclaimer">Disclaimer</Link>
            </nav>
            <p>
              {india
                ? "For informational purposes only. Not tax or financial advice."
                : "For informational purposes only. Not financial or tax advice."}
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
