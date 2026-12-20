import { Page } from "@/components/Page";
import { meta } from "@/lib/seo/site";

export const metadata = meta(
  "/financial-calendar",
  "Financial calendar for India and the US",
  "Review selected India and US tax and savings dates with links to official sources.",
);
export default function CalendarPage() {
  return (
    <Page path="/financial-calendar" title="Financial calendar">
      <p>
        Selected dates for individual taxpayers. Eligibility, extensions and
        disaster relief can change your deadline. Check the official source for
        your situation.
      </p>
      <p>Sources checked December 20, 2026. Dates await manual review.</p>
      <h2>India</h2>
      <p>
        <strong>March 15, 2027</strong> — Advance tax for eligible taxpayers
        using the presumptive taxation scheme for FY 2026–27.{" "}
        <a href="https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/tax-payments-faq">
          Income Tax Department guidance
        </a>
      </p>
      <h2>United States</h2>
      <p>
        <strong>January 15, 2027</strong> — Final 2026 estimated tax payment for
        many taxpayers.{" "}
        <a href="https://www.irs.gov/faqs/estimated-tax">
          IRS estimated tax guidance
        </a>
      </p>
      <p>
        <strong>April 15, 2027</strong> — Federal individual income tax return
        and payment deadline for 2026.{" "}
        <a href="https://www.irs.gov/payments/pay-taxes-on-time">
          IRS filing and payment guidance
        </a>
      </p>
      <p>
        <strong>April 15, 2027</strong> — 2026 IRA contribution deadline for
        most people.{" "}
        <a href="https://www.irs.gov/instructions/i8606">
          IRS Form 8606 instructions
        </a>
      </p>
      <p>For informational purposes only. Not financial or tax advice.</p>
    </Page>
  );
}
