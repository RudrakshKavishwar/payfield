"use client";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
type Installer = Event & { prompt: () => Promise<void> };
export function AppOptions() {
  const [install, set] = useState<Installer>();
  const [help, toggle] = useState(false);
  const [ready, mark] = useState(false);
  useEffect(() => {
    const show = (e: Event) => {
      e.preventDefault();
      set(e as Installer);
    };
    const done = () => set(undefined);
    window.addEventListener("beforeinstallprompt", show);
    window.addEventListener("appinstalled", done);
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator)
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .then(() => navigator.serviceWorker.ready)
        .then(() => mark(true))
        .catch(() => mark(false));
    return () => {
      window.removeEventListener("beforeinstallprompt", show);
      window.removeEventListener("appinstalled", done);
    };
  }, []);
  return (
    <div className="app-options">
      <label>
        Appearance
        <select
          aria-label="Appearance"
          defaultValue="system"
          ref={(el) => {
            if (el)
              el.value = document.documentElement.dataset.theme || "system";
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
      <button
        type="button"
        onClick={async () => {
          if (!install) {
            toggle(!help);
            return;
          }
          try {
            await install.prompt();
          } catch {
            toggle(true);
          } finally {
            set(undefined);
          }
        }}
      >
        Install Payfield
      </button>
      {help && (
        <p>
          On iPhone, open Safari’s Share menu and choose Add to Home Screen. On
          Android, use Install app or Add to Home screen in your browser menu.
        </p>
      )}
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
