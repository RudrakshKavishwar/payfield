"use client";

import { useRef, useState } from "react";
import "./financial-calendar.css";

const deadlines = [
  { date: "2027-01-15", region: "US", label: "Final 2026 estimated tax payment for many taxpayers.", source: "https://www.irs.gov/faqs/estimated-tax", sourceLabel: "IRS estimated tax guidance" },
  { date: "2027-03-15", region: "India", label: "Advance tax for eligible taxpayers using the presumptive taxation scheme for FY 2026–27.", source: "https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/tax-payments-faq", sourceLabel: "Income Tax Department guidance" },
  { date: "2027-04-15", region: "US", label: "Federal individual income tax return and payment deadline for 2026.", source: "https://www.irs.gov/payments/pay-taxes-on-time", sourceLabel: "IRS filing and payment guidance" },
  { date: "2027-04-15", region: "US", label: "2026 IRA contribution deadline for most people.", source: "https://www.irs.gov/instructions/i8606", sourceLabel: "IRS Form 8606 instructions" },
];

export function FinancialCalendar() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [month, setMonth] = useState(() => { const now = new Date(); return new Date(now.getFullYear(), now.getMonth(), 1); });
  const [selected, setSelected] = useState("");
  const year = month.getFullYear(), index = month.getMonth();
  const days = new Date(year, index + 1, 0).getDate();
  const prefix = `${year}-${String(index + 1).padStart(2, "0")}-`;
  const relevant = deadlines.filter((event) => event.date.startsWith(prefix));
  const shown = selected ? relevant.filter((event) => event.date === selected) : relevant;
  function move(offset: number) { setMonth(new Date(year, index + offset, 1)); setSelected(""); }
  return <>
    <button className="calendar-launch" type="button" aria-label="Open financial calendar" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
      <svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M8 14h2m4 0h2m-8 4h2"/></svg>
    </button>
    <dialog ref={dialog} className="calendar-dialog" aria-labelledby="financial-calendar-title" onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className="calendar-panel">
        <div className="calendar-heading"><h2 id="financial-calendar-title">Financial calendar</h2><button type="button" aria-label="Close financial calendar" onClick={() => dialog.current?.close()}>×</button></div>
        <p>Selected tax and savings dates for India and the US.</p>
        <div className="calendar-month"><button type="button" aria-label="Previous month" onClick={() => move(-1)}>‹</button><strong aria-live="polite">{month.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</strong><button type="button" aria-label="Next month" onClick={() => move(1)}>›</button></div>
        <div className="calendar-grid" role="group" aria-label="Calendar dates">{["S", "M", "T", "W", "T", "F", "S"].map((day, i) => <span key={i} aria-hidden="true">{day}</span>)}{Array.from({ length: month.getDay() }, (_, i) => <span key={`blank-${i}`} />)}{Array.from({ length: days }, (_, i) => { const date = prefix + String(i + 1).padStart(2, "0"); const hasEvents = relevant.some((event) => event.date === date); return <button key={date} type="button" className={hasEvents ? "has-event" : ""} aria-label={`${month.toLocaleDateString("en-US", { month: "long", year: "numeric" })} ${i + 1}${hasEvents ? ", deadlines available" : ""}`} aria-pressed={selected === date} onClick={() => setSelected(selected === date ? "" : date)}>{i + 1}</button>; })}</div>
        <div className="calendar-events" aria-live="polite"><h3>{selected ? "Selected date" : "Dates this month"}</h3>{shown.length ? shown.map((event) => <p key={event.label}><strong>{event.region} · {event.date}</strong><br />{event.label} <a href={event.source}>{event.sourceLabel} ↗</a></p>) : <p>No listed deadlines for {selected ? "this date" : "this month"}.</p>}</div>
        <p className="calendar-footnote">Sources checked December 20, 2026. Dates await manual review. Eligibility, extensions and disaster relief may change deadlines.</p>
        <a href="/financial-calendar">View all dates and sources →</a>
      </div>
    </dialog>
  </>;
}
