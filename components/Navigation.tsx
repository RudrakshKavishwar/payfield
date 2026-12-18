"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { index, search, type Entry } from "@/lib/search";
export function usePopup() {
  const trigger = useRef<HTMLButtonElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => {
    const el = dialog.current;
    return () => {
      el?.close();
    };
  }, [path]);
  function show() {
    dialog.current?.showModal();
    setOpen(true);
  }
  function close() {
    dialog.current?.close();
  }
  function closed() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }
  return { trigger, dialog, open, show, close, closed };
}
export function trap(e: React.KeyboardEvent<HTMLDialogElement>) {
  if (e.key === "Escape") {
    e.preventDefault();
    e.currentTarget.close();
    return;
  }
  if (e.key !== "Tab") return;
  const nodes = Array.from(
    e.currentTarget.querySelectorAll<HTMLElement>(
      "a[href],button,input,select,summary",
    ),
  ).filter((x) => x.getClientRects().length && x.tabIndex !== -1);
  const first = nodes[0],
    last = nodes.at(-1);
  if (
    e.shiftKey &&
    (document.activeElement === first ||
      !nodes.includes(document.activeElement as HTMLElement))
  ) {
    e.preventDefault();
    last?.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first?.focus();
  }
}
export function Drawer({ children }: { children: React.ReactNode }) {
  const { trigger, dialog, open, show, close, closed } = usePopup();
  return (
    <>
      <button
        ref={trigger}
        type="button"
        className="mast-icon"
        aria-label="Open navigation"
        aria-controls="navigation"
        aria-expanded={open}
        onClick={() => {
          show();
          dialog.current?.querySelector("button")?.focus();
        }}
      >
        <svg width="23" height="23" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M3 5h18M3 12h18M3 19h18"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </button>
      <dialog
        id="navigation"
        className="drawer"
        aria-label="Site navigation"
        ref={dialog}
        onClose={closed}
        onKeyDown={trap}
        onClick={(e) => {
          if (
            e.target === e.currentTarget ||
            (e.target as Element).closest("a")
          )
            close();
        }}
      >
        <div className="drawer-body" tabIndex={-1}>
          <div className="drawer-top">
            <strong>Menu</strong>
            <button
              className="mast-icon"
              aria-label="Close navigation"
              onClick={close}
            >
              ×
            </button>
          </div>
          {children}
        </div>
      </dialog>
    </>
  );
}
const popular = [
  ["Paycheck calculator", "/calculators/paycheck"],
  ["Mortgage calculator", "/calculators/mortgage"],
  ["Pay by state", "/take-home-pay"],
  ["Money and career guides", "/guides"],
  ["Indian tax regimes", "/in/guides/old-vs-new-regime"],
  ["Income tax calculator for India", "/in/calculators/income-tax"],
];
export function Search() {
  const path = usePathname();
  return <HeaderSearch key={path} />;
}
function HeaderSearch() {
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  function close() {
    setOpen(false);
    requestAnimationFrame(() =>
      trigger.current?.focus({ preventScroll: true }),
    );
  }
  useEffect(() => {
    if (!open) return;
    function outside(e: PointerEvent) {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  const field = useRef<HTMLInputElement>(null);
  const [entries, setEntries] = useState<Entry[]>(),
    [failed, setFailed] = useState(false),
    [query, setQuery] = useState(""),
    [active, setActive] = useState(-1);
  function begin() {
    if (document.querySelector("dialog[open]")) return;
    setQuery("");
    setActive(-1);
    setFailed(false);
    setOpen(true);
    void index()
      .then(setEntries)
      .catch(() => setFailed(true));
  }
  useEffect(() => {
    const button = trigger.current;
    function shortcut(e: KeyboardEvent) {
      if (
        e.defaultPrevented ||
        e.altKey ||
        e.isComposing ||
        document.querySelector("dialog[open]")
      )
        return;
      const slash =
        e.key === "/" &&
        !e.ctrlKey &&
        !e.metaKey &&
        !(e.target as HTMLElement)?.closest?.(
          "input,select,textarea,[contenteditable]",
        );
      if (slash || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) {
        e.preventDefault();
        if (field.current) field.current.focus();
        else button?.click();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [trigger]);
  const hasQuery = query.trim().length > 0;
  const matches = hasQuery && entries ? search(entries, query) : [];
  const rows = matches.length
    ? matches
    : popular
        .filter(([, url]) => entries?.some((entry) => entry.url === url))
        .map(([title, url]) => ({
          title,
          url,
          type: "Popular pages",
          description: "",
        }));
  function keys(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!rows.length) return;
    if (e.key === "Enter") {
      e.preventDefault();
      if (active >= 0 || matches.length)
        document.getElementById("hit-" + Math.max(0, active))?.click();
    }
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const next =
        e.key === "ArrowDown"
          ? (active + 1) % rows.length
          : active <= 0
            ? rows.length - 1
            : active - 1;
      setActive(next);
      document
        .getElementById("hit-" + next)
        ?.scrollIntoView({ block: "nearest" });
    }
  }

  return (
    <div
      ref={root}
      id="site-search"
      data-open={open}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
          setOpen(false);
      }}
      onKeyDown={(e) => {
        if (open && e.key === "Escape") {
          e.preventDefault();
          close();
        }
      }}
    >
      <button
        type="button"
        ref={trigger}
        className="search-launch"
        aria-label="Search site"
        aria-expanded={open}
        hidden={open}
        onClick={begin}
      >
        <svg
          width="21"
          height="21"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="10" cy="10" r="7" />
          <path d="m15 15 6 6" />
        </svg>
        <span>Search calculators and guides</span>
        <kbd>/</kbd>
      </button>
      {open && (
        <>
          <div className="search-line">
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="10" cy="10" r="7" />
              <path d="m15 15 6 6" />
            </svg>
            <input
              autoFocus
              ref={field}
              type="search"
              role="combobox"
              aria-label="Search calculators, guides and places"
              aria-expanded={open}
              aria-controls="results"
              aria-autocomplete="list"
              aria-activedescendant={active < 0 ? undefined : "hit-" + active}
              placeholder="Search calculators and guides"
              value={query}
              maxLength={80}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(-1);
              }}
              onKeyDown={keys}
            />
            <button
              className="mast-icon"
              aria-label="Close search"
              onClick={close}
            >
              ×
            </button>
          </div>
          <div
            className="search-box"
            onClick={(e) => {
              if ((e.target as Element).closest("a")) setOpen(false);
            }}
          >
            <div aria-live="polite" className="search-status">
              {failed
                ? "Search unavailable. Try reopening search."
                : !entries
                  ? "Loading search…"
                  : hasQuery && !matches.length
                    ? "No results. Try another term."
                    : ""}
            </div>
            <div id="results" role="listbox" aria-label="Search results">
              {rows.map((r, i) => (
                <div role="presentation" key={r.url}>
                  {r.type !== rows[i - 1]?.type && (
                    <p className="group-label">{r.type}</p>
                  )}
                  <a
                    id={"hit-" + i}
                    role="option"
                    aria-selected={active === i}
                    tabIndex={-1}
                    href={r.url}
                  >
                    <strong>{r.title}</strong>
                    {r.description && <span>{r.description}</span>}
                  </a>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
