# Changelog

## r266 (121.94-r266) - 19.12.2026
- Deploy safety: the release workflow redeployed an old leftover release (r257) when a workflow file was committed on 15.12. New workflow runs only for published deploy releases, refuses anything not newer than the live release and checks that the zip matches the tag.
- Commercial IP clean-up: one English certificate and its provider removed everywhere (pages, data, sitemaps, search, structured data, internal data); the address answers 410 on Cloudflare.
- Practice sets separated from certificate information: nine independent Stoffknacker sets under /sprachen/<sprache>/sprachstand-.../ with neutral names, own section labels and instructions, no score conversion into official scales, no claim of real exam conditions; old addresses redirect (301 on Cloudflare, noindex stub on GitHub).
- Certificate pages: factual titles, short independence notice, readiness check now a CEFR level check without exam prediction. Terms: independence, marks, type of exercises, own and third-party content, links, notice and takedown, liability. Imprint: long independence notice.
- One recorded teacher voice everywhere: 16,800 recordings (vocabulary words, example sentences, practice listening texts, speaking prompts) as sprites; slow replay with preserved pitch; quiet lead-in so the first syllable is never cut; tap-to-play when autoplay is blocked; device voice only where no recording exists, and then the page says so. Film player: plays on iPhone silent mode, earlier start, visible note on fallback.
- Calm start: intro ends with a soft fade instead of a hard cut; no empty band under the app card; teacher cards moved out of the footer on 54 pages.
- Schule fürs Leben: new topic «KI klug nutzen: fragen, prüfen, verantworten» with six lessons (what language models can and cannot do, good prompts, iterating, auditing answers, data/rights/rules, learning with AI), 24 tasks, glossary, FAQ, lesson plan, case boards and mini-quizzes.
- Cloudflare: the deploy attaches stoffknacker.com through a Worker route; no dashboard step.

## r265 (2026-12-14)
- Credibility: the AI labels are gone from the pages. Removed: the footer line about drawn AI characters with computer voices (2,046 pages), the «mit Unterstützung von KI-Werkzeugen» sentences (press, facts, imprint), «Claude, ein KI-Modell» and «Eine Lehrperson hat diese Seite nicht freigegeben» on 961 review pages, the «KI-Prüfung» badge and the «Keine Unterschrift einer Fachlehrperson» notes in the app, and «Deine KI-Lehrfigur» in the app. The review pages now say what was checked.
- One neutral sentence stays in the imprint: the figures in the films are drawn and their voices are synthetic.
- The optional study helper in the app keeps its name: it really is an AI chat, and people using a chat must know that.

## r264 (2026-12-14)
- App view, chapter tests and exams: questions whose right option was clearly the longest are asked as «Stimmt das?» with one option shown, in all copies of the question (content packs, chapter index, learning kit). The trainer, films and mini-quizzes already did this.
- The same hand-drawn icons now also mark the header links on every page (Fächer, Abschlüsse, Sprachzertifikate, Erklärfilme, Schule fürs Leben, search).
- Trainer: the page starts with the choice of subject or language; settings and explanations come after it. Shorter intro.

## r263 (2026-12-14)
- Calm start: returning learners are no longer switched to the app view while the page loads (that showed a second start screen over the first and then a jump). The start page stays, with its intro; the app takes over on the first tap, as for everyone.
- A new version no longer reloads an open page: pages always come fresh from the server, so the reload only caused a visible jump.
- Team picture: the name labels and the clickable teacher cards work again on every page (their styles were only loaded after a card had been opened, which left a large gap and plain labels).
- Main navigation: one set of hand-drawn two-colour icons for Lernen, Üben, Suchen, Filme, Prüfungen and Mehr, on the start page and in the app view, top bar and bottom bar.

## r262 (2026-12-14)
- Quiz and practice films: natural recorded voices for all 1,272 films, including the answer options (read aloud as before). The recordings are delivered with the Cloudflare deploy; on GitHub Pages the films keep the device voice.
- Films and lesson-page mini-quizzes: where the right option was clearly the longest, the question is asked as «Stimmt das?» with one option shown (706 film questions, 646 mini-quiz questions on pages, 2,502 in the quiz data).
- Prepared Cloudflare deploy workflow (tools/cloudflare/sk-cloudflare.yml) that adds the voice pack from the GitHub Release «stimme-v1».

