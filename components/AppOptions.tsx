"use client";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
export function AppOptions() {
  const [ready, mark] = useState(false);
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator)
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .then(() => navigator.serviceWorker.ready)
        .then(() => mark(true))
        .catch(() => mark(false));
  }, []);
  return (
    <div className="app-options">
      <label>
        Appearance
        <select
          aria-label="Appearance"
          defaultValue="light"
          ref={(el) => {
            if (el)
              el.value = document.documentElement.dataset.theme || "light";
          }}
          onChange={(e) => {
            const value = e.target.value;
            document.documentElement.dataset.theme = value;
            try {
              localStorage.setItem("payfield-theme", value);
            } catch {}
          }}
        >
          <option value="system">System</option>
          <option value="dark">Dark</option>
          <option value="light">Light</option>
        </select>
      </label>
      {ready && (
        <p>
          Offline ready · US salary to hourly, India EMI and both inflation
          calculators.
        </p>
      )}
    </div>
  );
}
export function OfflineNotice() {
  const [offline, update] = useState(false);
  const path = usePathname();
  useEffect(() => {
    const sync = () => update(!navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);
  return offline ? (
    <aside className="offline-note" role="status">
      Offline · Saved pages may be out of date. Reconnect and reload to get
      current figures.{" "}
      <form action="/" method="get" className="inline">
        <button>Offline tools</button>
      </form>{" "}
      {path.includes("/calculators/") && "Estimates only."}
    </aside>
  ) : null;
}
