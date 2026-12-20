import { readFileSync } from "node:fs";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
export const dynamic = "force-static";
export function GET() {
  const worker = readFileSync(
    join(process.cwd(), "lib/offline-worker.js"),
    "utf8",
  );
  return new Response(worker.replace("__BUILD__", randomUUID()), {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}
