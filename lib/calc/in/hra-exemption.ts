import rules from "../../../data/in/hra.json";
import { amount, pct, D, floorZero, type Value } from "./money";
export type Hra = {
  salary: Value;
  received: Value;
  rent: Value;
  metro: boolean;
};
export function hraExemption(input: Hra) {
  const salary = amount(input.salary),
    received = amount(input.received),
    rentExcess = floorZero(
      amount(input.rent).minus(salary.mul(pct(rules.data.rentFloor))),
    ),
    locationLimit = salary.mul(
      pct(input.metro ? rules.data.metro : rules.data.other),
    );
  const exempt = D.min(received, rentExcess, locationLimit);
  return {
    received,
    rentExcess,
    locationLimit,
    exempt,
    taxable: received.minus(exempt),
  };
}
