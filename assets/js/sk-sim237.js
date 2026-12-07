/*! © 2026 Stoffknacker. Echtzeit-Prüfungssimulation (r237). Eigene Aufgaben: alle Rechte vorbehalten. */
(function () {
  'use strict';
  var root = document.getElementById('sk-sim');
  if (!root) return;
  var BASE = root.getAttribute('data-base') || '../assets/js/sim237/';
  var KEY = 'stoffknacker-sim-v1', HIST = 'mnemika-exam-history-v1';
  var TEACH = { de: 'maya', en: 'maya', fr: 'maya', it: 'maya', math: 'lena', nw: 'sophie', gsw: 'dr-kofi' };
  var TNAME = { maya: 'Maya', lena: 'Lena', sophie: 'Sophie', 'dr-kofi': 'Dr. Kofi' };
  var ICON = { de: '📖', en: '🇬🇧', fr: '🇫🇷', it: '🇮🇹', math: '📐', nw: '🔬', gsw: '🌍' };
  var META = null, ST = null, BANK = {}, tick = null;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function J(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function P(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // Only simple inline formatting from our own content survives; everything else becomes text.
  var OK = { STRONG: 1, EM: 1, B: 1, I: 1, SUB: 1, SUP: 1, BR: 1, CODE: 1, KBD: 1, SPAN: 1 };
  function safe(html) {
    var t = document.createElement('template'); t.innerHTML = String(html == null ? '' : html);
    (function clean(n) {
      Array.prototype.slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 1) {
          if (!OK[c.tagName]) { c.replaceWith(document.createTextNode(c.textContent)); return; }
          var cls = c.getAttribute('class');
          Array.prototype.slice.call(c.attributes).forEach(function (a) { c.removeAttribute(a.name); });
          if (c.tagName === 'SPAN' && cls === 'kbd') c.setAttribute('class', 'kbd');
          clean(c);
        } else if (c.nodeType !== 3) c.remove();
      });
    })(t.content);
    var d = document.createElement('div'); d.appendChild(t.content); return d.innerHTML;
  }
  function fmt(sec) {
    sec = Math.max(0, Math.round(sec)); var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
    return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  function note(p) { var n = Math.round((5 * p + 1) * 4) / 4; return Math.max(1, Math.min(6, n)); }
  function noteTxt(n) { return n.toFixed(2).replace(/0$/, '').replace('.', ','); }
  function shuffle(a, seed) {
    var s = seed || 1; function r() { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a;
  }
  function teacherImg(k, pose, cls) {
    var t = TEACH[k]; if (!t) throw new Error('Kein Lehrer für Fach ' + k);
    return '<img class="' + (cls || 'sim-t') + '" src="../assets/film/lehrer/' + t + '/' + pose + '.webp" width="432" height="432" alt="' + TNAME[t] + '" loading="lazy" decoding="async">';
  }
  function load(url) { return fetch(url, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }

  // ---------- start screen ----------
  function start() {
    stop();
    var saved = J(KEY, null);
    var h = '<section class="sim-intro"><div class="sim-intro-t">' + teacherImg('math', 'einladung') +
      '<div><h2>Echtzeit-Prüfung wie an der Passerelle</h2><p>Du arbeitest unter echten Bedingungen: offizielle Prüfungsdauer, laufende Uhr, keine Hinweise und keine Rückmeldung bis zur Abgabe. Danach siehst du deine Übungsnote, jede Aufgabe mit Lösung und wo du Punkte verloren hast.</p>' +
      '<p class="sim-small">Die Dauer entspricht der schriftlichen Passerelle-Prüfung im jeweiligen Fach. Die Aufgaben sind Auswahl-, Richtig/Falsch- und Rechenaufgaben aus unserem Bestand; offene Aufsätze und mündliche Teile übst du in den Kapiteln. Die Übungsnote ist eine Orientierung, keine Prognose.</p></div></div>';
    if (saved && saved.v === 1 && !saved.done && saved.end > Date.now()) {
      h += '<div class="sim-resume"><strong>Du hast eine laufende Prüfung:</strong> ' + esc(META.subjects[saved.k].label) + ', noch ' + fmt((saved.end - Date.now()) / 1000) + '. <button type="button" class="sim-btn" data-act="resume">Weiterschreiben</button> <button type="button" class="sim-btn sim-ghost" data-act="discard">Verwerfen</button></div>';
    }
    h += '<div class="sim-grid">';
    Object.keys(META.subjects).forEach(function (k) {
      var s = META.subjects[k]; if (!s.count) return;
      var full = Math.min(s.count, Math.round(s.minutes / 4));
      h += '<article class="sim-card"><div class="sim-ic" aria-hidden="true">' + ICON[k] + '</div><h3>' + esc(s.label) + '</h3>' +
        '<p class="sim-meta">' + (s.minutes / 60) + ' Stunden · ' + full + ' Aufgaben · Bestand ' + s.count + '</p>' +
        '<div class="sim-actions"><button type="button" class="sim-btn" data-act="go" data-k="' + k + '" data-m="full">Volle Länge (' + s.minutes + ' Min.)</button>' +
        '<button type="button" class="sim-btn sim-ghost" data-act="go" data-k="' + k + '" data-m="short">Kompakt (45 Min.)</button></div></article>';
    });
    h += '</div>';
    var hist = (J(HIST, {}) || {}).attempts || [];
    var mine = hist.filter(function (a) { return a && a.sim237; }).slice(-6).reverse();
    if (mine.length) {
      h += '<h2 class="sim-h2">Deine letzten Echtzeit-Prüfungen</h2><div class="sim-tablewrap"><table class="sim-table"><thead><tr><th>Datum</th><th>Fach</th><th>Richtig</th><th>Übungsnote</th></tr></thead><tbody>';
      mine.forEach(function (a) {
        var d = new Date(a.submittedAt);
        h += '<tr><td>' + d.toLocaleDateString('de-CH') + '</td><td>' + esc(a.sim237.label) + '</td><td>' + a.correct + ' / ' + a.total + '</td><td>' + noteTxt(note(a.correct / a.total)) + '</td></tr>';
      });
      h += '</tbody></table></div><p class="sim-small">Alle Ergebnisse siehst du auch unter <a href="../statistik/">Mein Lernstand</a>.</p>';
    }
    h += '</section>';
    root.innerHTML = h;
  }

  function pick(items, n, seed) {
    var by = {}; items.forEach(function (q, i) { (by[q.c] = by[q.c] || []).push(i); });
    var ch = shuffle(Object.keys(by), seed); ch.forEach(function (c, j) { shuffle(by[c], seed + j + 1); });
    var out = [], round = 0;
    while (out.length < n) { var added = false; ch.forEach(function (c) { if (out.length < n && by[c][round] != null) { out.push(by[c][round]); added = true; } }); if (!added) break; round++; }
    return shuffle(out, seed + 7);
  }

  function begin(k, mode) {
    var s = META.subjects[k];
    get(k).then(function (items) {
      var mins = mode === 'full' ? s.minutes : 45;
      var n = Math.min(items.length, Math.max(8, Math.round(mins / 4)));
      var seed = (Date.now() % 2147483646) + 1;
      ST = { v: 1, k: k, mode: mode, mins: mins, start: Date.now(), end: Date.now() + mins * 60000, q: pick(items, n, seed), a: {}, f: {}, i: 0, done: false, seed: seed };
      P(KEY, ST); exam();
    }).catch(fail);
  }
  function get(k) {
    if (BANK[k]) return Promise.resolve(BANK[k]);
    return load(BASE + META.subjects[k].file).then(function (b) { BANK[k] = b; return b; });
  }

  // ---------- exam screen ----------
  function exam() {
    var s = META.subjects[ST.k];
    root.innerHTML = '<section class="sim-exam" aria-label="Prüfung läuft"><div class="sim-bar"><div class="sim-bar-l"><strong>' + esc(s.label) + '</strong><span class="sim-prog"></span></div>' +
      '<div class="sim-clock" role="timer" aria-live="off"></div><button type="button" class="sim-btn sim-submit" data-act="ask">Abgeben</button></div>' +
      '<div class="sim-warn" hidden></div><div class="sim-confirm" hidden></div><div class="sim-body"></div><nav class="sim-nav" aria-label="Aufgaben"></nav></section>';
    stop(); tick = setInterval(clock, 1000); clock(); show();
  }
  function clock() {
    if (!ST || ST.done) return stop();
    var left = (ST.end - Date.now()) / 1000, c = root.querySelector('.sim-clock'), w = root.querySelector('.sim-warn');
    if (left <= 0) { submit(true); return; }
    if (c) { c.textContent = fmt(left); c.classList.toggle('low', left < 600); }
    if (w) {
      var msg = left < 60 ? 'Noch weniger als eine Minute. Was jetzt markiert ist, wird gewertet.' : left < 600 ? 'Noch ' + Math.ceil(left / 60) + ' Minuten. Schliesse offene Aufgaben ab.' : '';
      w.hidden = !msg; w.textContent = msg;
    }
  }
  function stop() { if (tick) { clearInterval(tick); tick = null; } }
  function answered() { return Object.keys(ST.a).filter(function (k) { return ST.a[k] !== '' && ST.a[k] != null; }).length; }

  function show() {
    var items = BANK[ST.k], qi = ST.q[ST.i], q = items[qi], body = root.querySelector('.sim-body'), a = ST.a[ST.i];
    var h = '<div class="sim-q"><p class="sim-qno">Aufgabe ' + (ST.i + 1) + ' von ' + ST.q.length + ' <span class="sim-ch">· ' + esc(q.c) + '</span></p><div class="sim-prompt">' + safe(q.p) + '</div>';
    if (q.t === 'mc') {
      h += '<div class="sim-opts" role="radiogroup" aria-label="Antworten">';
      var order = shuffle(q.o.map(function (_, j) { return j; }), ST.seed + qi);
      order.forEach(function (j) {
        h += '<label class="sim-opt' + (a === j ? ' on' : '') + '"><input type="radio" name="sim-o" value="' + j + '"' + (a === j ? ' checked' : '') + '><span>' + safe(q.o[j]) + '</span></label>';
      });
      h += '</div>';
    } else if (q.t === 'tf') {
      h += '<div class="sim-opts sim-tf" role="radiogroup" aria-label="Richtig oder falsch">';
      [['true', 'Richtig'], ['false', 'Falsch']].forEach(function (o) {
        var on = a === o[0];
        h += '<label class="sim-opt' + (on ? ' on' : '') + '"><input type="radio" name="sim-o" value="' + o[0] + '"' + (on ? ' checked' : '') + '><span>' + o[1] + '</span></label>';
      });
      h += '</div>';
    } else {
      h += '<label class="sim-num">Deine Zahl' + (q.u ? ' (' + esc(q.u) + ')' : '') + ' <input type="text" inputmode="decimal" autocomplete="off" value="' + esc(a == null ? '' : a) + '"></label>';
    }
    h += '<div class="sim-qact"><button type="button" class="sim-btn sim-ghost" data-act="prev"' + (ST.i ? '' : ' disabled') + '>Zurück</button>' +
      '<button type="button" class="sim-btn sim-flag' + (ST.f[ST.i] ? ' on' : '') + '" data-act="flag" aria-pressed="' + (!!ST.f[ST.i]) + '">' + (ST.f[ST.i] ? 'Markiert' : 'Später nochmals ansehen') + '</button>' +
      '<button type="button" class="sim-btn" data-act="next">' + (ST.i < ST.q.length - 1 ? 'Weiter' : 'Zur Übersicht') + '</button></div></div>';
    body.innerHTML = h;
    var inp = body.querySelector('.sim-num input');
    if (inp) inp.addEventListener('input', function () { ST.a[ST.i] = inp.value.trim(); P(KEY, ST); navs(); });
    navs();
  }
  function top() { var q = root.querySelector('.sim-q'); if (q && q.getBoundingClientRect().top < 80) q.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' }); }
  function navs() {
    var nav = root.querySelector('.sim-nav'), h = '';
    ST.q.forEach(function (_, i) {
      var cls = (ST.a[i] !== undefined && ST.a[i] !== '' ? ' done' : '') + (ST.f[i] ? ' flag' : '') + (i === ST.i ? ' cur' : '');
      h += '<button type="button" class="sim-n' + cls + '" data-act="jump" data-i="' + i + '" aria-label="Aufgabe ' + (i + 1) + (ST.f[i] ? ', markiert' : '') + '">' + (i + 1) + '</button>';
    });
    nav.innerHTML = h;
    var p = root.querySelector('.sim-prog'); if (p) p.textContent = answered() + ' von ' + ST.q.length + ' beantwortet';
  }

  function ask() {
    var c = root.querySelector('.sim-confirm'), open = ST.q.length - answered(), fl = Object.keys(ST.f).filter(function (k) { return ST.f[k]; }).length;
    c.hidden = false;
    c.innerHTML = '<p><strong>Wirklich abgeben?</strong> ' + (open ? open + ' Aufgabe' + (open > 1 ? 'n sind' : ' ist') + ' noch offen. ' : 'Alle Aufgaben sind beantwortet. ') + (fl ? fl + ' markiert. ' : '') + 'Nach der Abgabe kannst du nichts mehr ändern.</p>' +
      '<button type="button" class="sim-btn" data-act="submit">Ja, abgeben</button> <button type="button" class="sim-btn sim-ghost" data-act="back">Weiterschreiben</button>';
    c.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
  }

  function correct(q, a) {
    if (a == null || a === '') return false;
    if (q.t === 'mc') return +a === q.a;
    if (q.t === 'tf') return String(q.a) === String(a);
    var x = parseFloat(String(a).replace(/[’' ]/g, '').replace(',', '.')); return !isNaN(x) && Math.abs(x - q.a) <= (q.tol || 0.005) + 1e-9;
  }
  function submit(auto) {
    stop(); if (!ST || ST.done) return;
    var items = BANK[ST.k], ok = 0, byc = {};
    ST.q.forEach(function (qi, i) { var q = items[qi], r = correct(q, ST.a[i]); if (r) ok++; var b = byc[q.c] = byc[q.c] || [0, 0]; b[1]++; if (r) b[0]++; });
    ST.done = true; ST.auto = !!auto; ST.used = Math.min(ST.mins * 60, Math.round((Date.now() - ST.start) / 1000)); ST.ok = ok;
    P(KEY, ST);
    var H = J(HIST, {}) || {}; H.attempts = Array.isArray(H.attempts) ? H.attempts : [];
    var s = META.subjects[ST.k];
    H.attempts.push({ submittedAt: new Date().toISOString(), correct: ok, total: ST.q.length, mode: 'Echtzeit-Prüfung ' + s.label.split(' (')[0], programmeId: 'passerelle', sim237: { k: ST.k, label: s.label.split(' (')[0], minutes: ST.mins, used: ST.used } });
    if (H.attempts.length > 400) H.attempts = H.attempts.slice(-400);
    P(HIST, H);
    result(byc);
  }

  // ---------- result screen ----------
  function result(byc) {
    var items = BANK[ST.k], s = META.subjects[ST.k], n = ST.q.length, p = ST.ok / n, nt = note(p);
    var pose = nt >= 5 ? 'jubelt' : nt >= 4 ? 'lobt' : 'denkt';
    var say = nt >= 5 ? 'Stark! So eine Leistung trägt dich auch an der echten Prüfung. Schau dir trotzdem die wenigen Fehler an.' :
      nt >= 4 ? 'Genügend, und zwar unter Zeitdruck. Jetzt holst du die Punkte bei den Kapiteln unten, wo die Balken am kürzesten sind.' :
        'Noch nicht genügend, aber jetzt weisst du genau, wo. Nimm dir die zwei schwächsten Kapitel unten vor und schreib in einer Woche die nächste Runde.';
    var h = '<section class="sim-res"><div class="sim-res-top">' + teacherImg(ST.k, pose, 'sim-t big') + '<div><p class="sim-kicker">' + esc(s.label) + (ST.auto ? ' · Zeit abgelaufen' : '') + '</p>' +
      '<div class="sim-score"><span class="sim-note">' + noteTxt(nt) + '</span><span class="sim-note-l">Übungsnote</span></div>' +
      '<p class="sim-sum">' + ST.ok + ' von ' + n + ' richtig (' + Math.round(p * 100) + ' %) · Zeit ' + fmt(ST.used) + ' von ' + fmt(ST.mins * 60) + '</p>' +
      '<p class="sim-say"><strong>' + TNAME[TEACH[ST.k]] + ':</strong> ' + say + '</p></div></div>' +
      '<p class="sim-small">Übungsnote nach der linearen Skala Note = 5 × Anteil richtig + 1, auf Viertel gerundet. Die offizielle Bewertung der Passerelle legt die Prüfungskommission fest.</p>';
    h += '<h2 class="sim-h2">Nach Kapitel</h2><div class="sim-bars">';
    Object.keys(byc).sort(function (a, b) { return byc[a][0] / byc[a][1] - byc[b][0] / byc[b][1]; }).forEach(function (c) {
      var b = byc[c], r = b[0] / b[1];
      h += '<div class="sim-brow"><span class="sim-bl">' + esc(c) + '</span><span class="sim-bt" aria-hidden="true"><i style="width:' + Math.round(r * 100) + '%" class="' + (r >= .67 ? 'g' : r >= .5 ? 'y' : 'r') + '"></i></span><span class="sim-bv">' + b[0] + '/' + b[1] + '</span></div>';
    });
    h += '</div><h2 class="sim-h2">Alle Aufgaben mit Lösung</h2><label class="sim-filter"><input type="checkbox" data-act="onlywrong"> Nur Fehler zeigen</label><ol class="sim-review">';
    ST.q.forEach(function (qi, i) {
      var q = items[qi], a = ST.a[i], r = correct(q, a), yours, right;
      if (q.t === 'mc') { yours = a == null ? '—' : safe(q.o[+a]); right = safe(q.o[q.a]); }
      else if (q.t === 'tf') { yours = a == null ? '—' : (a === 'true' ? 'Richtig' : 'Falsch'); right = q.a ? 'Richtig' : 'Falsch'; }
      else { yours = a ? esc(a) : '—'; right = esc(String(q.a).replace('.', ',')) + (q.u ? ' ' + esc(q.u) : ''); }
      h += '<li class="sim-rv ' + (r ? 'ok' : 'no') + '"><p class="sim-rv-h"><span class="sim-badge">' + (r ? '✓ richtig' : '✗ falsch') + '</span> ' + esc(q.c) + '</p><div class="sim-prompt">' + safe(q.p) + '</div>' +
        '<p><span class="sim-k">Deine Antwort:</span> ' + yours + '</p>' + (r ? '' : '<p><span class="sim-k">Richtig:</span> ' + right + '</p>') +
        (q.e ? '<p class="sim-exp">' + safe(q.e) + '</p>' : '') + '</li>';
    });
    h += '</ol><div class="sim-again"><button type="button" class="sim-btn" data-act="home">Neue Prüfung wählen</button> <a class="sim-btn sim-ghost" href="../statistik/">Mein Lernstand</a></div></section>';
    root.innerHTML = h;
    window.scrollTo({ top: root.getBoundingClientRect().top + scrollY - 70, behavior: 'auto' });
    if (nt >= 5 && !reduce) confetti();
  }
  function confetti() {
    var box = document.createElement('div'); box.className = 'sim-conf'; box.setAttribute('aria-hidden', 'true');
    var cols = ['#f6c445', '#3b82f6', '#22c55e', '#ef4444', '#a855f7'];
    for (var i = 0; i < 40; i++) { var e = document.createElement('i'); e.style.left = (Math.random() * 100) + '%'; e.style.background = cols[i % 5]; e.style.animationDelay = (Math.random() * .6) + 's'; box.appendChild(e); }
    document.body.appendChild(box); setTimeout(function () { box.remove(); }, 2600);
  }
  function fail(e) { root.innerHTML = '<p class="sim-warn">Die Aufgaben konnten nicht geladen werden. Prüfe die Verbindung und lade die Seite neu.</p>'; if (window.console) console.warn('sim237', e); }

  root.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-act]'); if (!b || !root.contains(b)) return;
    var act = b.getAttribute('data-act');
    if (act === 'go') begin(b.getAttribute('data-k'), b.getAttribute('data-m'));
    else if (act === 'resume') { ST = J(KEY, null); get(ST.k).then(exam).catch(fail); }
    else if (act === 'discard') { localStorage.removeItem(KEY); start(); }
    else if (act === 'prev') { if (ST.i > 0) { ST.i--; P(KEY, ST); show(); top(); } }
    else if (act === 'next') { if (ST.i < ST.q.length - 1) { ST.i++; P(KEY, ST); show(); top(); } else ask(); }
    else if (act === 'jump') { ST.i = +b.getAttribute('data-i'); P(KEY, ST); show(); top(); }
    else if (act === 'flag') { ST.f[ST.i] = !ST.f[ST.i]; P(KEY, ST); show(); }
    else if (act === 'ask') ask();
    else if (act === 'back') root.querySelector('.sim-confirm').hidden = true;
    else if (act === 'submit') submit(false);
    else if (act === 'home') { localStorage.removeItem(KEY); ST = null; start(); window.scrollTo(0, 0); }
  });
  root.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t.name === 'sim-o' && ST && !ST.done) {
      var q = BANK[ST.k][ST.q[ST.i]]; ST.a[ST.i] = q.t === 'mc' ? +t.value : t.value; P(KEY, ST);
      Array.prototype.forEach.call(root.querySelectorAll('.sim-opt'), function (l) { l.classList.toggle('on', l.contains(t)); });
      navs();
    } else if (t.getAttribute('data-act') === 'onlywrong') root.querySelector('.sim-review').classList.toggle('only-no', t.checked);
  });

  load(BASE + 'index.json').then(function (m) {
    META = m;
    var saved = J(KEY, null);
    if (saved && saved.v === 1 && !saved.done && saved.end <= Date.now()) { ST = saved; get(ST.k).then(function () { submit(true); }).catch(fail); return; }
    start();
  }).catch(fail);
})();
