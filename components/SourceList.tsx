import federal from "@/data/federal.json";
import fica from "@/data/fica.json";
export function SourceList() {
  return (
    <section id="sources" className="sources">
      <h2>Official sources</h2>
      <ul>
        {[
          [federal.source, "IRS Revenue Procedure 2025-32"],
          [federal.data.newsroom, "IRS inflation adjustments"],
          [fica.source, "SSA wage base"],
          [fica.data.medicareSource, "IRS Publication 15"],
        ].map(([href, label]) => (
          <li key={href}>
            <a href={href}>{label} ↗</a>
          </li>
        ))}
      </ul>
    </section>
  );
}
