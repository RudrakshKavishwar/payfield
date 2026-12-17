import { IndiaPage, indiaMeta } from "@/components/IndiaPage";
import { indiaPages } from "@/lib/india";
export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(indiaPages)
    .filter((x) => x !== "/in")
    .map((x) => ({ segments: x.split("/").slice(2) }));
}
type Props = { params: Promise<{ segments: string[] }> };
async function path(p: Props) {
  return "/in/" + (await p.params).segments.join("/");
}
export async function generateMetadata(p: Props) {
  return indiaMeta(await path(p));
}
export default async function Route(p: Props) {
  return <IndiaPage path={await path(p)} />;
}
