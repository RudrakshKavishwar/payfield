# Payfield engineering

Use Node 24 and pnpm 10.15.1. Run pnpm install --frozen-lockfile, pnpm dev, pnpm typecheck, pnpm lint, pnpm test, pnpm verify:all (pnpm build followed by pnpm check:pages) and then pnpm smoke (install Chromium via pnpm exec playwright install chromium or set PW_CHANNEL=chrome). Build validates JSON before generating static pages. Target Vercel. Do not deploy. Stop after each phase and report checks. Wait for explicit continuation.

Keep Next.js App Router, strict TypeScript, Tailwind and SSG with generateStaticParams for dynamic pages. No database or Phase 1 backend. Keep email contact mailto only. Configure SITE_URL, SITE_NAME and CONTACT_EMAIL before building for publication.

Keep each calculator pure in lib/calc with shared money.ts and matching Vitest tests. No React there or calculations in components. Use integer cents or decimal.js and display-only half-up rounding. Document independent fixtures. Include fast-check properties for pay and Playwright smoke tests for key routes.

Never hardcode or infer tax or cost figures. Fetch federal tables and deductions from IRS annual revenue procedure and newsroom, withholding from 15-T, Social Security from SSA Contribution and Benefit Base, Medicare from IRS Pub 15, retirement limits from IRS, state taxes from each state revenue department, rent and costs from HUD FMR, BEA RPP or BLS CPI/OES. Use standard amortization. Store data/*.json and data/states/xx.json with taxYear, source URL, retrievedAt ISO date, verified false and data. Only the owner verifies. Warn on every pending file. Validate with Zod. Record missing values as null and track every null or uncertainty in DATA_TODO.md.

Each page needs original copy, unique title, description, one H1, canonical, JSON-LD, visible last update, source links and “For informational purposes only. Not financial or tax advice.” Keep accessible navigation and responsive layouts. No required localStorage. No ad scripts. Use AdSlot with stable id and fixed minimum height only when NEXT_PUBLIC_ADS_ENABLED=true. No placeholders in editorial content. Keep programmatic siblings materially distinct with 400+ unique words and reject similarity above 80% in pnpm check:pages.

The owner authorized the IRS Additional Medicare Tax FAQ for annual liability thresholds. Keep the employer trigger separate. Treat worksheet data as user input, never as official rates. Record supplemental state documents in DATA_TODO.md and preserve one source URL on each state envelope. Keep BEA observation year separate from tax year.

Phase 3 uses BLS employment to select markets. Refresh the city ranking, HUD lead-city areas, nearby link list and BEA comparisons as a unit. Keep 51 state reports, 50 rent markets and only the 30 explicit pairs. The build runs scripts/check-pages.ts against static HTML after Next generation. It checks editorial paragraphs only for the 400-word minimum excluding numeric tokens, and compares every sibling pair by multiset Dice similarity on three-word sequences. Keep the 85% threshold.

Keep MDX local and trusted. Register guides in lib/guides.ts. Check official citations and methodology links. Update lib/seo/site.ts when editing content and keep the sitemap aligned with generated routes. After pnpm build run pnpm smoke and pnpm lighthouse. Keep all four mobile categories at 90 or above. Leave consent and advertising disabled by default.

The owner permits official state legislature publications alongside state revenue departments. Document supplemental sources including BLS CPI series and dates in PHASE_5_AUDIT.md. Leave every verified flag false for owner review.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
