import { Local, metadataFor, paramsFor } from "@/components/Local";
const hub = "take-home-pay";
export const dynamicParams = false;
export function generateStaticParams() {
  return paramsFor(hub, "state");
}
type Props = { params: Promise<{ state: string }> };
export async function generateMetadata({ params }: Props) {
  return metadataFor(hub, (await params).state);
}
export default async function Route({ params }: Props) {
  return <Local hub={hub} slug={(await params).state} />;
}
