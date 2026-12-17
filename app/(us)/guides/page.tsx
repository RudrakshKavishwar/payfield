import { Card } from "@/components/Card";

import { guides } from "@/lib/guides";
import { Page } from "@/components/Page";
import { meta } from "@/lib/seo/site";
const title = "Money and career guides";
export const metadata = meta(
  "/guides",
  title,
  "Explore practical US guides to comparing offers, reading a paycheck, deciding what to spend on housing and managing debt.",
);
export default function Guides() {
  return (
    <Page path="/guides" title={title}>
      <div className="card-grid">
        {guides.map(([slug]) => (
          <Card key={slug} href={"/guides/" + slug} />
        ))}
      </div>
    </Page>
  );
}
