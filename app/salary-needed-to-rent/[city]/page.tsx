import { Local, metadataFor, paramsFor } from "@/components/Local";
const hub = "salary-needed-to-rent";
export const dynamicParams = false;
export function generateStaticParams() {
  return paramsFor(hub, "city");
}
type Props = { params: Promise<{ city: string }> };
export async function generateMetadata({ params }: Props) {
  return metadataFor(hub, (await params).city);
}
export default async function Route({ params }: Props) {
  return <Local hub={hub} slug={(await params).city} />;
}
