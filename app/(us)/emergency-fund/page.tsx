import { EmergencyFund } from "@/components/EmergencyFund";
import { Page } from "@/components/Page";
import { meta } from "@/lib/seo/site";

export const metadata = meta(
  "/emergency-fund",
  "Emergency fund calculator",
  "Estimate your emergency savings goal and how long it will take to reach it.",
);
export default function EmergencyFundPage() {
  return (
    <Page path="/emergency-fund" title="Emergency fund calculator">
      <p>Plan a cash reserve around your essential monthly expenses.</p>
      <EmergencyFund />
      <section className="reading">
        <h2 id="method">How it’s calculated</h2>
        <p>
          Multiply monthly expenses by your target months. Subtract existing
          savings, then divide the remainder by monthly savings and round up to
          a whole month.
        </p>
      </section>
    </Page>
  );
}
