import { indexingWarning } from "@/lib/seo/indexing";
export function EstimateBanner({ path }: { path: string }) {
  if (
    path !== "/credit-card-payoff" &&
    !/^\/(calculators|take-home-pay|salary-needed-to-rent|cost-of-living)\/[^/]+$/.test(
      path,
    )
  )
    return null;
  const warning = indexingWarning(path);
  return warning ? (
    <p className="note verification-warning" data-estimate="true">
      <strong>Estimate.</strong> {warning}
    </p>
  ) : null;
}
