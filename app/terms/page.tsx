import { SITE_NAME } from "@/lib/site-config";
import { meta } from "@/lib/seo/site";
import { Page } from "@/components/Page";
const path = "/terms",
  title = "Terms of use";
export const metadata = meta(
  path,
  title,
  "Review the terms for using " +
    SITE_NAME +
    " references, checking publication dates and following external links.",
);
export default function Info() {
  return (
    <Page path={path} title={title}>
      <p>
        Use this site for general education. Check the applicable tax year and
        the original agency publication before relying on a figure. We may
        update or remove material as guidance changes.
      </p>
      <h2>Responsible use</h2>
      <p>
        Do not disrupt the site, attempt to interfere with other readers or
        misrepresent our material as an official government determination.
      </p>
      <p>
        External links are provided for reference. We do not control the content
        or availability of linked sites.{" "}
        <a href="/contact">Report broken links here</a>.
      </p>
    </Page>
  );
}
