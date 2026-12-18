import { expect, it, vi, afterEach } from "vitest";
import { calculate } from "../lib/calc/results";
import { initial, debts } from "../lib/calc/fields";
import { slugs } from "../lib/tools";
import { toolKeys } from "../lib/india";
import { forms, compute } from "../lib/calc/in/ui";
import { explain } from "../lib/explain";
import { parseFacts, guard, render } from "../lib/ai/guard";
import { service } from "../lib/ai/service";

// The actual rendered calculator defaults are the independent source of truth
// for every displayed figure. No tax rates are copied into these fixtures.
function verify(result: ReturnType<typeof explain>, output: unknown) {
  const { text, tips, facts } = result;
  expect(text).not.toMatch(/undefined|NaN|\{/);
  expect(text.split(/(?<=\.)\s+/).length).toBeGreaterThanOrEqual(3);
  expect(text.split(/(?<=\.)\s+/).length).toBeLessThanOrEqual(6);
  expect(tips.length).toBeGreaterThanOrEqual(1);
  expect(tips.length).toBeLessThanOrEqual(3);
  expect(parseFacts(facts)).toEqual(facts);
  const figures = Object.values(facts.figures);
  for (const value of figures) {
    expect(JSON.stringify(output)).toContain(JSON.stringify(value));
    expect(text).toContain(value);
  }
  for (const token of [text, ...tips]
    .join(" ")
    .match(/-?[₹$]?-?\d+(?:,\d+)*(?:\.\d+)?%?/g) ?? [])
    expect(figures).toContain(token);
}
it.each(slugs)("explains %s from US output", (slug) => {
  const output = calculate(slug, initial(slug), debts);
  verify(explain(slug, output), output);
});
it.each(toolKeys)("explains %s from India output", (kind) => {
  const output = compute(kind, {
    ...Object.fromEntries(forms[kind].map(([key, , value]) => [key, value])),
    // Zero growth is a synthetic assumption for the required manual EPF field.
    ...(kind === "epf-gratuity" ? { rate: "0" } : {}),
  });
  verify(explain(kind, output), output);
});
// Synthetic closing balance for unit, grouping and half-up comparisons.
const facts = {
  kind: "ppf" as const,
  figures: { "Closing balance": "₹1,23,456.50" },
};
const request = (body: unknown = facts) =>
  new Request("http://localhost/api/explain", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
function enable() {
  vi.stubEnv("AI_EXPLAIN_ENABLED", "true");
  vi.stubEnv("ANTHROPIC_API_KEY", "mock");
  vi.stubEnv("AI_MODEL", "mock");
  vi.stubEnv("AI_DAILY_CAP", "1000");
  for (const name of [
    "VERCEL",
    "UPSTASH_REDIS_REST_URL",
    "UPSTASH_REDIS_REST_TOKEN",
  ])
    vi.stubEnv(name, undefined);
}
afterEach(() => vi.unstubAllEnvs());
it("accepts regrouping and rounding and restores the actual displayed amount", () => {
  const pattern = guard("Balance ₹123,457.", facts)!;
  expect(render(pattern, facts)).toBe("Balance ₹1,23,456.50.");
  expect(JSON.stringify(pattern)).not.toContain("123,457");
});
it.each([
  "₹123457 and 17%",
  "₹123457 in 2030",
  "₹123457 after five years",
  "₹123457 or ₹25",
  "$123457",
  "-₹123457",
  "₹123457.25",
  "₹123457 and २",
])("discards an unsupported figure in %s", (line) =>
  expect(guard(line, facts)).toBeNull(),
);
it("returns the local fallback signal for an invented model number", async () => {
  enable();
  const provider = vi.fn(
    async () => "The balance is ₹123457. Your bonus is ₹600.",
  );
  const response = await service(provider)(request());
  expect(provider).toHaveBeenCalledOnce();
  expect(response.status).toBe(204);
  expect(await response.text()).toBe("");
});
it("declines disabled, oversized or unstructured input without a model call", async () => {
  const provider = vi.fn(async () => "");
  const post = service(provider);
  vi.stubEnv("AI_EXPLAIN_ENABLED", "false");
  await post(request());
  enable();
  for (const body of [
    { ...facts, note: "sensitive" },
    { ...facts, figures: { "Closing balance": "hello" } },
    "x".repeat(2049),
    { kind: "constructor", figures: {} },
  ])
    expect((await post(request(body))).status).toBe(204);
  expect(provider).not.toHaveBeenCalled();
});
it("uses a private cache, limits repeated requests and handles provider failure", async () => {
  enable();
  const provider = vi.fn(async () => "Balance ₹123,457.");
  const post = service(provider);
  for (let i = 0; i < 6; i++) expect((await post(request())).status).toBe(200);
  expect((await post(request())).status).toBe(204);
  expect(provider).toHaveBeenCalledOnce();
  expect(
    (
      await service(async () => {
        throw Error();
      })(request())
    ).status,
  ).toBe(204);
});
it("enforces the shared production daily counter before generation", async () => {
  enable();
  vi.stubEnv("VERCEL", "1");
  vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://counter.invalid");
  vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "mock");
  const provider = vi.fn(async () => "");
  const spy = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValue(Response.json([{ result: 1001 }]));
  try {
    expect((await service(provider)(request())).status).toBe(204);
    expect(provider).not.toHaveBeenCalled();
    expect(JSON.stringify(spy.mock.calls)).not.toContain("456.50");
  } finally {
    spy.mockRestore();
  }
});
