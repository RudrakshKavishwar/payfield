import { amortize } from "./amortization";
import { intent } from "../ask-intent";
import { states } from "../data/states";
import { check, d, usd, positive, total } from "./money";
import { paycheck, type Status } from "./paycheck";
import { inHandSalary } from "./in/in-hand-salary";
import { forms } from "./in/ui";
import { inr } from "./in/money";
import { emi } from "./in/emi";
import { manual } from "./fields";

export type Mode = "us" | "india" | "move" | "emi";
export type Scenario = {
  mode: Mode;
  currency: "USD" | "INR";
  vehicle: boolean;
  amount: string;
  from: string;
  to: string;
  status: Status;
  state: string;
  regime: "new" | "old";
  pt: string;
  rate: string;
  months: string;
  cost: string;
};
export const jurisdictions = states
  .map((s) => s.data)
  .sort((a, b) => a.name.localeCompare(b.name, "en"));
const indiaDefaults = Object.fromEntries(
  forms["in-hand-salary"].map(([k, , v]) => [k, v]),
);
export const blank: Scenario = {
  mode: "us",
  currency: "USD",
  vehicle: false,
  amount: "",
  from: "",
  to: "",
  status: "single",
  state: "",
  regime: "new",
  pt: "",
  rate: "",
  months: "",
  cost: "0",
};
const cityStates: Record<string, string> = {
  hyderabad: "TG",
  telangana: "TG",
  ahmedabad: "GJ",
  surat: "GJ",
  gujarat: "GJ",
  mumbai: "MH",
  pune: "MH",
  maharashtra: "MH",
};
const scale: Record<string, number> = {
  lakh: 100000,
  lac: 100000,
  lpa: 100000,
  l: 100000,
  crore: 10000000,
  cr: 10000000,
  k: 1000,
  m: 1000000,
  million: 1000000,
};
function americanStates(text: string) {
  const locations = jurisdictions
    .flatMap(({ code, name }) => {
      const found =
        new RegExp("\\b" + name + "\\b", "i").exec(text) ??
        new RegExp("\\b" + code + "\\b").exec(text);
      return found ? [{ code, at: found.index, length: found[0].length }] : [];
    })
    .sort((a, b) => a.at - b.at || b.length - a.length);
  return locations
    .filter(
      (s, i) => !locations.slice(0, i).some((x) => s.at < x.at + x.length),
    )
    .map((s) => s.code);
}
export function interpret(
  raw: string,
  previous?: Scenario,
  defaultCurrency: Scenario["currency"] = "USD",
): Scenario {
  const text = raw.trim().slice(0, 400);
  const lower = text.toLowerCase();
  const prediction = intent(text);
  const locations = americanStates(
    text.replace(/\bIN\s+(?=US\b|USA\b|INDIA\b)/gi, ""),
  );
  const city = Object.keys(cityStates).find((c) =>
    new RegExp("\\b" + c + "\\b").test(lower),
  );
  const indian =
    !!city ||
    /₹|\b(?:ctc|inr|rupees?|india|rs\.?|crores?|lakhs?|lacs?|lpa)\b|\d\s*(?:lpa|lakh|lac|cr|l)\b/i.test(
      text,
    );
  const usa =
    locations.length > 0 ||
    /\$|\b(?:usd|u\.?s\.?(?:a)?|united states|dollars?|america)\b/i.test(text);
  check(!(usa && indian), "Please ask about one country at a time.");
  check(
    !/\b(?:hourly|per hour|weekly|per month salary|monthly salary|monthly ctc|monthly gross|a month|per month gross)\b/i.test(
      text,
    ),
    "Please use annual gross salary or annual CTC. For hourly wages, use the paycheck calculator.",
  );
  check(
    !/[-−]\s*[$₹]?\s*\d/.test(text),
    "Enter a positive annual salary or loan amount.",
  );
  check(
    !/\d[\d,.]*\s*(?:k|lakh|lpa)?\s*(?:per month|monthly|\/mo|\/hr|an hour)\b/i.test(
      text,
    ),
    "Please provide annual pay.",
  );
  const isLoan = /\b(?:emi|loans?|borrow|mortgage)\b/i.test(text);
  const moving =
    locations.length === 2 ||
    (!indian &&
      (/\b(?:move|moving|relocate|relocating|relocation)\b/i.test(text) ||
        (prediction === "move" &&
          /\b(?:negotiate|equivalent|match|between)\b/i.test(text))));
  const mode: Mode =
    isLoan ||
    (previous?.mode === "emi" &&
      !moving &&
      !city &&
      !/ctc|salary|earn|paycheck|take.home|income|wages/i.test(text))
      ? "emi"
      : moving
        ? "move"
        : indian
          ? "india"
          : usa
            ? "us"
            : (previous?.mode ?? "us");
  check(
    (!isLoan &&
      !/\b(?:stocks?|crypto|bitcoin|invest|weather|pension|refund)\b/i.test(
        text,
      )) ||
      isLoan,
    "I can estimate annual salary take-home, a US move or a loan payment. Try one of the examples.",
  );
  check(locations.length <= 2, "Please compare just two states.");
  const follow =
    previous &&
    (mode === previous.mode || (!isLoan && !indian && !usa && !moving));
  const v = { ...(follow ? previous : blank), mode };
  if (
    previous?.mode === "move" &&
    !isLoan &&
    !indian &&
    locations.length < 2 &&
    !/paycheck|take.home|salary in/i.test(text)
  )
    v.mode = "move";
  if (v.mode === "move" && previous?.mode === "move" && !follow)
    Object.assign(v, previous);
  const rate = lower.match(/(\d+(?:\.\d+)?)\s*(?:%|percent\b)/);
  const term = lower.match(/(\d+)\s*(years?|yrs?|months?|mos?)\b/);
  if (v.mode === "emi") {
    v.currency = usa
      ? "USD"
      : indian
        ? "INR"
        : previous?.mode === "emi"
          ? previous.currency
          : defaultCurrency;
    if (isLoan) v.vehicle = /\b(?:auto|car|vehicle)\b/i.test(text);
    if (rate) v.rate = rate[1];
    if (term)
      v.months = d(term[1])
        .mul(term[2].startsWith("y") ? 12 : 1)
        .toString();
  } else
    check(
      !rate,
      "For percentage adjustments, use the full calculator. I can estimate from annual gross pay.",
    );
  const rest = lower
    .replace(rate?.[0] ?? "", " ")
    .replace(term?.[0] ?? "", " ");
  const values = [
    ...rest.matchAll(
      /\d[\d,]*(?:\.\d+)?\s*(million|crores?|lakhs?|lacs?|lpa|cr|l|k|m)?\b/g,
    ),
  ];
  check(
    values.length <= 1,
    "Please give one salary or loan amount at a time. Add other details in the fields below.",
  );
  const match = values[0];
  if (match) {
    const number = match[0]
      .trim()
      .match(/^[\d,]+(?:\.\d+)?/)![0]
      .replace(/,$/, "");
    check(
      /^\d+(?:\.\d+)?$|^\d{1,3}(?:,\d{3})+(?:\.\d+)?$|^\d{1,2}(?:,\d{2})*,\d{3}(?:\.\d+)?$/.test(
        number,
      ),
      "Check the digit grouping in your amount.",
    );
    v.amount = d(number.replaceAll(",", ""))
      .mul(scale[match[1]?.replace(/s$/, "")] ?? 1)
      .toFixed();
  }
  if (city) v.state = cityStates[city];
  if (/\bold\b/.test(lower)) v.regime = "old";
  if (/\bnew regime\b/.test(lower)) v.regime = "new";
  if (/\b(married|jointly|mfj)\b/.test(lower)) v.status = "mfj";
  if (/\bsingle\b/.test(lower)) v.status = "single";
  if (/head of household|\bhoh\b/.test(lower)) v.status = "hoh";
  if (locations.length) {
    if (v.mode === "move" && v.from && locations.length === 1)
      v.to = locations[0];
    else v.from = locations[0];
    if (locations[1]) v.to = locations[1];
  }
  check(
    isLoan ||
      moving ||
      prediction === "salary" ||
      !!(match && (usa || indian || previous)) ||
      !!(
        previous &&
        (usa ||
          indian ||
          city ||
          locations.length ||
          rate ||
          term ||
          /regime|single|married/.test(lower))
      ),
    "Try a salary, US relocation or loan payment question.",
  );
  check(
    usa || indian || isLoan || moving || previous,
    "Please include your US state or Indian payroll city and the currency.",
  );
  return v;
}

