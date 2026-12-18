import { annualPay, type Market } from "./calc/negotiation";
export const formats = [
  "Negotiation email",
  "HR call",
  "Counteroffer",
  "Salary justification",
  "Accept offer",
  "Decline offer",
] as const;
export type Format = (typeof formats)[number];
export const tones = ["Professional", "Warm", "Direct"] as const;
export type Details = {
  market: Market;
  basis: string;
  role: string;
  company: string;
  recipient: string;
  name: string;
  years: string;
  achievement: string;
  offer: string;
  target: string;
  tone: (typeof tones)[number];
};
export function empty(market: Market): Details {
  return {
    market,
    basis: market === "India" ? "fixed pay" : "base salary",
    role: "",
    company: "",
    recipient: "",
    name: "",
    years: "",
    achievement: "",
    offer: "",
    target: "",
    tone: "Professional",
  };
}
export function draft(input: Details, format: Format) {
  const {
    market,
    basis,
    role,
    company,
    name,
    recipient,
    years,
    achievement,
    offer,
    target,
    tone,
  } = input;
  const job =
    (role.trim() ? role.trim() + " position" : "role") +
    (company.trim() ? " at " + company.trim() : "");
  const warm = tone === "Warm",
    direct = tone === "Direct";
  const greeting = recipient.trim()
    ? (warm ? "Hi " : "Hello ") + recipient.trim() + ","
    : "Hello,";
  const closing =
    (warm ? "Warm regards" : direct ? "Thanks" : "Best regards") +
    (name.trim() ? ",\n" + name.trim() : "");
  const paragraphs = (...lines: string[]) => lines.filter(Boolean).join("\n\n");
  const email = (subject: string, ...body: string[]) =>
    paragraphs(
      "Subject: " + subject + (role.trim() ? " — " + role.trim() : ""),
      greeting,
      ...body,
      closing,
    );
  const thanks = warm
    ? "Thank you so much for offering me the " +
      job +
      ". I’m excited about working with the team."
    : "Thank you for offering me the " + job + ".";
  if (format === "Decline offer")
    return email(
      "Regarding your offer",
      "Thank you for offering me the " + job + ".",
      "After careful consideration, I’ve decided to decline the offer. I appreciate the time you and the team spent with me during the interview process.",
      warm
        ? "I hope we have a chance to work together in the future."
        : "I wish you and the team continued success.",
    );
  const offerPay = annualPay(offer, market);
  const offered = offerPay?.label;
  const pay = "annual " + basis;
  if (format === "Accept offer")
    return email(
      "Offer acceptance",
      thanks,
      "I’m pleased to accept the " +
        job +
        (offered ? " with " + pay + " of " + offered : "") +
        " as outlined in the written offer.",
      "Please let me know the next steps and any documents you need from me before my start date.",
    );
  const goal = annualPay(target, market);
  if (goal && offerPay && goal.value.lte(offerPay.value))
    throw Error(
      "For a higher offer, enter a target above the offered amount or leave the offer blank.",
    );
  const experience = years.trim();
  if (experience && !/^\d{1,2}(?:\.\d)?$/.test(experience))
    throw Error("Enter years of experience as a number, such as 3.5.");
  const evidence = achievement.trim().replace(/\s+/g, " ");
  const caseForPay = [
    experience && !/^0+(?:\.0)?$/.test(experience)
      ? "I bring " +
        experience +
        (/^0?1(?:\.0)?$/.test(experience) ? " year" : " years") +
        " of relevant experience."
      : "",
    evidence && !/[.!?]$/.test(evidence) ? evidence + "." : evidence,
  ]
    .filter(Boolean)
    .join(" ");
  const ask = goal
    ? direct
      ? "I’m seeking " + pay + " of " + goal.label + "."
      : "Would you be open to " + pay + " of " + goal.label + "?"
    : "Is there room to increase the " + pay + "?";
  const fallback =
    "If the salary is fixed, could we discuss when compensation would next be reviewed and how that review would work?";
  if (format === "HR call")
    return paragraphs(
      "Open the conversation",
      thanks,
      "Make your case",
      caseForPay ||
        "Could we go over the responsibilities and how the team set the compensation for this role?",
      "Ask, then pause",
      offered
        ? "I’ve reviewed the proposed " + pay + " of " + offered + ". " + ask
        : ask,
      "If the range is fixed",
      fallback,
      "Close",
      "Could you send the final terms in writing so I can review them?",
    );
  if (format === "Salary justification")
    return paragraphs(
      "Compensation request for the " + job,
      offered ? "The proposed " + pay + " is " + offered + "." : "",
      goal
        ? "My target is " + goal.label + " in " + pay + "."
        : "I’d like to discuss how the " +
            pay +
            " reflects the scope of the position.",
      caseForPay,
      direct
        ? "Please let me know how this fits the range for the role."
        : warm
          ? "I’d love to discuss how I can contribute to the team."
          : "I’d welcome a discussion about how my background fits the team’s expectations and the compensation range for this role.",
    );
  if (format === "Counteroffer")
    return email(
      "Revised compensation request",
      warm
        ? "I appreciate the time you’ve taken to revisit the offer for the " +
            job +
            "."
        : "Thank you for reviewing the compensation for the " + job + ".",
      offered
        ? "I’ve considered the offer of " + offered + " in " + pay + "."
        : "I’ve reviewed the proposed terms.",
      caseForPay,
      ask,
      direct ? "Could you confirm whether this is possible?" : fallback,
    );
  return email(
    "Compensation discussion",
    thanks,
    offered
      ? "I’ve reviewed the proposed " + pay + " of " + offered + ". " + ask
      : ask,
    caseForPay,
    direct
      ? "Please let me know what’s possible."
      : "I’d be happy to discuss this on a call. Thank you for considering my request.",
  );
}
