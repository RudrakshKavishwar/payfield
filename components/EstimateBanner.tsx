import { indexingWarning } from "@/lib/seo/indexing";
export function EstimateBanner({ path }: { path: string }) {
  const warning = indexingWarning(path);
  return warning ? (
    <p className="note verification-warning" data-estimate="true">
      <strong>Estimate.</strong> {warning}
    </p>
  ) : null;
}