export type Answer = {
  title: string;
  value: string;
  details: [string, string][];
  note: string;
  link: string;
};
function net(state: string, status: Status, pay: string) {
  check(
    !manual(state, status),
    "This state needs a worksheet. Use the full paycheck calculator.",
  );
  return paycheck({
    pay,
    hourly: false,
    hours: 40,
    status,
    state,
    frequency: "monthly",
    asPercent: true,
    retirement: 0,
    health: 0,
    other: 0,
    credit: 0,
    dependents: 0,
  }).annual;
}
export function answer(v: Scenario): Answer {
  const amountLabel =
    v.mode === "india"
      ? "annual CTC in rupees"
      : v.mode === "emi"
        ? v.currency === "USD"
          ? "loan amount in dollars"
          : "loan amount in rupees"
        : "current annual gross salary in dollars";
  check(
    [v.amount, v.pt, v.rate, v.months].every(
      (x) => !x || /^\d+(?:\.\d+)?$/.test(x),
    ) && /^-?\d*(?:\.\d+)?$/.test(v.cost),
    "Use plain numbers without commas or currency symbols in the fields.",
  );
  check(v.amount, "What is your " + amountLabel + "?");
  const amount = positive(v.amount, amountLabel, "1000000000", false);
  if (v.mode === "emi") {
    check(
      v.rate !== "" && v.months !== "",
      "What annual interest rate and term should I use? Try 8.5% for 20 years.",
    );
    if (v.currency === "USD") {
      // The schedule start only labels rows. No dates enter the estimate.
      const loan = amortize(amount, v.rate, Number(v.months), 0, "2000-01");
      return {
        title: "Monthly payment · USD",
        value: usd(loan.payment),
        details: [
          ["Total interest", usd(loan.interest)],
          ["Total repayment", usd(loan.principal.plus(loan.interest))],
        ],
        note: "Fixed rate, principal and interest only. Excludes taxes, insurance, fees and prepayments.",
        link: v.vehicle ? "/calculators/auto-loan" : "/calculators/mortgage",
      };
    }
    const r = emi({
      kind: "home",
      principal: amount,
      annualRate: v.rate,
      months: Number(v.months),
    });
    return {
      title: "Monthly EMI · INR",
      value: inr(r.payment),
      details: [
        ["Total interest", inr(r.totalInterest)],
        ["Total repayment", inr(r.total)],
      ],
      note: "Fixed rate, monthly reducing balance. No fees or prepayments.",
      link: "/in/calculators/emi",
    };
  }
  if (v.mode === "india") {
    check(
      v.state,
      "Where is your payroll based? Enter a city such as Hyderabad, or select your state.",
    );
    check(
      v.state !== "Other" || v.pt !== "",
      "Enter annual professional tax from payroll, including zero if confirmed.",
    );
    const f = indiaDefaults;
    const r = inHandSalary({
      ctc: amount,
      state: v.state === "MH-W" ? "MH" : v.state,
      regime: v.regime,
      age: Number(f.age),
      basicPercent: f.basic,
      hraPercent: f.received,
      capped: true,
      gratuityCost: f.gratuity,
      variable: 0,
      annualRent: f.rent,
      metro: false,
      category: v.state === "MH-W" ? "women" : "men",
      annualProfessionalTax: v.state === "Other" ? v.pt : undefined,
    });
    return {
      title: "Monthly in-hand pay",
      value: inr(r.monthly),
      details: [
        ["Annual take-home", inr(r.annual.net)],
        ["Income tax", inr(r.annual.tax)],
        ["Professional tax", inr(r.annual.professional)],
        ["Employee PF", inr(r.annual.employee)],
      ],
      note:
        "Annual breakdown. Assumes age " +
        f.age +
        ", basic " +
        f.basic +
        "% of CTC, HRA " +
        f.received +
        "% of basic, capped PF, " +
        inr(f.gratuity) +
        " gratuity and no variable pay." +
        (v.regime === "old"
          ? " Uses " + inr(f.rent) + " annual non-metro rent."
          : ""),
      link: "/in/calculators/in-hand-salary",
    };
  }
  check(v.from, "Which US state do you currently work in?");
  const a = net(v.from, v.status, v.amount);
  const note =
    "Annual salary only. No credits, pre-tax deductions, local taxes or supplemental payroll charges modeled.";
  if (v.mode === "us")
    return {
      title: "Monthly take-home",
      value: usd(a.net.div(12)),
      details: [
        ["Annual take-home", usd(a.net)],
        ["Federal income tax", usd(a.incomeTax)],
        ["State income tax", usd(a.stateTax)],
        [
          "Payroll taxes",
          usd(total([a.socialSecurity, a.medicare, a.additional])),
        ],
      ],
      note,
      link: "/calculators/paycheck",
    };
  check(v.to && v.to !== v.from, "Which other US state are you considering?");
  check(
    v.cost !== "" && v.cost !== "-" && d(v.cost).abs().lte(1000000),
    "Enter a monthly cost difference, or zero for unchanged expenses.",
  );
  const target = a.net.plus(d(v.cost).mul(12));
  check(
    target.gt(0),
    "The cost adjustment leaves no positive take-home target.",
  );
  // Search in whole dollars. Verify the returned scenario using the same paycheck model.
  let low = 0,
    high = 1;
  const projected = (pay: number) => net(v.to, v.status, String(pay)).net;
  while (projected(high).lt(target)) {
    low = high;
    high *= 2;
    check(high <= 1e11, "Try a smaller amount.");
  }
  while (high - low > 1) {
    const mid = Math.floor((low + high) / 2);
    if (projected(mid).gte(target)) high = mid;
    else low = mid;
  }
  return {
    title: "Annual salary target in " + v.to,
    value: usd(high),
    details: [
      ["Current monthly net", usd(a.net.div(12))],
      ["Target monthly net", usd(target.div(12))],
      ["Projected monthly net", usd(projected(high).div(12))],
    ],
    note:
      "A pay-equivalence estimate, not a market salary. Costs stay equal unless you enter a change. " +
      note,
    link: "/calculators/paycheck",
  };
}