## r261 (2026-12-14)
- Mein Stand: new section «Lehrplan: so weit bist du». The 1,111 official curriculum goals (Passerelle, Berufsmaturität, FMS, SMP, Gymnasium) are linked to the trainer chapters and show which goals are sure, started or still open, per subject, with the next goals to practise.
- Trainer: questions that appeared twice with the same wording are asked only once.
- Trainer: where the right option is clearly the longest, the question is asked as «Stimmt diese Antwort?» with one option, so the length of an answer gives nothing away.
- Quiz and practice films: the player can now play recorded voices (natural voices, exact timing, falls back to the previous behaviour when no recording is available).

## r260 (2026-12-14)
- Cloudflare preparation: the security headers now allow the microphone for stoffknacker.com itself, so the opt-in speaking exercises keep working once Cloudflare applies the headers. Camera, location, payment and USB stay blocked.
- Developer notes (AGENTS.md, README.md, CHANGELOG.md) are no longer published on the website; they sit in the unpublished tools folder.
- Cloudflare Worker settings prepared to switch off the second workers.dev address once stoffknacker.com is attached.
- All 5,651 distinct sentences and dialogue turns in English, French, Italian and Spanish now have recorded natural voices, so every listening exercise is available.

## r259 (2026-12-13)
- Trainieren (/trainieren/): practice in many question forms for every subject (choice, true/false, typing, calculating, ordering, matching, multiple choice, find the mistake) and, for English, French, Italian and Spanish, vocabulary, sentence tiles, gaps, replies, listening and speaking. 22,605 questions in the trainer.
- Listening uses recorded natural voices (no device voice for foreign languages). Speaking uses the browser's speech recognition, only after the learner switches it on.
- Adaptive next question: the trainer tracks strengths and weaknesses per subject, chapter, skill and question form and picks the next question at the right difficulty, repeats mistakes and spaces reviews.
- Mein Stand (/mein-stand/): strengths, weaknesses, missing topics, language skill radar, accuracy by question form and a 12-week activity chart.
- Learning progress is kept as long as the browser allows: local storage, IndexedDB and a small 3-year cookie, persistent storage requested, export and import as a file.
- Teachers: AI wording removed from every page; one plain footer line states that the team consists of drawn AI characters with computer voices.
- Films: recorded voices are back as the main soundtrack; no italics anywhere; film boards use the site fonts.
- Home: no more blink for returning visitors (the page no longer reloads into the app on the second visit; the simple home is decided before the first paint). Intro closes with a smooth wipe instead of a hard cut.
- Question audit, round 2: notation fixed in 306 questions, 694 too-short explanations replaced by step-by-step solutions, typos fixed, 30 broken ordering items excluded.

## r258 (2026-12-13)
- Intro rebuilt: no more blink. It is solid from the first frame (the old fade-in let the home page shine through on slower phones) and it no longer replays after a reload or after the first tap on the home page. Real animation: the book logo opens, the wordmark drops in letter by letter, all seven teachers pop up one by one, switch to a greeting gesture and blink, a squiggle draws itself under the claim. Text cut to wordmark, claim and «Film. Üben. Kurztest. Gratis.». The animation waits until the drawings are loaded. Phones: the team in two big rows.
- Teachers are clickable everywhere: the team picture on the home page and in «Dein Lernteam», the teacher cards on content pages, the tips, and the teachers in the intro. A tap opens the teacher's card: the teacher talks (mouth moves, blinks), subjects, «Test bald? Mit … vorbereiten», film link.
- Test bald? Schnell vorbereiten (/test-vorbereiten/): pick the subject, up to four topics (search, filter by exam), and when the test is (tomorrow, 2–3 days, a week, later). You get a day-by-day plan; every step opens the chapter at the right place (film, core, examples, 5 exercises, typical mistakes, mini quiz, chapter test, cheat sheet), you tick it off, progress is kept on the device. It is now the first thing on the home page (big lime card above the search and first goal tile) and in the Erste-Schritte guide.
- Diagrams readable: step-by-step flows are stacked vertically unless the card is wide enough for columns of about 200 px, so words are no longer broken into syllables; no hyphenation inside diagrams; numbers like 24 000 and «= − 20 000» never break across lines; bar values get thousands spaces; trees, matrices and cycles adapt to the card width.
- Home: taps on teacher hotspots, the guide and the goal tiles work instantly instead of loading the app shell first.
- Text audit of all 2,775 pages: chapter pages no longer repeat themselves (summary that repeated the intro word for word removed on 14 chapters, intros cut where the same text follows, «Das Wichtigste» merged into the learning poster on 245 chapters, 517 repeated paragraphs removed); 31 poster sentences that were cut off after a number or abbreviation («an die 2.») completed; release codes (r243, r234, r258) removed from the quality pages and the facts page; teacher card removed from the 961 audit reports; technical and filler sentences removed («Stimme und Musik entstehen direkt in deinem Browser» on 886 pages, «Im Erklärfilm siehst du das Wichtigste zuerst ganz einfach» on 105 pages, «auch ohne JavaScript lesbar», stale «Neu:» labels); wrong «nicht nicht» in two French explanations fixed.
- Home: visible note «gezeichnete KI-Lehrfiguren» above the team picture (moved to the footer in r259).

