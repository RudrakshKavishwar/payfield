import Link from "next/link";
export function ReviewNote() {
  return (
    <aside className="byline">
      Reviewed against official sources · <Link href="/about">Methodology</Link>{" "}
      · <Link href="/data-status">Data review status</Link>
    </aside>
  );
}
