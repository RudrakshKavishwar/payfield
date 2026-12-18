// Tiny local multinomial Naive Bayes classifier. No user text is used for training.
const examples = {
  salary: [
    "annual salary monthly pay take home paycheck after taxes net",
    "income tax on my gross wages salary earn payroll per year",
    "how much will I receive monthly in hand CTC lakh LPA in India",
    "take home pay salary single married money per month",
    "what is my paycheck after tax earning dollars salary",
  ],
  move: [
    "moving relocating from to salary should negotiate same take home",
    "move between states equal net pay new job offer relocation",
    "switch states relocating salary needed match current paycheck",
    "moving change location equivalent income move negotiate",
  ],
  emi: [
    "EMI loan monthly payment interest years rate car home",
    "borrow loan how much instalment months rupees loan",
    "monthly EMI on home loan calculate interest payments",
  ],
};
type Intent = keyof typeof examples;
const words = (s: string) => s.toLowerCase().match(/[a-z]{3,}/g) ?? [];
const vocab = new Set(
  Object.values(examples).flatMap((group) => words(group.join(" "))),
);
const model = (Object.keys(examples) as Intent[]).map((kind) => {
  const tokens = words(examples[kind].join(" "));
  const weights = new Map<string, number>();
  for (const word of vocab)
    weights.set(
      word,
      Math.log(
        (1 + tokens.filter((x) => x === word).length) /
          (tokens.length + vocab.size),
      ),
    );
  return { kind, weights };
});
export function intent(text: string) {
  const tokens = words(text).filter((t) => vocab.has(t));
  if (!tokens.length) return;
  const scored = model
    .map(({ kind, weights }) => ({
      kind,
      score: tokens.reduce((sum, t) => sum + weights.get(t)!, 0),
    }))
    .sort((a, b) => b.score - a.score);
  return scored[0].score - scored[1].score > 0.32 ? scored[0].kind : undefined;
}
