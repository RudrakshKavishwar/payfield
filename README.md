# Payfield

US finance and career tools built with Next.js App Router, strict TypeScript, Tailwind and pnpm. Pages are generated from local JSON and trusted MDX. The calculators run in the browser. Contact uses mailto. No database or API credentials are required.

## Local workflow

Use Node 24 and pnpm 10.15.1. From the site directory run `pnpm install --frozen-lockfile` followed by `pnpm dev`. Open http://localhost:3000.

## Publication settings

Set SITE_NAME, SITE_URL (the public HTTPS origin), CONTACT_EMAIL, AUTHOR_NAME and AUTHOR_BIO in your shell or local .env.local before a production build. All five are required and public. Empty values or .example placeholders fail production builds. Development defaults are for local use only. For Playwright export the same values in the test shell.

GOOGLE_SITE_VERIFICATION optionally supplies the Search Console token. PLAUSIBLE_SCRIPT_ID accepts a Plausible script identifier such as pa- followed by the account-specific suffix without .js. Omit it to disable analytics. When configured, visitors must opt in before the script loads. The choice lasts only for the current document. Leave NEXT_PUBLIC_ADS_ENABLED unset.

Run the release checks in order. Review [the launch checklist](LAUNCH_CHECKLIST.md). The build checks internal links and rejects sibling similarity above 80%. The report lists exact null paths. [VERIFY.md](VERIFY.md) groups repeated entries with wildcards. After schema changes regenerate with node scripts/verify.ts --write after preserving any manual review notes. Verified files older than 365 days trigger a warning.

```sh
pnpm verify:report
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm smoke
pnpm lighthouse
```

With an installed Chrome you can skip the Chromium download and set PW_CHANNEL to chrome for Playwright. Set CHROME_PATH to the browser executable if Lighthouse cannot find it. Keep ports 3457 and 3491 free. Smoke tests run against a production build on desktop and a 375px viewport. Lighthouse CI checks home, paycheck and Austin rent locally in mobile mode. Each category must reach 90. Reports stay under .lighthouseci. Scores vary with machine load. Use `pnpm start` for manual production review.

The build validates envelopes with Zod, warns for every pending file and checks generated HTML, sibling similarity, guide lengths and citations, sitemap coverage and image dimensions. Review [DATA_TODO.md](DATA_TODO.md) and /data-status for coverage. All 51 jurisdictions have automatic wage estimates. See the [Phase 5 audit](PHASE_5_AUDIT.md) for assumptions and benchmark coverage. New Mexico estimates use the statutory rate formulas and income-based exemptions for independent resident filers. Arizona estimates use the prior deduction as instructed by 140ES. Ohio exemption tiers are provisional. Check DATA_TODO.md for the other limitations. A federal subtotal cannot be used as final take-home pay.

## Prepare a Vercel release

1. Review data and resolve missing figures where the official sources allow. Check the state worksheets, source links, privacy text and contact address. Have the owner review each dataset. The example domain and mailbox are reserved for local testing.
2. Import the repository into Vercel. Set the root to the directory containing package.json, choose Next.js and Node 24, install with `pnpm install --frozen-lockfile` and build with `pnpm build` so both validation steps run. Use the framework output default.
3. Configure the five required publication settings separately for preview and production. Check that the public origin matches the intended canonical domain. Add optional settings only after approval. Keep ads disabled.
4. After authorization, inspect a preview. Check canonical URLs, /robots.txt, /sitemap.xml, /share/home.png, contact, article references and /data-status. Compare selected results with independently calculated fixtures. Check the mobile layout and all four Lighthouse categories. Promote only after owner approval and monitor real-user Core Web Vitals after launch.

## January refresh

1. Inventory every file under data. Update the schema year, page copy, guides and tax-year tests together. Reset changed envelopes to verified false. Record the precise official URL, actual retrieval date and applicable tax year. Keep observation periods separate.
2. Compare federal.json with the new IRS inflation revenue procedure and newsroom release for all three statuses. Check Publication 15-T for withholding context. Review fica.json against SSA Contribution and Benefit Base, IRS Publication 15 and the IRS Additional Medicare Tax FAQ. Keep employer withholding and annual liability distinct. Refresh the 401(k) limit from the IRS annual retirement release.
3. Check every state and DC with the relevant revenue department. Review taxable bases, deductions, exemptions, bracket edges, payroll exclusions and worksheet notes. Track nulls and uncertainties in DATA_TODO.md. Never infer missing rates.
4. Refresh BLS employment rankings, HUD rent areas, BEA price indexes and any CPI comparisons as releases permit. Recheck market names, neighbors, explicit pairs and links. Preserve source vintages.
5. Update independent fixtures and boundary tests, reviewed article examples and the modification date in lib/seo/site.ts. Run every release check above. Inspect data-status and all pending warnings. Only the owner should flip verified to true after manual comparison. Rerun the checks and rebuild to publish the reviewed status.

