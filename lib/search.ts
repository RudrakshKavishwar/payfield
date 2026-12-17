import type { directoryItem } from "./directory";
export type Entry = ReturnType<typeof directoryItem>;
const clean = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
// Match one insertion, deletion, substitution or adjacent transposition.
function nearby(a: string, b: string) {
  if (a.length < 3 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length !== b.length)
    return a.length > b.length
      ? a.slice(i + 1) === b.slice(i)
      : b.slice(i + 1) === a.slice(i);
  return (
    a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] &&
      a[i + 1] === b[i] &&
      a.slice(i + 2) === b.slice(i + 2))
  );
}
export function search(entries: Entry[], input: string) {
  const query = clean(input);
  if (!query) return [];
  const terms = query.split(" ");
  const matches = entries
    .map((item) => {
      const title = clean(item.title);
      const words = title.split(" ");
      const more = clean(
        [
          item.url.startsWith("/in/") || item.url === "/in"
            ? "india indian inr"
            : "us usa",
          item.type,
          item.url,
          item.description,
        ].join(" "),
      ).split(" ");
      let score = title.startsWith(query) ? 30 : 0;
      for (const term of terms) {
        const value = words.includes(term)
          ? 16
          : words.some((w) => w.startsWith(term))
            ? 12
            : more.includes(term)
              ? 8
              : more.some((w) => w.startsWith(term))
                ? 5
                : words.some((w) => nearby(term, w))
                  ? 4
                  : 0;
        if (!value) return { item, score: 0 };
        score += value;
      }
      return { item, score };
    })
    .filter((x) => x.score)
    .sort((a, b) => b.score - a.score);
  const groups = new Map<string, Entry[]>();
  for (const { item } of matches.slice(0, 30)) {
    const list = groups.get(item.type) ?? [];
    list.push(item);
    groups.set(item.type, list);
  }
  return [...groups.values()].flat();
}

let pending: Promise<Entry[]> | undefined;
export function index() {
  return (pending ??= fetch("/search-index.json")
    .then((r) => {
      if (!r.ok) throw Error();
      return r.json();
    })
    .catch(() => {
      pending = undefined;
      throw Error("Search unavailable");
    }));
}
