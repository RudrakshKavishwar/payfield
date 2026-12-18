import { Negotiation } from "@/components/Negotiation";
import { Page } from "@/components/Page";
import { meta } from "@/lib/seo/site";
import Link from "next/link";
const path = "/salary-negotiation",
  title = "Salary negotiation assistant";
export const metadata = meta(
  path,
  title,
  "Draft a salary negotiation email, counteroffer, HR call script or offer response in USD or INR. Edit and copy your message privately in your browser.",
);
export default function NegotiationPage() {
  return (
    <Page path={path} title={title}>
      <p>
        Turn an offer into a message you can send or practise. Templates run in
        your browser. Payfield doesn’t save your details or send them to an AI
        service.
      </p>
      <Negotiation />
      <h2>Before you reply</h2>
      <p>
        Check which parts of the offer are guaranteed. If an Indian offer lists
        annual CTC, ask for fixed pay and variable pay separately. For a US
        offer, check whether the figure includes a bonus or equity.
      </p>
      <p>
        Choose an achievement you can explain in a conversation. If you don’t
        have a target yet, leave it blank to ask about flexibility. Review the
        written terms before using the acceptance template.
      </p>
      <p>
        Compare take-home pay with the{" "}
        <Link href="/calculators/paycheck">US paycheck calculator</Link> or the{" "}
        <Link href="/in/calculators/in-hand-salary">
          India in-hand salary calculator
        </Link>
        .
      </p>
    </Page>
  );
}
