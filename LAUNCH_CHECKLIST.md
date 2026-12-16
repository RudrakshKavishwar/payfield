# Launch checklist

- [ ] Confirm the domain, working contact address, publication name and author's identity and biography. Configure all five required values in Vercel for the intended environment.
- [ ] Run `pnpm verify:report` and compare [every record](VERIFY.md) with its official publication. Review every null and any stale dates. Leave approval flags to the owner.
- [ ] Check confidence separately for each jurisdiction. Confirm the warning on provisional pages and in both pay tools. Compare rendered noindex directives against sitemap exclusions.
- [ ] Run typecheck, lint, unit tests, production build including link and similarity checks, desktop and mobile smoke tests and mobile Lighthouse. Investigate warnings and require all four categories at 90 or higher.
- [ ] Review the 404, canonical URLs, guide bylines, organization metadata, sharing images and legal pages. Verify that the production build rejects missing and example values.
- [ ] Confirm frame protection, referrer policy, nosniff and CSP diagnostics on the intended host. Review CSP violations before enforcing additional directives.
- [ ] Leave ads and analytics off unless approved. If enabling Plausible, verify no external requests before consent or after decline. Check the public privacy policy and exclude sensitive query strings from shared links.
- [ ] Confirm the optional Search Console tag and domain ownership. After authorized launch submit the sitemap and monitor indexing, performance and errors.
- [ ] Require explicit owner approval before deployment. Record the approved revision and rollback target.