## r257 (2026-12-13)
- Simple first, depth on demand: the home page shows the headline, one search box, the team and six big goals («Was hast du vor?»); everything else sits behind «Alles auf Stoffknacker entdecken». Home went from about 12,700 to about 4,400 pixels on a phone.
- Content pages: one clear next step (teacher card with film and practice), long intros fold after three lines, the progress cockpit is one line, explanation cards beyond the first two open on tap, chapter lists show the start of each group, the language strip shows four languages first.
- Users who unfold details four times, or visit on six different days, get everything open automatically; «Alle Details immer anzeigen» at the bottom of every page does it at once.
- Erste Schritte: a three-step guide for first visits, inline (never covers anything), with «Überspringen» in its corner, steps that tick off as you choose, closes for good on the first search or when skipped, never comes back once closed; on content pages it is a small «Neu hier?» button. Footer link «Erste Schritte» opens it on purpose. Replaces the old three-slide tour.
- Intro: wordmark, claim, the two lines why we are the best and the team; the four fact tiles and the exam list are gone; 2.8 seconds.
- Career check: for first-timers one start button; the nine stages appear on «Alle 9 Etappen ansehen».

## r256 (2026-12-13)
- Films: praise, surprise, greeting, stop and farewell now also use the waist-up drawings (and the start screen the breathing loop), so the teachers keep the same framing through the whole film; no portrait close-ups any more.
- Einstufungstest (/sprachen/einstufungstest/): Englisch, Französisch, Italienisch, Spanisch, levels A2 to C1, 92 written tasks in seven formats (gap, vocabulary, word order, find the mistake, reading, style, meaning), solution after each answer, level and matching certificates at the end.
- Language strip with flags: «Unterrichtssprache Deutsch» plus the eight languages taught, on the home page, the languages hub, the certificate hub and the placement test.
- Berufs- und Studienwahl-Check: foreign-language stage now in four languages, 16 more German tasks incl. «find the mistake», two more reading texts, more English and French tasks.
- Schule fürs Leben: four more guides (first weeks in the apprenticeship, Berufsmaturität, learning at vocational school, pay, budget and insurance), 16 guides in total.
- Maya is shown as the teacher for all foreign languages.

