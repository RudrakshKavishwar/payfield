import { spawn } from "node:child_process";
import { once } from "node:events";
import { createRequire } from "node:module";
import { setTimeout as delay } from "node:timers/promises";
import { existsSync, readdirSync, readFileSync } from "node:fs";
const require = createRequire(import.meta.url);
const url = "http://127.0.0.1:3491";
const windowsChrome = "C:/Program Files/Google/Chrome/Application/chrome.exe";
if (existsSync(windowsChrome)) process.env.CHROME_PATH ??= windowsChrome;
const run = (file, args) =>
  spawn(process.execPath, [require.resolve(file), ...args], {
    stdio: "inherit",
    windowsHide: true,
  });
const server = run("next/dist/bin/next", [
  "start",
  "-H",
  "127.0.0.1",
  "-p",
  "3491",
]);
const closed = once(server, "exit");
try {
  for (let i = 0; i < 100; i++) {
    await delay(200);
    if (server.exitCode !== null)
      throw Error("Could not start production server");
    if (
      await fetch(url)
        .then((r) => r.ok)
        .catch(() => false)
    )
      break;
    if (i === 99) throw Error("Server timeout");
  }
  for (const command of ["collect", "assert"]) {
    const [code] = await once(
      run("@lhci/cli/src/cli.js", [
        command,
        process.argv.includes("--hubs")
          ? "--config=./lighthouse-hubs.json"
          : process.argv.includes("--india")
            ? "--config=./lighthouse-india.json"
            : "--config=./lighthouserc.json",
      ]),
      "exit",
    );
    if (code !== 0) {
      process.exitCode = 1;
      break;
    }
  }
  for (const f of readdirSync(".lighthouseci").filter(
    (f) => f.startsWith("lhr-") && f.endsWith(".json"),
  )) {
    const lhr = JSON.parse(readFileSync(".lighthouseci/" + f, "utf8"));
    console.log(
      lhr.finalUrl,
      lhr.configSettings.formFactor,
      Object.fromEntries(
        Object.entries(lhr.categories).map(([k, v]) => [k, v.score]),
      ),
      "CLS",
      lhr.audits["cumulative-layout-shift"].numericValue,
    );
  }
} finally {
  if (server.exitCode === null) server.kill();
  await closed;
}
