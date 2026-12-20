// Built with a unique cache per release. Never cache user navigations, API responses or form data.
const prefix = "payfield-offline-";
const version = prefix + "__BUILD__";
const tools = {
  "/calculators/salary-hourly": "US · Salary to hourly",
  "/calculators/inflation": "US · Inflation",
  "/in/calculators/emi": "India · Loan EMI",
  "/in/calculators/inflation": "India · Inflation",
};
async function prepare() {
  const cache = await caches.open(version);
  const assets = new Set([
    "/payfield-192.png",
    "/payfield-512.png",
    "/manifest.webmanifest",
    "/icon.svg",
  ]);
  await Promise.all(
    Object.keys(tools).map(async (path) => {
      const page = await fetch(path, { credentials: "omit", cache: "reload" });
      if (
        !page.ok ||
        page.redirected ||
        !page.headers.get("content-type")?.includes("text/html")
      )
        throw Error("Offline page unavailable");
      const html = await page.clone().text();
      for (const match of html.matchAll(
        /(?:src|href)="(\/_next\/static\/[^"]+\.(?:js|css|woff2)(?:\?[^"]*)?)"/g,
      ))
        assets.add(match[1].replaceAll("&amp;", "&"));
      await cache.put(path, page);
    }),
  );
  await cache.addAll(
    [...assets].map(
      (url) => new Request(url, { credentials: "omit", cache: "reload" }),
    ),
  );
}
self.addEventListener("install", (event) =>
  event.waitUntil(
    prepare().catch(async (error) => {
      await caches.delete(version);
      throw error;
    }),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== version) await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
function menu() {
  const links = Object.entries(tools)
    .map(([path, name]) => '<p><a href="' + path + '">' + name + "</a></p>")
    .join("");
  return new Response(
    '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="/icon.svg"><title>Payfield offline</title><style>body{font:18px/1.6 system-ui;background:#103f37;color:white;margin:12vh auto;padding:24px;max-width:32rem}a{color:#ffce74;display:block;padding:8px 0}</style><h1>Payfield offline</h1>These saved calculators may be out of date. Reconnect for the latest version and tax data.' +
      links +
      '<p><a href="/">Try again online</a></p></html>',
    { headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
}
self.addEventListener("fetch", (event) => {
  const request = event.request,
    url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(async () => {
        if (!url.search && Object.hasOwn(tools, url.pathname)) {
          const page = await caches.match(url.pathname, { cacheName: version });
          if (page) return page;
        }
        return menu();
      }),
    );
  } else if (
    url.pathname.startsWith("/_next/static/") ||
    /^\/(payfield-\d+\.png|manifest\.webmanifest|icon\.svg)$/.test(url.pathname)
  ) {
    event.respondWith(
      fetch(request).catch(
        async () =>
          (await caches.match(request, { cacheName: version })) ||
          Response.error(),
      ),
    );
  }
});
