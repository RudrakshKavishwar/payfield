import { HubPage, hubMeta } from "@/components/Local";
const hub = "take-home-pay";
export const metadata = hubMeta(hub);
export default function Route() {
  return <HubPage hub={hub} />;
}
