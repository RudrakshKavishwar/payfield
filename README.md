# Payfield

US finance and career tools built with Next.js App Router, strict TypeScript, Tailwind and pnpm. Pages are generated from local JSON and trusted MDX. The calculators run in the browser. Contact uses mailto. No database or API credentials are required.

## Local workflow

Use Node 24 and pnpm 10.15.1. From the site directory run `pnpm install --frozen-lockfile` followed by `pnpm dev`. Open http://localhost:3000.

## Install and test offline

For mobile layout and theme changes use `pnpm dev --webpack`. For installation and offline checks, configure the publication settings below, stop the development server and run `pnpm build` followed by `pnpm start`. Use localhost or HTTPS. A phone browsing a computer's plain HTTP network address cannot register the worker. For a local phone test use a trusted HTTPS development origin.

Open the menu and choose **Install Payfield** or use the browser’s Add to Home Screen command. Wait for **Offline ready** before disconnecting. Reload the home page offline to see the saved calculator list. US salary-to-hourly, India EMI and both inflation pages support offline navigation at their standard URLs. Reconnect and reload for updated content. Online-only features include tax estimates, search and AI requests.

The production worker fetches only the allowlisted public page templates and their static assets for storage. It uses a new cache each build and retires older versions when the new worker activates. Close older tabs to allow activation. No user inputs are saved by the worker. Clear site data to reset stored files and theme preference. Use a separate browser profile for development if you already installed the production build on that origin.

## Publication settings

Set SITE_NAME, SITE_URL (the public HTTPS origin) and CONTACT_EMAIL in your shell or local .env.local before a production build. All three are required and public. Legacy author fields are optional and ignored. Empty values or .example placeholders fail production builds. Development defaults are for local use only. For Playwright export the same values in the test shell.

GOOGLE_SITE_VERIFICATION optionally supplies the Search Console token. PLAUSIBLE_SCRIPT_ID accepts a Plausible script identifier such as pa- followed by the account-specific suffix without .js. Omit it to disable analytics. When configured, visitors must opt in before the script loads. The choice lasts only for the current document. Leave NEXT_PUBLIC_ADS_ENABLED unset.

Run the release checks in order. Review [the launch checklist](LAUNCH_CHECKLIST.md). The separate page audit checks internal links and rejects sibling similarity above 80%. The report lists exact null paths. [VERIFY.md](VERIFY.md) groups repeated entries with wildcards. After schema changes regenerate with node scripts/verify.ts --write after preserving any manual review notes. Verified files older than 365 days trigger a warning.

```sh
pnpm verify:report
pnpm typecheck
pnpm lint
pnpm test
pnpm verify:all
pnpm exec playwright install chromium
pnpm smoke
pnpm lighthouse
```

With an installed Chrome you can skip the Chromium download and set PW_CHANNEL to chrome for Playwright. Set CHROME_PATH to the browser executable if Lighthouse cannot find it. Keep ports 3457 and 3491 free. Smoke tests run against a production build on desktop and a 375px viewport. Lighthouse CI checks home, paycheck and Austin rent locally in mobile mode. Each category must reach 90. Reports stay under .lighthouseci. Scores vary with machine load. Use `pnpm start` for manual production review.

Use `pnpm build` on Vercel. It validates envelopes with Zod, warns for every pending file and runs Next.js. Run `pnpm verify:all` locally or in CI to build and then run `pnpm check:pages`. The audit looks under .next/server/app relative to the project. Set NEXT_DIST_DIR only to inspect a custom Next.js build directory (absolute or relative to the project). The audit checks generated HTML, sibling similarity, guide lengths and citations, sitemap coverage and image dimensions. Review [DATA_TODO.md](DATA_TODO.md) and /data-status for coverage. All 51 jurisdictions have automatic wage estimates. See the [Phase 5 audit](PHASE_5_AUDIT.md) for assumptions and benchmark coverage. New Mexico estimates use the statutory rate formulas and income-based exemptions for independent resident filers. Arizona estimates use the prior deduction as instructed by 140ES. Ohio exemption tiers are provisional. Check DATA_TODO.md for the other limitations. A federal subtotal cannot be used as final take-home pay.

## Prepare a Vercel release

1. Review data and resolve missing figures where the official sources allow. Check the state worksheets, source links, privacy text and contact address. Have the owner review each dataset. The example domain and mailbox are reserved for local testing.
2. Import the repository into Vercel. Set the root to the directory containing package.json, choose Next.js and Node 24, install with `pnpm install --frozen-lockfile` and build with `pnpm build` without the local page audit. Use the framework output default.
3. Configure the three required publication settings separately for preview and production. Check that the public origin matches the intended canonical domain. Add optional settings only after approval. Keep ads disabled.
4. After authorization, inspect a preview. Check canonical URLs, /robots.txt, /sitemap.xml, /share/home.png, contact, article references and /data-status. Compare selected results with independently calculated fixtures. Check the mobile layout and all four Lighthouse categories. Promote only after owner approval and monitor real-user Core Web Vitals after launch.

## January refresh

1. Inventory every file under data. Update the schema year, page copy, guides and tax-year tests together. Reset changed envelopes to verified false. Record the precise official URL, actual retrieval date and applicable tax year. Keep observation periods separate.
2. Compare federal.json with the new IRS inflation revenue procedure and newsroom release for all three statuses. Check Publication 15-T for withholding context. Review fica.json against SSA Contribution and Benefit Base, IRS Publication 15 and the IRS Additional Medicare Tax FAQ. Keep employer withholding and annual liability distinct. Refresh the 401(k) limit from the IRS annual retirement release.
3. Check every state and DC with the relevant revenue department. Review taxable bases, deductions, exemptions, bracket edges, payroll exclusions and worksheet notes. Track nulls and uncertainties in DATA_TODO.md. Never infer missing rates.
4. Refresh BLS employment rankings, HUD rent areas, BEA price indexes and any CPI comparisons as releases permit. Recheck market names, neighbors, explicit pairs and links. Preserve source vintages.
5. Update independent fixtures and boundary tests, reviewed article examples and the modification date in lib/seo/site.ts. Run every release check above. Inspect data-status and all pending warnings. Only the owner should flip verified to true after manual comparison. Rerun the checks and rebuild to publish the reviewed status.


