import Link from "next/link";
import { SITE_NAME } from "@/lib/site-config";
import { meta } from "@/lib/seo/site";
import { Page } from "@/components/Page";
const path = "/about",
  title = "About " + SITE_NAME;
export const metadata = meta(
  path,
  title + ": how our calculators work",
  "Learn how " +
    SITE_NAME +
    " selects US tax references, distinguishes payroll withholding from tax liability and handles corrections.",
);
export default function Info() {
  return (
    <Page path={path} title={title}>
      <p>
        <Link href="/" className="font-bold underline">
          {SITE_NAME}
        </Link>{" "}
        helps people in the United States and India compare job offers,
        understand deductions and plan for expenses such as rent and loan
        payments. You can change assumptions and see the effect on a budget
        without creating an account.
      </p>
      <h2>How estimates work</h2>
      <p>
        Our calculators use published schedules and the amounts you enter. We
        calculate with decimal arithmetic and round money for display. We test
        examples against independent calculations, including values on either
        side of tax thresholds. A salary projection estimates annual liability.
        Employer withholding and the amount on any one payslip can differ.
      </p>
      <h2>Where the figures come from</h2>
      <p>
        US calculations draw on the IRS, Social Security Administration and
        state tax authorities. Housing and wage comparisons use HUD, BEA and BLS
        publications. India tools use official legislation and guidance from the
        Income Tax Department, EPFO, state authorities and other public
        agencies. Each calculator links to its references.
      </p>
      <h2>When we update the site</h2>
      <p>
        We review US tax tables each January and Indian tax rules for the
        financial year starting in April. We check new releases for changes to
        local costs, wages and savings rates. A review of the sources does not
        certify every figure. The <a href="/data-status">data status page</a>{" "}
        lists retrieval dates and records awaiting verification.
      </p>
      <p>
        If you find an error, <a href="/contact">send a correction</a> with the
        page address, relevant tax year and official reference. Please omit
        private financial details.
      </p>
    </Page>
  );
}
