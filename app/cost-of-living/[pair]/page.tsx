import { Local, metadataFor, paramsFor } from "@/components/Local";
const hub = "cost-of-living";
export const dynamicParams = false;
export function generateStaticParams() {
  return paramsFor(hub, "pair");
}
type Props = { params: Promise<{ pair: string }> };
export async function generateMetadata({ params }: Props) {
  return metadataFor(hub, (await params).pair);
}
export default async function Route({ params }: Props) {
  return <Local hub={hub} slug={(await params).pair} />;
}
