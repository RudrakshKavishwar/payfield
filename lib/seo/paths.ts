import { indiaPages } from "../india";
import { SITE_NAME } from "../site-config";
import { guides } from "../guides";
import { slugs, tools } from "../tools";
import { titles, hubs, type Hub } from "../calc/local/catalog";
export const pages: Record<string, string> = {
  "/": "A closer look at your paycheck",
  "/about": "About " + SITE_NAME + "",
  "/privacy": "Privacy policy",
  "/contact": "Contact " + SITE_NAME + "",
  "/terms": "Terms of use",
  "/disclaimer": "Financial disclaimer",
  "/data-status": "Data sources and review status",
  "/guides": "Money and career guides",
  "/financial-calendar": "Financial calendar",
  "/emergency-fund": "Emergency fund calculator",
  "/credit-card-payoff": "Credit card payoff calculator",
  "/in/credit-card-payoff": "Credit card payoff calculator for India",
};
for (const slug of slugs) pages["/calculators/" + slug] = tools[slug][0];
for (const [slug, title] of guides) pages["/guides/" + slug] = title;
for (const hub of Object.keys(hubs) as Hub[]) {
  pages["/" + hub] = hubs[hub];
  for (const [slug, name] of titles(hub))
    pages["/" + hub + "/" + slug] =
      hub === "take-home-pay"
        ? "Take-home pay in " + name
        : hub === "salary-needed-to-rent"
          ? "Rent and salary in " + name
          : name;
}

Object.assign(pages, indiaPages);
