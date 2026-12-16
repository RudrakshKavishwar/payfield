import { HubPage, hubMeta } from "@/components/Local";
const hub = "salary-needed-to-rent";
export const metadata = hubMeta(hub);
export default function Route() {
  return <HubPage hub={hub} />;
}
