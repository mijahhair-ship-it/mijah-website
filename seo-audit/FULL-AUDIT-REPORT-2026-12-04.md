# MÎJAH Full SEO Audit

**Audit date:** 4 December 2026  
**Site:** [mijah.fr](https://mijah.fr)  
**Business type:** French direct-to-consumer e-commerce, textured-hair care  
**Coverage:** 38 live sitemap URLs, source review, technical checks, structured data, content, e-commerce, GEO, and search experience

## Executive summary

**Provisional SEO health score: 72/100.** This is a directional score from the evidence below, not a score based on Search Console traffic or complete field performance data. The site's technical base, product markup, and intent-to-page mapping are strong. The highest-value work now is resolving the unpublished legal-notice page, correcting stale product information in `llms.txt`, validating fixed urgency claims, and reconciling live hosting behavior with the repository configuration.

There are **no verified indexing blockers** in the checks completed. The live sitemap returns 38 URLs and all 38 returned HTTP 200 on HEAD checks. `robots.txt` allows crawling and lists the sitemap. Search performance, live SERP visibility, backlinks, and Core Web Vitals remain unverified.

### Score breakdown

| Category | Score | Evidence confidence |
|---|---:|---|
| Technical SEO | 82 | Medium-high; live endpoints and source checked |
| Content quality / E-E-A-T | 58 | Medium; source review, no user or SERP data |
| On-page SEO | 72 | Medium; source review |
| Schema / structured data | 88 | High for JSON parsing and source consistency; no Rich Results Test |
| Performance | 65 | Low; source-based estimate only, no current CWV data |
| AI search readiness | 70 | Medium-low; source checks only, no live AI visibility checks |
| Images | 70 | Medium-low; page assets checked, no rendered-page audit |

The weighted total uses the SEO skill's category weights (22%, 23%, 20%, 10%, 10%, 10%, and 5%). The score is provisional because PSI was rate-limited and no GSC, CrUX, GA4, SERP, backlink, or AI-platform data was available.

## Technical SEO

### Passing checks

- `https://mijah.fr/`, `robots.txt`, and `sitemap.xml` return HTTP 200.
- The sitemap contains 38 canonical URLs. All 38 returned HTTP 200 in live HEAD checks; 35 image entries are present.
- `robots.txt` allows all user agents and references the sitemap.
- `www` and HTTP requests consolidate to the HTTPS apex in one redirect.
- Homepage has a French language declaration, viewport metadata, canonical, `fr` and `x-default` hreflang, and index/follow directives.
- Ordinary and Googlebot user-agent responses were similar in size (about 96 KB), with no sign of a JS-only page shell.
- Live 404 behavior was confirmed for an invalid path.

### Findings

- **Medium — duplicate homepage URL:** `/index.html` returns 200 with the homepage content and canonical to `/`, despite a 301 rule in `netlify.toml`. Confirm why the deployed redirect is not taking effect and make it a single-hop 301.
- **Medium — deployment/config mismatch:** the live homepage response exposes HSTS but not the `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and `Permissions-Policy` headers configured in `netlify.toml`. Confirm the deployed build/headers rules.
- **High — legal notice is not published:** `/mentions-legales` and `/mentions-legales.html` both return 404. The source template is intentionally excluded from the build because its business address and phone still contain placeholders. Complete the business details before publishing; do not expose the placeholder copy.
- **Sitemap freshness:** 31 URLs show `lastmod` 2026-11-30 and 7 older posts show 2026-09-28. This is varied rather than a blanket timestamp, but verify the older dates if those pages changed since September.

## Content quality and E-E-A-T

- **Medium-high — author identity is generic:** the About page identifies only “La Fondatrice MÎJAH” / “Fondatrice & Formulatrice”; article bylines and author entities are similarly generic or inconsistent. Use a consistent named author/editor profile with verifiable experience and credentials.
- **Medium — content depth:** the checked recent article bodies are generally about 457–1,076 words; most are under the skill's 1,500-word topical-coverage benchmark. Treat this as a prompt to add missing evidence, routines, examples, and useful detail, not as a word-count target by itself.
- **Medium — category landing page:** the collection page is comparatively short (about 272 visible words in the source review). Add useful selection guidance, product differences, and routine context if it is intended to rank for broad category searches.
- **Medium — claims need support:** the About page says the products stimulate blood circulation and can favor regrowth/reduce hair loss without a nearby citation in the sampled copy. Support and qualify claims carefully or soften them. The earlier “as effective as minoxidil” wording was not found in the current sampled pages.
- **Positive:** the rosemary guide cites a PubMed study and clearly says that the study does not demonstrate MÎJAH product efficacy. Blog-to-product internal links are present in newer articles.

## On-page SEO and search experience

- Product page H1s now name the products clearly; the September audit's generic product H1 concern appears fixed.
- Product, collection, France landing, routine, and blog pages map coherently to transactional, geographic, and informational intent. No obvious page-type mismatch was found from source review.
- The main on-page opportunity is improving the category introduction and making authorship and evidence easier to verify.
- **Mobile conversion needs browser confirmation:** product purchase controls follow several information and trust blocks. The Elixir page's add-to-cart button appears after its H1, price, description, benefits, trust badges, and urgency claims. A mobile screenshot and viewport measurement were unavailable, so no exact CTA position is claimed.
- **Trust risk:** the Elixir page states “only 12 units left” and “23 people ordered this item this week.” These are hard-coded in the source. Keep them only if they are current and substantiated; otherwise remove them.

## Structured data and e-commerce

- Across top-level HTML pages, 74 JSON-LD blocks were found; all parsed as JSON. No JSON parse errors were found.
- Three individual product pages and the Trio page contain Product/Offer data. Visible prices and schema prices match: Elixir €18.10, Rosemary €12.80, Mango €14.90, Trio €45.80. Shipping details and a 30-day return policy are present on product offers.
- Rating markup is absent from the sampled product schema, so the prior review-count mismatch appears resolved.
- Homepage contains WebSite and Organization entities; Organization includes Instagram and TikTok `sameAs` links. Article publisher logos and breadcrumbs are present in sampled articles.
- **Medium — collection schema uses older PNGs:** `collection.html` Product entries refer to PNG image URLs while visible cards use optimized WebP assets. Align these URLs. The collection's embedded Offer data also omits shipping and returns details; individual PDPs should remain the authoritative product data.
- **Low — entity consolidation:** the Organization has an `@id` on the homepage but not consistently on About, author/publisher, and seller nodes. Reuse the same Organization entity ID where appropriate.
- FAQPage markup exists on commercial pages. Do not rely on Google FAQ rich results for a commercial site; keep the markup for content structure only.
- No GTIN was found. Add one only if the product has a valid barcode.
- Stockist schema labels two area-level listings as LocalBusiness without identifiable store names or direct store URLs. Verify that these represent real businesses before presenting them as such; otherwise use a neutral stockist list or remove the ambiguous local-business entities.

## Performance and images

- **Core Web Vitals are unverified.** PageSpeed Insights returned HTTP 429; the local checker also failed to produce valid metrics. No current LCP, INP, or CLS result should be treated as pass/fail.
- Homepage has a 28 KB WebP poster preloaded with high priority, but also preloads the autoplay hero video at high priority. Consider keeping the poster prioritized and reducing the video's preload to avoid competition on mobile.
- Product hero images are WebP, roughly 81–107 KB, dimensioned, and use descriptive alt text. Font CSS uses `font-display: swap`.
- GSAP animations start some product imagery from opacity zero after a short delay. Confirm that important content remains visible and stable when JavaScript is delayed or unavailable.
- The asset directory contains large legacy images and videos (including a 7.64 MB PNG). Check whether any are loaded on key pages before prioritizing conversion; current product hero assets are already optimized.

## AI search readiness and authority

- `robots.txt` permits crawlers; homepage and article content are present in initial HTML.
- `llms.txt` provides a useful brand, product, FAQ, and page map.
- **Medium — stale price in `llms.txt`:** Mango butter is listed at €19.90, while the product page and Product Offer use €14.90. Correct it so AI systems do not repeat the wrong price.
- The rosemary guide has a concise “En bref” passage and a specific study citation, supporting passage-level citation.
- Named-author signals remain weak, and the site's external brand mentions/backlink profile were not measured. No conclusion about AI Overview, ChatGPT, Perplexity, or other platform visibility is claimed.

## Scope and limitations

- Live checks: homepage, `robots.txt`, `sitemap.xml`, redirect behavior, legal-notice paths, and sitemap URL status.
- Source checks: local HTML, JSON-LD, product data, image references, build and hosting configuration, and content samples.
- Not checked: GSC, GA4, CrUX, current SERPs, backlinks, paid DataForSEO/merchant data, or live AI-platform results.
- gstack `/browse` was not installed in this environment, and Playwright was unavailable. No screenshots or mobile viewport measurements were made.
- SEO skill PSI checker returned HTTP 429 / no valid field data. Performance scores above are source-based estimates only.

## Priority summary

1. Complete and publish the legal notice only after its placeholders are filled.
2. Fix stale Mango price in `llms.txt` and validate/remove fixed Elixir urgency claims.
3. Reconcile deployed security headers and the `/index.html` redirect with repository config.
4. Add a consistent, identifiable author profile and review unsupported benefit claims.
5. Improve collection schema asset alignment and category-page usefulness.
6. Measure CWV and mobile purchase experience when live browser/API tooling is available.