## India section

The US home remains at /. The India hub at /in links to ten tools, 25 salary comparisons, six loan examples and nine MDX guides. The two root layouts share components/SiteLayout.tsx. The experimental globalNotFound option maintains the site-wide 404 across layouts. The static route list in lib/india.ts also feeds Open Graph images, sitemap and indexing decisions. Regenerate route types with pnpm exec next typegen using the publication settings if needed.

See [India calculation notes](data/in/README.md). India uses the shared verification policy below. The salary, EPF and PPF pages also retain their manual-input or projection warnings. Never infer a missing professional tax amount or use a historical EPF declaration as a current rate. Revisit the policy when official records change. Salary examples use a sample Maharashtra offer. EMI examples use illustrative borrowing terms. Check each new article against the official rules for its tax year.

Run pnpm verify:all locally, followed by pnpm smoke. Run pnpm lighthouse for the US sample and pnpm lighthouse:india for the India hub, income tax comparison and a home loan example. Use pnpm build on Vercel. Verification checks include the rendered guide word counts, source domains, indexing, language and separate similarity limits for salary and EMI articles. Preserve all source files and the owner review queue when refreshing data.

The static search index at /search-index.json uses the same indexing policy as the sitemap. Search and directory filters fetch it on demand. Use / or Ctrl/Cmd+K to open search, arrow keys and Enter to select, and Escape to close.

## Verification and indexing

Register each route and the data behind its computed results in `lib/seo/indexing.ts`. A missing policy stops generation. Shared citations and navigation links alone do not make a page depend on the linked figures. Home, US directories, all guides, legal pages, About, Contact and data status stay indexable. The India hub requires verification of income tax, HRA, employment and professional tax for the salary widget. Computed pages without any verification records, including formula-only tools and EMI examples, stay noindex. A report with an interactive calculator inherits its selectable inputs, so a US state report needs all payroll records as well as the labor record.

Only the owner should approve files. On the next build, any dependency without an explicit `verified: true` gives the page `noindex, follow`. Only affected US calculator, state, city and comparison results show a page-level Estimate banner. India shows a muted inline Estimate label beside results, including worked examples and the quick salary widget, regardless of indexing status. The sitemap, static search index and search suggestions exclude noindex pages. Once every dependency is verified the page becomes eligible, subject to the existing provisional state and manual India safeguards. For example, the Indian income tax calculator requires both income-tax.json and hra.json. The deposit calculator uses income-tax.json for TDS and does not need hra.json.

Use `pnpm build` on Vercel. It runs validation and Next.js only. After a local build, `pnpm check:pages` audits existing output without rebuilding. Use `pnpm verify:all` for both steps in sequence. The audit checks estimate notices by route and result type, compares the search index with the sitemap and checks internal links. If output is missing, check the printed path and build locally or set NEXT_DIST_DIR to the matching output directory.

## Result explanations

Every calculator explains the displayed figures locally without a request. Changing inputs discards the previous AI view. No account, cookies, browser storage or credentials are needed for standard explanations.

The optional button requires AI_EXPLAIN_ENABLED=true at build time and runtime. Set ANTHROPIC_API_KEY, AI_MODEL and a positive integer AI_DAILY_CAP on the server. Never use public environment variables for credentials. The POST handler at /api/explain accepts only known result labels and formatted numeric values. It limits requests to 2 KiB, output to 300 tokens and processing to 8 seconds. Missing configuration, invalid numbers and provider failures leave the default explanation in place. The number check cannot establish whether prose correctly interprets a figure. Review the provider's retention terms before enabling it.

The per-IP throttle is best-effort, with six requests per minute per process. Terminate traffic at a trusted proxy that replaces client-supplied IP headers. A process-local cache holds at most 128 redacted wording patterns, reusable for five minutes and keyed by a salted hash. Figures are reinserted from the current request. No raw inputs or responses are persisted or logged by the application.

For single-process local testing the daily counter resets at UTC midnight or process restart. For Vercel, configure UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN for the shared atomic daily counter. Use the same counter for any other multi-process host. Only a dated counter is sent to Redis. Vercel fails closed if the shared counter is missing or unreachable. Cache hits do not consume the daily allowance. Provider attempts, including failures, do. No service needs to be provisioned when the feature is off.

## India tax-saving optimizer

The optimizer at /in/calculators/tax-saving-optimizer is for ordinary resident income. Existing claims and additional room are separate. House rent allowance and professional tax are held fixed. Enter full savings and time-deposit interest separately. The search keeps gross income unchanged as different amounts of that interest become eligible claims.

For fixed income the old-regime engine sees only the total eligible deductions after caps. Each additional paisa can reduce or leave tax unchanged. Visiting cumulative category limits therefore includes a global minimum without a Cartesian search. Binary search identifies the first feasible paisa at which old tax is strictly lower than new tax before rounding. A tie does not count. The engine evaluates at most 70 old-regime scenarios plus one new-regime baseline. The ranking evaluates each category independently at the current claims, so its standalone savings cannot be added together.

The tax and HRA files must both be verified before the optimizer can appear in search and the sitemap. The accompanying guide remains indexable under the editorial policy.
