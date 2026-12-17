import { SITE_NAME } from "@/lib/site-config";
import { meta, email } from "@/lib/seo/site";
import { Page } from "@/components/Page";
const path = "/contact",
  title = "Contact " + SITE_NAME + "";
export const metadata = meta(
  path,
  title,
  "Send a correction, broken link or accessibility report to " +
    SITE_NAME +
    " by email without sharing sensitive payroll details.",
);
export default function Info() {
  return (
    <Page path={path} title={title}>
      <p>
        Email <a href={"mailto:" + email}>{email}</a> to report a problem or
        suggest a topic. This link opens your email app.
      </p>
      <h2>What to include</h2>
      <p>
        For a data correction, include the page address, tax year and a link to
        the official table. For an accessibility issue, describe what you tried
        and which browser or assistive technology you used.
      </p>
      <p>
        Leave out Social Security numbers, account details, pay stubs and tax
        returns. We cannot review individual tax situations.
      </p>
    </Page>
  );
}
