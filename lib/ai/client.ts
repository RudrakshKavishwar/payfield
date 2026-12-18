import "server-only";
import type { Facts } from "../explain";

export type Provider = (facts: Facts, signal: AbortSignal) => Promise<string>;
const system =
  "In short plain English explain these calculator results in three brief sentences. Restate only numbers present in the figures. Preserve signs, currency symbols, percentages and grouping exactly. Use digits, never spell numbers or invent examples. No recommendations, product advice, tax law claims, external facts, links or markdown.";
export const anthropic: Provider = async (facts, signal) => {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    signal,
    cache: "no-store",
    redirect: "error",
    headers: {
      "content-type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY!,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: process.env.AI_MODEL,
      max_tokens: 300,
      system,
      messages: [{ role: "user", content: JSON.stringify(facts) }],
    }),
  });
  if (!response.ok) throw Error();
  const data = await response.json();
  if (
    data.stop_reason !== "end_turn" ||
    data.content?.length !== 1 ||
    data.content[0].type !== "text" ||
    typeof data.content[0].text !== "string"
  )
    throw Error();
  return data.content[0].text;
};
