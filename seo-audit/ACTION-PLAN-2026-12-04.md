# MÎJAH SEO Action Plan

**Based on:** [Full SEO Audit — 4 December 2026](FULL-AUDIT-REPORT-2026-12-04.md)  
**Current directional health score:** 72/100 (provisional)

## High priority — resolve trust and deployment issues

1. **Complete the legal notice and publish it.** Fill the professional address and phone in `mentions-legales.html`, confirm the legal contact details, then remove it from the build's draft exclusion. Confirm `/mentions-legales` returns 200, add a footer link, and include it in the sitemap if it should be indexable. Do not publish the current placeholder version.
2. **Remove or dynamically validate fixed urgency statements.** The Elixir page currently says 12 units remain and 23 orders were placed this week. Keep these only if live inventory/order data supports them on every view; otherwise remove them.
3. **Correct `llms.txt`.** Change Mango Butter from €19.90 to the current €14.90 price and check the remaining product details against the PDPs.
4. **Reconcile hosting headers.** Compare the deployed Netlify build with `netlify.toml`; confirm the four configured security headers are present on the live homepage and representative pages.
5. **Redirect `/index.html`.** Fix the deployed routing so it 301 redirects to `/`, matching the intended canonical and repository rule.

## Medium priority — strengthen content and commerce signals

6. **Create a consistent author profile.** Use the founder/editor's chosen public name, accurate experience, and relevant credentials; align visible bylines with Person/Article schema.
7. **Support or soften benefit claims.** Review the About-page circulation, regrowth, and hair-loss statements and add suitable evidence and careful wording where justified.
8. **Improve collection-page value.** Add concise selection guidance and explain the role of each product and the three-step routine. Prioritize usefulness over reaching a word-count quota.
9. **Align collection Product schema.** Replace old PNG image references with the current WebP assets. Keep complete shipping/return data on authoritative product pages and ensure collection values remain consistent.
10. **Verify stockist entities.** Confirm the listed businesses and use their real names and URLs, or replace ambiguous LocalBusiness markup with a neutral list.

## Medium priority — validate performance and mobile UX

11. **Run mobile CWV checks.** Re-run PSI or CrUX when the 429 limit clears; capture LCP, INP, and CLS for homepage and product pages. Do not treat the current source estimates as measured results.
12. **Check mobile purchase visibility.** Capture product-page screenshots at common mobile widths; move or add a purchase control earlier if the CTA is below the first useful screen.
13. **Reduce homepage video competition.** Keep the small poster image prioritized and test `preload="metadata"` or `preload="none"` for the autoplay hero video.
14. **Review GSAP fallbacks.** Ensure important product content remains visible if animation scripts load late or fail.

## Low priority — keep site data aligned

15. **Review sitemap `lastmod` values** for the seven pages still dated 2026-09-28; update content and dates only where the page has actually changed.
16. **Keep structured entities consistent** by referencing the homepage Organization `@id` in About, Article publisher/author, and Offer seller nodes where appropriate.
17. **Measure authority before link-building claims.** Connect GSC/backlink tooling or perform an approved off-page baseline before deciding whether domain authority or link acquisition is the main growth constraint.

## Completion checks

- `/mentions-legales` returns 200 with complete details and no placeholders.
- `/index.html` redirects once to `/`.
- Live response headers match the repository configuration.
- Product page and `llms.txt` prices agree.
- Any displayed inventory/order counts come from current, supportable data.
- CWV and mobile CTA findings are recorded from actual measurements when available.
