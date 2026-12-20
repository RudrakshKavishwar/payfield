import { Page } from "@/components/Page";
import { CreditCardPayoff } from "@/components/CreditCardPayoff";
import { meta } from "@/lib/seo/site";

export const metadata = meta(
  "/credit-card-payoff",
  "Credit card payoff calculator",
  "Estimate credit card payoff time, interest and the effect of extra monthly payments.",
);
export default function CreditCardPage() {
  return (
    <Page path="/credit-card-payoff" title="Credit card payoff calculator">
      <p>
        Compare a fixed monthly payment with a larger payment to estimate payoff
        time and interest.
      </p>
      <CreditCardPayoff india={false} />
      <section className="reading">
        <h2 id="method">How it’s calculated</h2>
        <p>
          Each month, interest is the opening balance multiplied by the annual
          rate divided by twelve. The payment then reduces the balance. The last
          payment is limited to the remaining balance and interest.
        </p>
        <p>
          This simplified monthly estimate excludes purchases, fees, changes in
          rates and daily interest calculations. Check your card agreement for
          your issuer’s method.
        </p>
      </section>
    </Page>
  );
}
