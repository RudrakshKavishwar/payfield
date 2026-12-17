import { SITE_NAME } from "@/lib/site-config";
import { meta } from "@/lib/seo/site";
import { Page } from "@/components/Page";
const path = "/disclaimer",
  title = "Financial disclaimer";
export const metadata = meta(
  path,
  title,
  "Understand the limits of general payroll information and why actual withholding and annual tax liability can differ.",
);
export default function Info() {
  return (
    <Page path={path} title={title}>
      <p>
        {SITE_NAME} provides general educational information. Reading a page or
        contacting us does not establish a professional advisory relationship.
      </p>
      <h2>Why your pay stub can differ</h2>
      <p>
        Payroll withholding is money collected during the year. The amount due
        on a return depends on the full year of income, deductions and credits.
        Multiple jobs, a spouse’s earnings or a change in benefits can affect
        the comparison.
      </p>
      <p>
        Confirm payroll questions with your employer. For decisions about filing
        or changing withholding, consult a qualified tax professional who can
        review your circumstances.
      </p>
    </Page>
  );
}
