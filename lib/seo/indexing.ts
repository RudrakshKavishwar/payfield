import { states } from "../data/states";
export function isIndexable(path: string) {
  if (!path.startsWith("/take-home-pay/")) return true;
  return (
    states.find((s) => path === "/take-home-pay/" + s.data.slug)?.data
      .confidence === "complete"
  );
}
