# Instructions for every coding agent and every session working on Stoffknacker

Read this file, `tools/docs/SEO-STANDARD.md` and `tools/docs/ANTI-REGRESSION.md` before changing anything.
These rules are permanent. They may only be weakened with explicit approval from the owner.

## Release gate (mandatory)
- `python3 tools/quality/gate.py .` must pass before any release. It runs automatically before GitHub Pages publishes
  (called from `tools/validate_sitemap.py` in the workflow "Pages veroeffentlichen"). If it fails, nothing is published.
- Locally, also run `python3 tools/quality/browser_gate.py .` (needs Playwright/Chromium): layout, JavaScript errors and app functions.
- Never skip, weaken or delete a check to make a release pass. Fix the cause at its source (generator, template, data, configuration).
- Every newly found defect gets a regression check in `tools/quality/` wherever technically possible.

## Cleanliness rules
Never publish: development or test panels, internal settings, debug output, placeholder links (`href="#"`), unresolved template
variables, internal ids (for example `v76-…` chapter ids or question ids) in visible text, stale build labels, contradictory counts,
broken images, misleading claims, empty or meaningless generated pages, internal review-status notes.

## One source of truth
All public counts come from `assets/data/facts.json`, measured at build time from the data. Never type a count into a template.
The gate compares every public claim with the registry.

## Content honesty
- The teacher characters (Lena, Sophie, Alex, Marco, Maya, Dr. Kofi, Frau Keller) are drawn AI characters with AI or computer voices.
  Always say so where they appear. Never call them real teachers.
- Never label content as reviewed by teachers. Audit pages say what was checked, when, against which sources, and by whom (programs and an AI model).
- No invented quotes, staff, credentials, figures or competitor weaknesses. Unverified comparison cells say "Nicht geprüft".

## URLs
- Chapter URLs are readable German slugs. Old URLs (`/lernen/<fach>/v76-…/`) are permanent redirect pages listed in `assets/data/url-map.json`.
  Never delete them. Never link to a redirect page; link to the target.
- Every indexable page: one canonical (its own URL), unique title and description, one h1, server-rendered main content, in the sitemap.

## Deployment
- Deploy only through a GitHub Release `deploy-rNNN` with the release zip parts. Never push directly. No Codespaces.
- After publishing, verify the live site (changed URLs, canonicals, sitemap, robots, counts) before reporting success.
- Record every release in `CHANGELOG.md`.
