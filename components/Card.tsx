import Link from "next/link";
import { directoryItem } from "@/lib/directory";
const icons: Record<string, string> = {
  "credit-card-payoff": "M2 5h20v14H2zM2 10h20M6 15h4",
  "emergency-fund": "M4 8h16v12H4zM8 8V5h8v3M12 11v6m-3-3h6",
  "tax-saving-optimizer":
    "M3 6h7m4 0h7M3 12h2m4 0h12M3 18h12m4 0h2M10 4h4v4h-4zM5 10h4v4H5zM15 16h4v4h-4z",
  "india-vs-us-salary": "M3 7h17l-4-4m4 14H3l4 4",
  inflation: "M3 4v16h18M6 6l5 5 4-2 6 7m-6 0h6v-6",
  paycheck: "M3 5h18v14H3z M6 9h12M6 13h4m4 2h4",
  "salary-hourly": "M12 8v5l3 2M12 3a9 9 0 1 0 .01 0",
  mortgage: "M2 11 12 3l10 8M5 10v11h5v-7h4v7h5V10",
  "auto-loan": "M3 17V11l3-6h12l3 6v6H3Zm0-6h18M6 14h2m8 0h2M5 17v2m14-2v2",
  "rent-affordability": "M13 9a5 5 0 1 0-5 5h2l3 3h3v3h5v-4l-8-7M7 8h1",
  "retirement-401k": "M4 14h16v6H4zM6 14V9h12v5M8 9V4h8v5",
  "compound-interest": "M3 20h18M4 16l6-7 4 3 6-8m-6 0h6v6",
  "debt-payoff": "M2 5h20v14H2zM2 10h20M6 15h4",
  "cost-of-living": "M3 19V9h4v10zm7 0V4h4v15zm7 0v-7h4v7z",
  "salary-after-tax-by-state": "M3 7h17l-4-4m4 14H3l4 4",
  "income-tax": "M5 19 19 5M7 4a3 3 0 1 0 .01 0m10 10a3 3 0 1 0 .01 0",
  gst: "M4 3h16v18l-4-2-4 2-4-2-4 2zM8 8h8m-8 5h5",
  "lumpsum-fd-rd": "M3 9h18L12 3zM6 12v6m6-6v6m6-6v6M3 21h18",
  book: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  pin: "M12 22S4 14 4 9a8 8 0 0 1 16 0c0 5-8 13-8 13ZM12 6a3 3 0 1 0 .01 0",
};
const aliases: Record<string, string> = {
  "in-hand-salary": "paycheck",
  emi: "debt-payoff",
  sip: "compound-interest",
  "hra-exemption": "mortgage",
  "epf-gratuity": "retirement-401k",
  ppf: "lumpsum-fd-rd",
};
export function Card({ href, caption }: { href: string; caption?: string }) {
  const { title, description, type } = directoryItem(href);
  const slug = href.split("/").at(-1)!;
  if (type !== "Guide" && type !== "Calculator")
    throw Error("Cards are for tools and guides only");
  const icon = type === "Guide" ? "book" : (aliases[slug] ?? slug);
  return (
    <Link prefetch={false} className="site-card" href={href}>
      <span className="card-meta">
        <svg
          aria-hidden="true"
          width="25"
          height="25"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <path d={icons[icon] ?? icons.pin} />
        </svg>
        <b aria-hidden="true">→</b>
      </span>
      <strong>{title}</strong>
      <span className="card-desc">{caption ?? description}</span>
    </Link>
  );
}
