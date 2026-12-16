export function AdSlot({ id }: { id: string }) {
  return process.env.NEXT_PUBLIC_ADS_ENABLED === "true" ? (
    <div id={id} aria-hidden="true" className="min-h-[250px]" />
  ) : null;
}
