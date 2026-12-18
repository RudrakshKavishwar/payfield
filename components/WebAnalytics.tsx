"use client";

import { Analytics } from "@vercel/analytics/next";

export function WebAnalytics() {
  return (
    <Analytics
      beforeSend={(event) => {
        if (event.type !== "pageview") return null;
        const url = new URL(event.url, window.location.origin);
        if (url.origin !== window.location.origin) return null;
        return { ...event, url: url.origin + url.pathname };
      }}
    />
  );
}
