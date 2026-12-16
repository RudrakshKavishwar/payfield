"use client";
import { useState } from "react";
import Script from "next/script";
export function ConsentBanner({ scriptId }: { scriptId?: string }) {
  const [choice, choose] = useState<boolean | null>(null);
  if (!scriptId || !/^pa-[a-zA-Z0-9_-]+$/.test(scriptId) || choice === false)
    return null;
  if (choice)
    return (
      <Script
        src={"https://plausible.io/js/" + scriptId + ".js"}
        strategy="afterInteractive"
      />
    );
  return (
    <aside className="wrap note" aria-label="Analytics preferences">
      <p>
        Allow Plausible to count page visits?{" "}
        <a href="/privacy">Privacy policy</a>
      </p>
      <button type="button" onClick={() => choose(true)}>
        Allow analytics
      </button>{" "}
      <button type="button" onClick={() => choose(false)}>
        Decline
      </button>
    </aside>
  );
}
