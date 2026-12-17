# Launch checklist

- [ ] Confirm the domain, working contact address and publication name. Configure all three required values in Vercel for the intended environment.
- [ ] Run `pnpm verify:report` and compare [every record](VERIFY.md) with its official publication. Review every null and any stale dates. Leave approval flags to the owner.
- [ ] Review US and India route dependencies in `lib/seo/indexing.ts`. Check the India income tax calculator against both income-tax.json and hra.json. Rebuild after every approval or reversal. Confirm pending pages have noindex and are absent from the sitemap, search index and suggestions.
- [ ] Check that only affected US result pages show verification banners, including paycheck and Texas while pending. Verify that India has no page-level banners and shows inline Estimate labels on results and the quick salary widget.
- [ ] Use `pnpm build` for the Vercel build command. Run `pnpm verify:all` locally or in CI. Use `pnpm check:pages` alone to audit an existing build. For custom output, point NEXT_DIST_DIR at the correct build directory.
- [ ] Check confidence separately for each jurisdiction. Confirm the warning on provisional pages and in both pay tools. Compare rendered noindex directives against sitemap exclusions.
- [ ] Run typecheck, lint, unit tests, pnpm verify:all for the production build followed by link and similarity checks, desktop and mobile smoke tests and mobile Lighthouse. Investigate warnings and require all four categories at 90 or higher.
- [ ] Review the 404, canonical URLs, guide review notes, organization metadata, sharing images and legal pages. Verify that the production build rejects missing and example values.
- [ ] Confirm frame protection, referrer policy, nosniff and CSP diagnostics on the intended host. Review CSP violations before enforcing additional directives.
- [ ] Leave ads and analytics off unless approved. If enabling Plausible, verify no external requests before consent or after decline. Check the public privacy policy and exclude sensitive query strings from shared links.
- [ ] Confirm the optional Search Console tag and domain ownership. After authorized launch submit the sitemap and monitor indexing, performance and errors.
- [ ] Require explicit owner approval before deployment. Record the approved revision and rollback target.

