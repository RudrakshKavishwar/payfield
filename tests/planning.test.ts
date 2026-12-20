import { expect, test } from "vitest";
import { studentLoan } from "../lib/calc/student-loan";
import { sipGoal } from "../lib/calc/in/sip-goal";
import { swp } from "../lib/calc/in/swp";
import { housing } from "../lib/calc/in/buy-vs-rent";
import { fixed } from "../lib/calc/money";
test("student debt with accelerated repayment", () => {
  // 1200 / (100 scheduled + 100 extra) = 6 months, zero interest.
  const r = studentLoan(1200, 0, 1, 100, "2026-01");
  expect(r.sooner).toBe(6);
  expect(r.payoff).toContain("06");
  expect(fixed(r.saved)).toBe("0.00");
  // First month at 1% costs $12. An immediate payoff avoids all further interest.
  expect(fixed(studentLoan(1200, 12, 1, 1500, "2026-01").interest)).toBe(
    "12.00",
  );
});
test("goal deposits start each month", () => {
  // Existing 120 and twelve 100 deposits at 0%.
  expect(fixed(sipGoal(1320, 120, 0, 1).monthly)).toBe("100.00");
  // Future value of an annuity due with 1% monthly interest.
  const f = 1.01 ** 12;
  expect(
    fixed(
      sipGoal(((100 * (f - 1)) / 0.01) * 1.01, 0, (f - 1) * 100, 1).monthly,
    ),
  ).toBe("100.00");
  expect(sipGoal(100, 120, 0, 1).monthly.isZero()).toBe(true);
});
test("withdrawals stop at depletion", () => {
  // 2 full payments and 50 left for the third.
  const a = swp(250, 100, 0, 1);
  expect(a.shortfall).toBe(3);
  expect(a.paid.toNumber()).toBe(250);
  expect(a.balance.toNumber()).toBe(0);
  // Exactly enough to pay 12 instalments.
  expect(swp(1200, 100, 0, 1).shortfall).toBe(0);
});
test("housing invests monthly savings and accounts for outstanding debt", () => {
  // Principal 2400 over two years at zero, rent 70. After a year buyer has 1200 equity and renter saves 360.
  const v = {
    price: 2400,
    term: 2,
    years: 1,
    rate: 0,
    down: 0,
    rent: 70,
    expenses: 0,
    fees: 0,
    appreciation: 0,
    rentGrowth: 0,
    investment: 0,
  };
  expect(housing(v).gap.toNumber()).toBe(840);
  // Cash purchase saves 840 in rent, gains 240, costs 100 upfront.
  expect(
    housing({ ...v, down: 2400, appreciation: 10, fees: 100 }).gap.toNumber(),
  ).toBe(980);
  expect(() => housing({ ...v, down: 2401 })).toThrow();
});
