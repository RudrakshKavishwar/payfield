import { readFileSync, readdirSync } from "node:fs";
import { validate } from "../lib/data/schemas.ts";
import { india, validateIndia } from "../lib/data/india.ts";
const files = new Set([
  ...Object.keys(india).map((key) => "in/" + key + ".json"),
  "federal.json",
  "fica.json",
  "retirement.json",
  "col.json",
  "cities.json",
  "labor.json",
  "rent.json",
  "pairs.json",
  ...readdirSync("data", { recursive: true, encoding: "utf8" })
    .filter((f) => f.endsWith(".json"))
    .map((f) => f.replaceAll("\\", "/")),
]);
if ([...files].filter((f) => f.startsWith("states/")).length !== 51)
  throw Error("Expected 50 states and DC.");
const pending = [];
for (const file of files) {
  const path = "data/" + file;
  try {
    const parse = file.startsWith("in/") ? validateIndia : validate;
    const record = parse(file, JSON.parse(readFileSync(path, "utf8")));
    if (
      record.verified &&
      Date.parse(record.retrievedAt) + 365 * 86400000 <
        Date.parse(new Date().toISOString().slice(0, 10))
    )
      console.warn("WARNING stale verified file", path, record.retrievedAt);
    if (!record.verified) pending.push(path);
  } catch (error) {
    throw Error(path + " failed validation", { cause: error });
  }
}
if (pending.length)
  console.warn("WARNING — unverified data: " + pending.join(", "));
