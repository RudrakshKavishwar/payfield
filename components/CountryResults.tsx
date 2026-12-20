import type { Result } from "@/lib/calc/results";
import "./countries.css";
export function CountryResults({
  data,
}: {
  data: NonNullable<Result["comparison"]>;
}) {
  return (
    <div className="results country-results" aria-live="polite">
      <h2>Monthly comparison</h2>
      <div className="country-pair">
        {(
          [
            ["India", data.india],
            ["United States", data.us],
          ] as const
        ).map(([name, side]) => (
          <div key={name}>
            <h3>{name}</h3>
            Take-home<strong>{side.net}</strong>
            Cash after expenses<strong>{side.remaining ?? "—"}</strong>
            Share left<strong>{side.share ?? "—"}</strong>
          </div>
        ))}
      </div>
      <h3>Purchasing power</h3>
      <p>Months of local expenses covered by one month of take-home pay</p>
      {(
        [
          ["India", data.india],
          ["US", data.us],
        ] as const
      ).map(([label, side]) => (
        <div key={label} className="coverage">
          <span>{label}</span>
          <div>
            <span style={{ width: side.width + "%" }} />
          </div>
          <b>{side.coverage ?? "—"}</b>
        </div>
      ))}
      <p className="comparison-summary">{data.summary}</p>
      {data.equivalent && (
        <p>
          US monthly take-home needed to match India’s purchasing power{" "}
          <b>{data.equivalent}</b>
        </p>
      )}
      {data.converted ? (
        <p>
          Monthly cash difference (US minus India) <b>{data.converted}</b>
        </p>
      ) : (
        <p>
          Enter both budgets and a rupees-per-dollar rate to compare cash in the
          same currency.
        </p>
      )}
    </div>
  );
}
