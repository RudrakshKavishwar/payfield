import { readFileSync, readdirSync, writeFileSync } from "node:fs";
function paths(x: unknown, path: string, onlyNull: boolean, out: Set<string>) {
  if (Array.isArray(x)) {
    if (!x.length && !onlyNull) out.add(path);
    x.forEach((value, i) =>
      paths(value, path + "[" + (onlyNull ? i : "*") + "]", onlyNull, out),
    );
  } else if (x && typeof x === "object") {
    for (const [key, value] of Object.entries(x))
      paths(value, path + "." + key, onlyNull, out);
  } else if (!onlyNull || x === null) out.add(path);
}
const lines = [
  "# Source verification",
  "",
  "For each file check taxYear, source, retrievedAt and verified. Compare each field below against the linked publication, including every array item marked [*]. Review nulls, boundaries, units, confidence and supplemental references in [DATA_TODO.md](DATA_TODO.md). Only the owner can approve a file. Checkboxes do not change JSON.",
  "",
];
for (const f of readdirSync("data", { recursive: true, encoding: "utf8" })
  .filter((x) => x.endsWith(".json"))
  .sort()) {
  const file = "data/" + f.replaceAll("\\", "/");
  const record = JSON.parse(readFileSync(file, "utf8"));
  const missing = new Set<string>(),
    fields = new Set<string>();
  paths(record.data, "data", true, missing);
  paths(record.data, "data", false, fields);
  console.log(
    file +
      " verified=" +
      record.verified +
      " source=" +
      record.source +
      " retrievedAt=" +
      record.retrievedAt +
      " null=" +
      ([...missing].join(", ") || "none"),
  );
  lines.push(
    "- [ ] [" + file + "](" + file + ") · <" + record.source + ">",
    "",
    "  " + [...fields].map((p) => "`" + p + "`").join(", "),
    "",
  );
}
if (process.argv.includes("--write"))
  writeFileSync("VERIFY.md", lines.join("\n"));
