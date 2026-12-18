import { createHmac, randomBytes } from "node:crypto";
import type { Provider } from "./client";
import { guard, parseFacts, render, type Pattern } from "./guard";
const maxBytes = 2048;
async function read(request: Request) {
  if (
    request.headers.get("content-type")?.split(";")[0] !== "application/json" ||
    Number(request.headers.get("content-length")) > maxBytes
  )
    return null;
  const reader = request.body?.getReader();
  if (!reader) return null;
  const bytes = new Uint8Array(maxBytes);
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (size + value.length > maxBytes) {
      void reader.cancel();
      return null;
    }
    bytes.set(value, size);
    size += value.length;
  }
  return parseFacts(
    JSON.parse(new TextDecoder().decode(bytes.subarray(0, size))),
  );
}

// A single local process uses one counter. Serverless instances must share
// an atomic counter. Only a UTC date key and increment reach the counter.
let day = "",
  used = 0;
async function reserve(cap: number, signal: AbortSignal) {
  const today = new Date().toISOString().slice(0, 10);
  const url = process.env.UPSTASH_REDIS_REST_URL,
    token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    if (!url.startsWith("https://")) return false;
    const key = "payfield:explain:" + today;
    const response = await fetch(url + "/multi-exec", {
      method: "POST",
      signal,
      redirect: "error",
      cache: "no-store",
      headers: {
        authorization: "Bearer " + token,
        "content-type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", key],
        ["EXPIRE", key, 172800],
      ]),
    });
    if (!response.ok) return false;
    const [counter] = await response.json();
    return (
      Number.isSafeInteger(counter?.result) &&
      counter.result > 0 &&
      counter.result <= cap
    );
  }
  if (process.env.VERCEL || url || token) return false;
  if (day !== today) {
    day = today;
    used = 0;
  }
  if (used >= cap) return false;
  used++;
  return true;
}

export function service(provider: Provider) {
  const salt = randomBytes(32);
  const hash = (x: string) =>
    createHmac("sha256", salt).update(x).digest("hex");
  const limits = new Map<string, number>();
  const cache = new Map<string, { expires: number; pattern: Pattern }>();
  let minute = 0;
  const headers = { "Cache-Control": "private, no-store" };
  const fallback = () => new Response(null, { status: 204, headers });
  return async function post(request: Request) {
    try {
      const cap = Number(process.env.AI_DAILY_CAP);
      if (
        process.env.AI_EXPLAIN_ENABLED !== "true" ||
        !process.env.ANTHROPIC_API_KEY?.trim() ||
        !process.env.AI_MODEL?.trim() ||
        !Number.isSafeInteger(cap) ||
        cap < 1
      )
        return fallback();
      if (request.headers.get("sec-fetch-site") === "cross-site")
        return fallback();
      const now = Date.now();
      if (now >= minute) {
        minute = now + 60000;
        limits.clear();
      }
      const ip = hash(
        request.headers.get("x-real-ip") ??
          request.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
          "local",
      );
      const count = limits.get(ip) ?? 0;
      if (count >= 6 || (!count && limits.size >= 4096)) return fallback();
      limits.set(ip, count + 1);
      const signal = AbortSignal.timeout(8000);
      const facts = await Promise.race([
        read(request),
        new Promise<null>((resolve) =>
          signal.addEventListener("abort", () => resolve(null), { once: true }),
        ),
      ]);
      if (!facts) return fallback();
      const key = hash(JSON.stringify(facts));
      const cached = cache.get(key);
      let pattern = cached && cached.expires > now ? cached.pattern : null;
      if (!pattern) {
        if (!(await reserve(cap, signal))) return fallback();
        pattern = guard(await provider(facts, signal), facts);
        if (!pattern || signal.aborted) return fallback();
        if (cache.size >= 128) cache.delete(cache.keys().next().value!);
        cache.set(key, { pattern, expires: now + 300000 });
      }
      return Response.json({ text: render(pattern, facts) }, { headers });
    } catch {
      return fallback();
    }
  };
}
