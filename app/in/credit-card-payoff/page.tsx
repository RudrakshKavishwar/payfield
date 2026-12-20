import Link from "next/link";
import { CreditCardPayoff } from "@/components/CreditCardPayoff";
import { meta, origin } from "@/lib/seo/site";
const title = "Credit card payoff calculator for India";
export const metadata = meta(
  "/in/credit-card-payoff",
  title,
  "Estimate credit card payoff time and interest in rupees, and compare extra monthly payments.",
);
export default function CreditCardIndiaPage() {
  return (
    <article className="calculator">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: title,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            url: new URL("/in/credit-card-payoff", origin).href,
          }).replaceAll("<", "\\u003c"),
        }}
      />
      <Link href="/in">← India home</Link>
      <p>For Indian taxpayers</p>
      <h1>{title}</h1>
      <p>
        Compare a fixed monthly payment with a larger payment to estimate payoff
        time and interest in rupees.
      </p>
      <CreditCardPayoff india />
      <section className="reading">
        <h2 id="method">How it’s calculated</h2>
        <p>
          Each month, interest equals the opening balance multiplied by the
          annual rate divided by twelve. The payment then reduces the balance.
          The final payment is limited to the balance and interest.
        </p>
        <p>
          This monthly estimate excludes purchases, fees, rate changes and daily
          interest calculations. Check your card agreement for the issuer’s
          method.
        </p>
      </section>
      <section id="sources">
        <h2>Official sources</h2>
        <a href="https://rbi.org.in/commonperson/images/FAME202426022024.pdf">
          Reserve Bank of India financial awareness handbook
        </a>
      </section>
      <p>Last updated 20 December 2026</p>
      <p>For informational purposes only. Not tax or financial advice.</p>
    </article>
  );
}
