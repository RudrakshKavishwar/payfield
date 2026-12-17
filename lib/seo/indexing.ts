import { estimate } from "../india";
import { states } from "../data/states";
export function isIndexable(path: string) {
  if (path.startsWith("/in/")) return !estimate(path);
  if (!path.startsWith("/take-home-pay/")) return true;
  return (
    states.find((s) => path === "/take-home-pay/" + s.data.slug)?.data
      .confidence === "complete"
  );
}
