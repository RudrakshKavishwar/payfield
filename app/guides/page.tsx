import Link from "next/link";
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
      <div className="toolgrid">
        {guides.map(([slug, name, description]) => (
          <Link prefetch={false} key={slug} href={"/guides/" + slug}>
            <strong>{name} →</strong>
            <p>{description}</p>
          </Link>
        ))}
      </div>
    </Page>
  );
}
