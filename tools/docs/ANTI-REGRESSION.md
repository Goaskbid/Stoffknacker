# Stoffknacker anti-regression suite

## How it runs
- CI: GitHub workflow "Pages veroeffentlichen" runs `tools/validate_sitemap.py`, which calls `tools/quality/gate.py`.
  Any failure stops publishing; the live site stays unchanged.
- Local before every release: `python3 tools/quality/gate.py <site>` and `python3 tools/quality/browser_gate.py <site>`.
- A failing check is never deleted or loosened to make a release pass.

## Static gate (`tools/quality/gate.py`, Python standard library only)
| # | Check | What fails |
|---|---|---|
| 01 | Build | build-info.json incomplete, sw.js version not matching the release, core files missing |
| 02 | URL patterns | uppercase or spaces in paths, a landing page missing |
| 03 | Status | a sitemap URL without a page (would be 404) |
| 04 | Internal links | broken link or missing anchor, orphan page |
| 05 | Canonical | missing, duplicate or foreign canonical on an indexable page |
| 06 | Robots and language | no `lang`, robots.txt without sitemap or blocking assets or Google |
| 07 | Sitemap | invalid XML, bad lastmod, noindex or redirect listed, indexable page missing, duplicates |
| 08 | Metadata | missing or duplicate title or description, title over 75 characters |
| 09 | H1 and main | not exactly one h1, no `<main>` |
| 10 | Server-rendered content | less than 400 characters of main content in the HTML |
| 11 | Structured data | invalid JSON-LD, breadcrumb to a missing page, unsupported types |
| 12 | Public counts | any public number differing from `assets/data/facts.json` |
| 13 | Template variables | `${…}`, `{{…}}`, undefined, NaN, `null`, empty value before a full stop («am .») |
| 14 | Placeholders | `href="#"`, `javascript:` links |
| 15 | Developer exposure | build labels, version strings, test or debug panels, TODO, internal ids, review-status notes |
| 16 | Duplicate URLs | identical main content, links to redirect pages, invalid redirect pages |
| 17 | Assets | missing images, scripts, styles, fonts; images without alt |
| 18 | Mobile | indexable page without viewport meta |
| 19 | App | app shell or content packs referenced but missing |
| 20 | Performance | HTML over budget |
| 21 | AI disclosure | teacher characters shown without the AI label, characters called teachers |
| 22 | Content validity | exercise, quiz or exam item without valid answer, explanation or question |

## Browser gate (`tools/quality/browser_gate.py`, Playwright)
- Every page at 390 px: no horizontal scroll, no JavaScript errors.
- Home first visit and returning visit: intro, teacher figures, navigation.
- App: chapter list, practice round answers a question, exam simulation starts with a running clock.
- Explainer film and mini-quiz on a chapter page work.

## Content audits (build pipeline)
- Section check (six rules per section), Nachhilfe check (chapters, Schule fürs Leben, languages),
  arithmetic and language audit, exercise audit, link check, per-page audit report.

## Rule for new defects
Every defect found by an audit, a user or an external tool gets a regression check here, in the same release as the fix.
- Answer keys: a true/false explanation may not start with a verdict that contradicts the key, and a choice explanation may not name a wrong option as «Richtig ist». Enforced by gate check 22.
- Films: the German device voice is the default narration and the recorded soundtrack the fallback. The browser gate fails if a film does not speak with a mocked German voice, downloads the recording when a German voice exists, or stays silent without one.
- Learner-facing text never shows internal review status, raw ids or English working notes, and never contains generated filler sentences; enforced by gate check 23 over packs, runtime, scripts and chapter pages.
