import { HubPage, hubMeta } from "@/components/Local";
const hub = "cost-of-living";
export const metadata = hubMeta(hub);
export default function Route() {
  return <HubPage hub={hub} />;
}
