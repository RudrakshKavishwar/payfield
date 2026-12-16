import { positive, floorZero, type Value } from "./money";
export function rent(
  annual: Value,
  takeHome: Value,
  needs: Value,
  asking: Value,
) {
  const gross = positive(annual).div(12),
    net = positive(takeHome);
  return {
    traditional: gross.mul("0.30"),
    budget: floorZero(net.mul("0.5").minus(positive(needs))),
    required: positive(asking).mul(3).mul(12),
  };
}
