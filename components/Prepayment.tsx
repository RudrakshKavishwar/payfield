import type { prepayment } from "@/lib/calc/prepayment";
export function Prepayment({
  plan,
  once = false,
}: {
  plan?: ReturnType<typeof prepayment>;
  once?: boolean;
}) {
  if (!plan || !plan.original) return null;
  return (
    <section className="loan-impact" aria-label="Prepayment comparison">
      <h3>Prepayment impact</h3>
      {[
        ["Original schedule", plan.original, plan.before, 100],
        ["With extra principal", plan.actual, plan.after, plan.width],
      ].map(([title, months, interest, width]) => (
        <div key={title} className="loan-track">
          <div>
            {title}
            <b>
              {months} {months === 1 ? "month" : "months"}
            </b>
          </div>
          <div aria-hidden="true">
            <span style={{ width: width + "%" }} />
          </div>
          <span>{interest} interest</span>
        </div>
      ))}
      <div className="loan-gain" aria-live="polite">
        <div>
          Interest saved<strong>{plan.saved}</strong>
        </div>
        <div>
          Time saved
          <strong>
            {plan.months} {plan.months === 1 ? "month" : "months"}
          </strong>
        </div>
      </div>
      <p>
        {once
          ? "Change extra principal and the prepayment month"
          : "Change the extra monthly principal"}{" "}
        to compare payoff times. Interest only, excluding fees and insurance.
      </p>
    </section>
  );
}
