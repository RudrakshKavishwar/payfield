import { SITE_NAME, AUTHOR_NAME, AUTHOR_BIO } from "@/lib/site-config";
import { meta } from "@/lib/seo/site";
import { Page } from "@/components/Page";
const path = "/about",
  title = "About " + SITE_NAME + "";
export const metadata = meta(
  path,
  title,
  "Learn how " +
    SITE_NAME +
    " selects US tax references, distinguishes payroll withholding from tax liability and handles corrections.",
);
export default function Info() {
  return (
    <Page path={path} title={title}>
      <h2>{AUTHOR_NAME}</h2>
      <p>{AUTHOR_BIO}</p>
      <p>
        {SITE_NAME} helps US workers read pay stubs and compare job offers.
        Start by matching the pay period on your statement to the hours and
        earnings it covers. Then check which deductions changed your taxable
        wages.
      </p>
      <h2>How we check figures</h2>
      <p>
        We use IRS tax tables and employer guidance alongside Social Security
        Administration wage data. We record the tax year and retrieval date
        separately. A format check can catch a gap between brackets, but a
        person still needs to compare each figure with the original table.
      </p>
      <p>
        If you spot an error, <a href="/contact">send a correction</a> with the
        source and tax year.
      </p>
    </Page>
  );
}
