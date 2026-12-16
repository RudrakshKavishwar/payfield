export function tokens(text: string) {
  return (
    text
      .toLowerCase()
      .replace(/(?<=\d),(?=\d)/g, "")
      .match(/[\p{L}\d]+(?:[.’'-][\p{L}\d]+)*/gu) ?? []
  );
}
// Multiset Sørensen–Dice coefficient on consecutive three-word phrases.
// Keeping repetitions prevents a long copied block from being hidden by a few new words.
export function phrases(body: string) {
  const words = tokens(body);
  const counts = new Map<string, number>();
  for (let i = 2; i < words.length; i++) {
    const key = words.slice(i - 2, i + 1).join(" ");
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return { counts, size: Math.max(0, words.length - 2) };
}
export function similarity(
  a: ReturnType<typeof phrases>,
  b: ReturnType<typeof phrases>,
) {
  let shared = 0;
  for (const [key, n] of a.counts)
    shared += Math.min(n, b.counts.get(key) ?? 0);
  return a.size + b.size === 0 ? 1 : (2 * shared) / (a.size + b.size);
}
export function audit(group: Record<string, string>) {
  const records = Object.entries(group).map(([slug, body]) => {
    const count = tokens(body).filter((t) => /\p{L}/u.test(t)).length;
    if (count < 400)
      throw Error(slug + " has only " + count + " editorial words");
    return { slug, count, grams: phrases(body) };
  });
  let max = 0,
    closest = "";
  for (const [i, a] of records.entries())
    for (const b of records.slice(i + 1)) {
      const score = similarity(a.grams, b.grams);
      if (score > max) {
        max = score;
        closest = a.slug + " and " + b.slug;
      }
    }
  if (max > 0.8)
    throw Error("Excessive sibling similarity " + max + " for " + closest);
  return {
    pages: records.length,
    min: Math.min(...records.map((r) => r.count)),
    max,
    closest,
  };
}
