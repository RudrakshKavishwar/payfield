import { SITE_NAME } from "@/lib/site-config";
import { meta } from "@/lib/seo/site";
import { Page } from "@/components/Page";
const path = "/privacy",
  title = "Privacy policy";
export const metadata = meta(
  path,
  title,
  "Read what happens to web requests and email messages when you visit " +
    SITE_NAME +
    " or contact us.",
);
export default function Info() {
  return (
    <Page path={path} title={title}>
      <p>
        You can read this site without an account. No advertising scripts run.
      </p>
      <h2>Appearance and offline access</h2>
      <p>
        Your browser can remember your theme on this device. Payfield caches
        selected public calculator pages and their display files for offline
        use. The offline cache does not save your form entries or results. Clear
        site data in your browser to remove the cached files and theme
        preference.
      </p>
      <h2>Result explanations</h2>
      <p>
        The standard explanation runs in your browser. Where the optional AI
        feature is available, selecting it sends only labelled calculator
        figures to Anthropic, a third-party AI provider. We do not send your
        questions, contact details or form entries to the model. Payfield does
        not log or permanently store these figures or explanations. A brief
        in-memory cache reuses wording with the figures removed. The provider
        processes requests under its own data handling terms.
      </p>
      <h2>Page views</h2>
      <p>
        We use Vercel Web Analytics to count page views on our live site. These
        statistics are aggregated and cookieless. We do not store personal data
        in these reports or send calculator inputs. We remove query strings and
        fragments from page addresses before counting views. See{" "}
        <a href="https://vercel.com/docs/analytics/privacy-policy">
          Vercel’s analytics privacy information
        </a>{" "}
        for details.
      </p>
      <h2>Optional Plausible analytics</h2>
      <p>
        Where optional Plausible analytics are offered, the script loads only
        after you allow page statistics. Plausible receives page addresses and
        browser information. We do not send calculator inputs as events.
        Declining has no effect on tools. Reload to reset your Plausible choice.
        This choice applies only to Plausible.
      </p>
      <h2>Web requests</h2>
      <p>
        Serving a page sends technical details such as your IP address, browser
        information and requested URL to the hosting provider. The provider may
        log requests for operation and security. Linked government websites have
        their own privacy policies.
      </p>
      <p>
        Email includes your address and whatever you choose to send. We use it
        to handle your request. <a href="/contact">Contact us</a> to ask about a
        message or request its deletion.
      </p>
    </Page>
  );
}
