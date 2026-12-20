export function Assumptions({
  items,
  target,
}: {
  items: [string, string][];
  target: string;
}) {
  return (
    <details className="note">
      <summary>Assumptions and inputs</summary>
      <dl>
        {items
          .filter(([, value]) => value !== "")
          .map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
      </dl>
      <a href={target}>Change inputs</a>
    </details>
  );
}
