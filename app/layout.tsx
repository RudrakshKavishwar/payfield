import { SITE_NAME } from "@/lib/site-config";
import { ConsentBanner } from "@/components/ConsentBanner";
import Link from "next/link";
import "./globals.css";
export const metadata = {
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION?.trim() || undefined,
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-US">
      <body>
        <a className="sr-only focus:not-sr-only" href="#content">
          Skip to content
        </a>
        <header>
          <div className="wrap flex items-center justify-between">
            <Link className="brand" href="/" aria-label={SITE_NAME + " home"}>
              <i aria-hidden="true" />
              {SITE_NAME}
            </Link>
            <nav aria-label="Main">
              <Link href="/#calculators">Calculators</Link>
              <Link href="/#locations">Places</Link>
              <Link href="/guides">Guides</Link>
              <Link href="/about">About</Link>
              <Link href="/contact">Contact</Link>
            </nav>
          </div>
        </header>
        <main className="wrap" id="content">
          {children}
        </main>
        <ConsentBanner scriptId={process.env.PLAUSIBLE_SCRIPT_ID?.trim()} />
        <footer>
          <div className="wrap">
            <strong>{SITE_NAME}</strong>
            <nav aria-label="Legal">
              <Link href="/data-status">Data status</Link>
              <Link href="/privacy">Privacy</Link>
              <Link href="/terms">Terms</Link>
              <Link href="/disclaimer">Disclaimer</Link>
            </nav>
            <p>For informational purposes only. Not financial or tax advice.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
