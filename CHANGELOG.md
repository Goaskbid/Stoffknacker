# Changelog

## r246 – 2026-12-07
- Explainer films speak with the German voice built into the visitor's device (Siri voices on Apple, Microsoft voices on Windows, Google voices on Android and Chrome): native German, no English accent. Swiss German voices are preferred, then German; low-quality novelty voices are skipped. Each character pair gets a female and a male voice where the device has both.
- Foreign phrases in language films are spoken by a voice of that language.
- The recorded soundtrack stays as fallback for devices without a German voice; it is no longer downloaded when a device voice is used.
- Browser gate checks both paths on every release.

## r245 – 2026-12-07
- Deep answer-key audit of 35 886 exercises, quiz, film and exam items: explanations checked against keys, 27 core facts (Swiss politics, law, physics, history) cross-checked across all pages and data, a stratified sample re-solved by hand.
- 77 one-word or vague explanations rewritten into full explanations; one garbled sentence repaired.
- Release gate check 22 now also blocks explanations that contradict the answer key.

## r244 – 2026-12-07
- One source of truth for every public count (`assets/data/facts.json`), measured from the data at build time; stale feature counts corrected.
- Teacher characters labelled as drawn AI characters with AI voices on the home page, film captions, film overview, app profiles and press texts.
- Stale build label removed from the home page; the footer shows the real release date.
- Readable German chapter URLs for 365 chapters; the old addresses redirect permanently (redirect page with canonical and noindex).
- New landing pages: /uebungen/, /pruefungsvorbereitung/, /fakten/ (key facts and methodology), /vergleich/ (four alternatives with sources).
- /pruefungssimulation/ now explains subjects, durations and question pools in the HTML.
- /sprachen/ has its own canonical and is in the sitemap; placeholder links replaced by buttons; misleading course workload removed.
- 22-point release gate (`tools/quality/gate.py`) runs before every Pages publish; browser gate for local releases.
- Permanent rules: AGENTS.md, tools/docs/SEO-STANDARD.md, tools/docs/ANTI-REGRESSION.md.

## r243 – 2026-12-07
- Content audit of every learning page with an audit stamp (date and sources) and a report per page.
- 72 numeric explanations completed, broken lists and cut-off answers repaired, Swiss 2026 figures re-checked.

## r242 – 2026-12-07
- Full press kit on /presse/.
