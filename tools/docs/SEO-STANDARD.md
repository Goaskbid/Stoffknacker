# Stoffknacker SEO standard

Applies to every page and every release. Enforced by `tools/quality/gate.py` unless marked (manual).

## Indexable pages
- Stable URL with trailing slash, lowercase, readable German words. No parameters for content.
- Exactly one `<link rel="canonical">` pointing to the page's own absolute URL on https://stoffknacker.com.
- `<html lang="de-CH">` (or the page language on language pages), viewport meta.
- Unique `<title>` (max. 75 characters) and unique meta description that describe the page.
- Exactly one `<h1>`; primary content inside `<main>` and present in the HTML without JavaScript.
- Listed exactly once in the sitemap index (`sitemap.xml` → `sitemap-*.xml`), with an ISO lastmod.
- Linked from at least one other page (no orphans).

## Non-indexable pages
- Audit reports, the app shell, redirects and utility pages carry `noindex` and are never in the sitemap.
- Redirect pages (old URLs): `noindex,follow`, canonical to the target, `meta refresh` 0 and `location.replace`. GitHub Pages cannot send
  HTTP 301; this is the closest equivalent. Internal links always point to the target, never to a redirect page.

## Robots and sitemaps
- `robots.txt` allows all search engines, references `https://stoffknacker.com/sitemap.xml`, never blocks CSS, JavaScript or assets.
- Search and answer crawlers are allowed; model-training crawlers are disallowed (intentional, documented in robots.txt).

## Structured data
- Only types that describe visible content: Organization, WebSite and WebApplication on the home page; WebPage, BreadcrumbList,
  Course on qualification pages (no invented workload), Person on the about page.
- No Dataset, Product, Review or AggregateRating markup unless the page visibly offers exactly that.
- Breadcrumb items must point to existing pages. JSON-LD must parse.

## Content
- Every number shown to visitors comes from `assets/data/facts.json`.
- Teacher characters are labelled as drawn AI characters with AI voices.
- Comparison pages: three to five real alternatives, public sources with access date, "Nicht geprüft" where not verified,
  no claims of superiority or parity without evidence.
- Key facts and methodology: `/fakten/` (what, for whom, inventory, sources, methodology and version, last update, citation).

## Landing pages per search intent
- Learning chapters: `/lernen/` and subject hubs. Practice: `/uebungen/`. Exam preparation: `/pruefungsvorbereitung/`.
  Full exam under time pressure: `/pruefungssimulation/`. Language exams: `/sprachen/pruefungen/`.

## Performance (manual plus gate budget)
- HTML budget: home 420 KB, other pages 1.6 MB (gate). Lighthouse 90+ on representative pages (local browser gate).