## r255 (2026-12-13)
- New intro: the team rises in, wordmark and claim, four facts (640 chapters with film, 23'000 exercises, 18 language certificates, free without account); 3.4 s, tap skips.
- Home: dark hero with lime headline, team group picture, daily teacher greeting, card for the career check.
- Berufs- und Studienwahl-Check (/berufswahl/): nine stages (interests, work style, logic, numbers, German, English or French, spatial, technical, memory and concentration), generated ability tasks, profile chart, ability bars, matches from 114 Swiss occupations and study fields.
- Schule fürs Leben: new section «Berufswahl und Studium» with 12 guides and checklists.
- Own design language: notebook dots, ink outlines with offset shadows, sticker labels, marker squiggle, torn-paper footer, sticker header states.
- Flags on all language-certificate cards and pages.
- Fix: app shell cache keys are stamped from file contents (29 were stale), so returning app users always load the newest scripts.
- Films: new waist-up gesture drawings for all seven teachers (neutral, explaining, asking, pointing left, pointing right, tablet), each with five mouth shapes and blinking; the listening teacher stands in the neutral pose and thinking uses the asking pose, so both teachers keep the same framing. 294 files, checked against the package checksums.
- Reactions (praise, surprise, greeting, stop, oops, farewell) keep the portrait close-up until their drawings are delivered.

## r254 (2026-12-12)
- Teachers everywhere: a teacher card under the intro of 2,009 pages (the subject's teacher with portrait, a short tip and buttons to the film and to practice), a teacher tip before the mini quiz or chapter list on 935 pages, «Dein Lernteam» with all seven faces above the footer of every content page, and a daily teacher greeting on the home page.
- Ask a question: the search understands questions («Was ist Osmose?», «Wie rechnet man Zinseszins?»), ignores question words, also searches chapter headings and key terms, and the matching teacher points to the chapter that explains it.
- Livelier look: soft colour background, bigger headings, colourful chapter cards, wider subject pages with the film next to the intro on wide screens, a more compact film player, roomier chapter boxes.
- Teacher faces: Alex's 16 talking and expression files replaced by a repaired set that changes only the mouth; blink frames of Lena, Marco and Dr. Kofi rebuilt (lenses were a flat brown patch); left-over dots next to Lena's and Maya's mouth removed in 18 files; new cache key so every visitor loads the repaired pictures.
- Intro: the stick figures are replaced by the seven new teacher portraits side by side (no overlap, they shrink on narrow phones), a large white wordmark, a lime tagline and progress bar; header logo in the same bold font.
- Swiss certificate data: costs, test centres, dates and acceptance on all 18 certificate pages; university rules (ETH, UZH, EPFL, UNIGE, UNIL) and a cost column on the hub.
- Legal: trademark and independence notes, section «Marken und Prüfungen anderer Anbieter» in the terms of use.
- Usability: duplicate old footers removed on 606 chapter pages, readable legal links, the second chapter button is now secondary, example searches on /suche/.
- Source register tools/freshness (not published): 697 sources, 36 of them facts; daily rotation (about 25 per day, facts every 30 days, the rest every 28 days) and a yearly full check every 1 December.

## r253 (2026-12-12)
- New design language «Knack» (ink, indigo, lime, coral) on all content pages.
- One header with five main areas, search, «App öffnen» and a full menu; one grouped footer on every page (606 chapter pages had no legal links in the footer before).
- Home: «Was ist dein Ziel?» chooser after the hero; partner promo moved further down.
- Sprachzertifikate: new hub with finder (language, level, goal), comparison of 18 certificates, journey steps, FAQ and sources; nine new certificate pages (C1 Advanced, C2 Proficiency, IELTS Academic, PTE Academic, Duolingo English Test, Linguaskill, DALF C1, DELE C1, PLIDA), all facts with source, checked 12 Dec 2026. Every certificate page also shows costs in Switzerland, test centres, dates and which Swiss universities accept it (ETH Zürich, Universität Zürich, EPFL, Universität Genf, Universität Lausanne), each with its source, plus an independence and correction note.
- Teacher figures: 35 redrawn portraits (same names) and 140 native-portrait files (mouth shapes, blink, greeting, thinking, praise, surprise, laugh, loops) per the supplied pack; the film player maps its existing pose and mouth requests onto them, so speech cues, voices and timing stay as they were. The recovered full-body poses are not deployed (still need visual review).
- Widgets: colour band, gradient header and buttons, hover lift, answer pop and confetti on correct answers; no tracking, nothing stored.
- Legal: trademark and independence note on the certificate hub, all 18 certificate pages and all 10 mock exams; new section «Marken und Prüfungen anderer Anbieter» in the terms of use. Chapter pages: duplicate old footer removed, footer links readable, second chapter button now secondary.
- Ontology: tools/ontology/build_ontology.py writes the object model (qualifications, subjects, chapters, exercises, official outcomes, films, certificates) and checks links on every build.

## r252 (2026-12-12)
- Partner pages and widget builder: each widget shown live on a sample partner website (school, tutoring, language school, apprenticeship portal), with "Code kopieren" and "Als Datei herunterladen".
- Jahres-Sicherung: the learning status is also kept for 12 months as first-party HttpOnly cookies set by a small Cloudflare Worker (/sk-sicherung/), which Safari does not clear after 7 days. Nothing is stored on the server. Inactive on GitHub Pages (404), switches on with the Cloudflare server. Status and off switch on «Mein Lernstand», privacy policy updated.

## r251 – 2026-12-12
- Six embeddable widgets under /embed/ (Aufgabe des Tages, Fachkarte, Prüfungsweg, Wort des Tages, Probeprüfung, Lernsammlung) with preselected content, light and dark themes, accent colour, three sizes, optional automatic height; no cookies, attribution link to the relevant page.
- Widget builder on /einbinden/ with live preview and one-click copy; partner area /partner/ with pages for schools, tutoring, language schools and vocational training; collection widget on /lehrpersonen/.
- Learning status backed up in the browser database (IndexedDB) and restored if local storage is cleared; persistent storage requested where the browser allows; storage panel on /statistik/; privacy notice updated.
- The private e-mail address is removed everywhere; info@stoffknacker.com is the only public contact (footer, imprint, privacy notice, error reports, comparison page). Gate check 24 prevents regressions; gate check 25 validates the widgets.
- Comparison page: bestanden.ch and Academic Gateway added with dated sources.

## r250 – 2026-12-08
- Mock exams redesigned as a guided journey: start screen with exam stats, exam or practice mode, section cards with status and the recommended next part; page-by-page work with sticky bar (section, page, timer with pause, progress), page dots, side-by-side text and questions on wide screens, compact gap items, listening player with play counter, writing editor with word meter and criteria self-check, speaking prompts with countdown rings and optional local recording.
- Results per part with score ring, coloured part bars, the part with most points to gain, full review with explanations, next steps; overall evaluation; progress saved on the device.
- Exam pages get a mock exam card with direct links to each part; the exam overview gets a card grid of all ten mock exams.

## r249 – 2026-12-07
- Complete mock exams for the remaining six language diplomas on the site: Cambridge B1 Preliminary (Reading 32, Listening 25, Writing, Speaking), DELF B1, DELE B1 (Lectura 30, Auditiva 30), DELE B2 (Lectura 36, Auditiva 30), CILS UNO-B1 and CILS DUE-B2 (all five parts). All ten language diplomas now have a full mock exam.
- New page /einbinden/: ready-to-copy text link, search box and lists of subjects, qualifications, language exams and features for schools, authorities, careers advice, firms, media and agencies. Plain HTML links, no scripts, no cookies. Linked from the footer, the press, teacher and features pages.

## r248 – 2026-12-07
- Complete mock exams in the official format: Cambridge B2 First (Reading and Use of English 52 items, Writing, Listening 30 items, Speaking), [entferntes Zertifikat] 2026 (all new task types), IELTS Academic (Listening 40, Reading 40, Writing Task 1 and 2, Speaking) and DELF B2 (current multiple-choice format, Production écrite, Production orale).
- Timer per section, instant scoring with a rough band, listening read aloud by a device voice in the exam language (transcript as fallback), word counter for writing, timed speaking prompts, assessment criteria and model answers.
- Every answer key verified automatically in a browser (100 % with the keyed answers) and checked by gate check 22.

## r247 – 2026-12-07
- Internal review notes removed from the learner interface (no «Fachabnahme offen», no pilot labels, no raw identifiers); the source panel shows the official sources and page references in German.
- 93 curriculum requirement labels translated from English to German; English page notes in source references translated.
- Generated filler removed from the app lessons: 614 template flashcards, 708 generic lesson blocks, 74 examples with tasks from other subjects, about 24 000 filler sentences in hints, explanations and lesson text.
- 1 416 template exercises without subject content switched off; every chapter keeps at least 4 real exercises.
- 30 section titles that were cut at «und» restored («Brutto- und Nettolohn», «Kartesische und Polarform»).
- Release gate check 23 blocks internal notes, English labels and generated filler from coming back.

## r246 – 2026-12-07
- Explainer films speak with the German voice built into the visitor's device (Siri voices on Apple, Microsoft voices on Windows, Google voices on Android and Chrome): native German, no English accent. Voices set to Swiss Standard German (de-CH) are preferred, then German (de-DE); low-quality novelty voices are skipped. Each character pair gets a female and a male voice where the device has both.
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
