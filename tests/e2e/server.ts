import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import type { FullConfig } from "@playwright/test";

// Own the server process directly so teardown needs no Windows shell tree traversal.
export default async function start(config: FullConfig) {
  const url = new URL(config.projects[0].use.baseURL!);
  const cli = createRequire(import.meta.url).resolve("next/dist/bin/next");
  const server = spawn(
    process.execPath,
    [cli, "start", "-H", url.hostname, "-p", url.port],
    { stdio: "inherit", windowsHide: true },
  );
  const closed = once(server, "exit");
  const stop = async () => {
    if (server.exitCode === null && server.signalCode === null) server.kill();
    await closed;
  };
  try {
    for (let n = 0; n < 100; n++) {
      if (server.exitCode !== null)
        throw new Error("Next.js stopped before it became ready");
      await delay(200);
      if (
        await fetch(url, { signal: AbortSignal.timeout(2000) })
          .then((r) => r.ok)
          .catch(() => false)
      )
        return stop;
    }
    throw new Error("Production server readiness timeout");
  } catch (error) {
    await stop();
    throw error;
  }
}
