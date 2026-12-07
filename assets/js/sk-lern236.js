/* r236 Lernen: the chapter page as a guided lesson. Cockpit (time, steps done, goals, quick-check score), the four
   start texts as cards, the core sentence as a highlighted rule, learning goals you can tick, a quick check built from
   the chapter's own terms, a 'got it?' check after every theory section, myth-vs-fact styling, sources folded away.
   Everything stays on the device (localStorage 'stoffknacker-lernen-v1') and feeds the 'Mein Lernstand' page.
   Progressive: without JS the page is unchanged. */
(function () {
  'use strict';
  var art = document.querySelector('article.skc2');
  if (!art || art.dataset.l236) return; art.dataset.l236 = '1';
  var KEY = 'stoffknacker-lernen-v1', RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  function day() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  var parts = location.pathname.replace(/index\.html$/, '').split('/').filter(Boolean);
  var id = parts[parts.length - 1] || 'kapitel', subj = parts[parts.length - 2] || '';
  var h1 = art.querySelector('h1'), title = h1 ? h1.textContent.trim() : document.title;
  var subjName = (document.querySelector('nav.bc a:last-of-type') || {}).textContent || subj;
  var D = load(); D.ch = D.ch || {}; D.days = D.days || {};
  var C = D.ch[id] = D.ch[id] || { first: Date.now(), sec: 0, tabs: [], qc: [], goals: [], ok: {} };
  C.s = subj; C.sn = subjName; C.t = title; C.last = Date.now(); C.visits = (C.visits || 0) + 1; save(D);
  function sec(name) {
    var r = null;
    [].forEach.call(document.querySelectorAll('article.skc2 section, main.skc > section'), function (s) {
      var h = s.querySelector(':scope>h2'); if (!r && h && h.textContent.replace(/^[^A-Za-zÄÖÜäöü]+/, '').trim().indexOf(name) === 0) r = s;
    });
    return r;
  }
  /* time on page: only while visible and the reader was active in the last 60 s */
  var lastAct = Date.now(), acc = 0;
  ['scroll', 'click', 'keydown', 'touchstart', 'pointermove'].forEach(function (ev) { addEventListener(ev, function () { lastAct = Date.now(); }, { passive: true }); });
  setInterval(function () {
    if (document.hidden || Date.now() - lastAct > 60000) return;
    acc += 5; if (acc % 15) return;
    var d = load(); d.ch = d.ch || {}; d.days = d.days || {}; var c = d.ch[id] || C;
    c.sec = (c.sec || 0) + 15; d.ch[id] = c; d.days[day()] = (d.days[day()] || 0) + 15; save(d); C = c; paint();
  }, 5000);

  /* 1 start texts as cards, core sentence as rule */
  var CARDS = [['Worum es geht', '🎯'], ['Wozu du das brauchst', '💡'], ['Was du schon können solltest', '🧰'], ['Der Kern', '⭐']];
  var found = CARDS.map(function (c) { return [sec(c[0]), c[1]]; }).filter(function (x) { return x[0]; });
  if (found.length >= 2) {
    var grid = el('div', 'l6-cards'); found[0][0].parentNode.insertBefore(grid, found[0][0]);
    found.forEach(function (x) { x[0].classList.add('l6-card'); x[0].querySelector('h2').insertAdjacentHTML('afterbegin', '<span class="l6-ic" aria-hidden="true">' + x[1] + '</span>'); grid.appendChild(x[0]); });
    var kern = sec('Der Kern'); if (kern) kern.classList.add('l6-kern');
  }
  var myth = sec('Ein verbreiteter Irrtum') || sec('Typischer Fehler'); if (myth) myth.classList.add('l6-myth');

  /* 2 learning goals you can tick */
  var goalsS = sec('Lernziele'), goals = goalsS ? [].slice.call(goalsS.querySelectorAll(':scope>ul>li')) : [];
  if (goals.length) {
    goalsS.classList.add('l6-goals');
    goalsS.querySelector('h2').insertAdjacentHTML('afterend', '<p class="l6-hint">Hake ab, was du schon sicher kannst. Ehrlich ist besser als schnell.</p><div class="l6-bar" aria-hidden="true"><i></i></div>');
    goals.forEach(function (li, i) {
      var lab = el('label', 'l6-goal'), cb = el('input'); cb.type = 'checkbox'; cb.checked = !!C.goals[i];
      while (li.firstChild) lab.appendChild(li.firstChild); lab.insertBefore(cb, lab.firstChild); li.appendChild(lab);
      cb.addEventListener('change', function () { var d = load(); var c = d.ch[id] || C; c.goals = c.goals || []; c.goals[i] = cb.checked; c.gn = goals.length; d.ch[id] = c; save(d); C = c; paint(); if (cb.checked && goals.every(function (_, k) { return c.goals[k]; })) party(goalsS); });
    });
    var d0 = load(); if (d0.ch && d0.ch[id]) { d0.ch[id].gn = goals.length; save(d0); } C.gn = goals.length;
  }

  /* 3 quick check from the chapter's own terms */
  var terms = [];
  var begr = sec('Begriffe');
  if (begr) [].forEach.call(begr.querySelectorAll('tr'), function (tr) { var td = tr.querySelectorAll('td,th'); if (td.length >= 2) { var a = td[0].textContent.trim(), b = td[1].textContent.trim(); if (a && b && a.length < 60 && b.length > 8) terms.push([a, b]); } });
  if (terms.length >= 3) {
    var qs = terms.slice(0, 5), box = el('section', 'l6-qc');
    box.innerHTML = '<h2><span class="l6-ic" aria-hidden="true">⚡</span>Kurz-Check: Begriffe</h2><p class="l6-hint">Welcher Begriff passt zur Erklärung? ' + qs.length + ' schnelle Fragen, sofort mit Rückmeldung.</p><div class="l6-qs"></div><p class="l6-score" aria-live="polite"></p>';
    var list = box.querySelector('.l6-qs'), right = 0, done = 0;
    qs.forEach(function (q, qi) {
      var opts = [q[0]], pool = terms.filter(function (t) { return t[0] !== q[0]; }).map(function (t) { return t[0]; });
      for (var k = 0; opts.length < 3 && pool.length; k++) opts.push(pool.splice((qi * 7 + k * 3) % pool.length, 1)[0]);
      opts.sort(function (a, b) { return ((a.length * 31 + qi) % 7) - ((b.length * 31 + qi) % 7) || (a < b ? -1 : 1); });
      var it = el('div', 'l6-q'), def = q[1].replace(new RegExp(q[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'ig'), '…');
      it.innerHTML = '<p class="l6-qq"><b>' + (qi + 1) + '.</b> ' + E(def) + '</p><div class="l6-opts" role="group" aria-label="Antwort wählen">' + opts.map(function (o) { return '<button type="button">' + E(o) + '</button>'; }).join('') + '</div><p class="l6-fb" aria-live="polite"></p>';
      [].forEach.call(it.querySelectorAll('button'), function (b) {
        b.addEventListener('click', function () {
          if (it.dataset.done) return; it.dataset.done = '1'; done++;
          var ok = b.textContent === q[0]; if (ok) right++;
          b.classList.add(ok ? 'ok' : 'no');
          [].forEach.call(it.querySelectorAll('button'), function (x) { x.disabled = true; if (x.textContent === q[0]) x.classList.add('ok'); });
          it.querySelector('.l6-fb').textContent = ok ? ['Richtig!', 'Genau!', 'Stark!', 'Sitzt!'][qi % 4] : 'Fast. Richtig ist «' + q[0] + '».';
          if (done === qs.length) {
            var d = load(), c = d.ch[id] || C; c.qc = (c.qc || []).concat([[Date.now(), right, qs.length]]).slice(-30); d.ch[id] = c; save(d); C = c; paint();
            box.querySelector('.l6-score').innerHTML = '<b>' + right + ' von ' + qs.length + '</b> ' + (right === qs.length ? 'Alles richtig. Weiter so!' : right >= qs.length - 1 ? 'Fast perfekt. Schau dir die eine Lücke nochmals an.' : 'Lies die Begriffe nochmals und versuch es gleich wieder.') + ' <button type="button" class="l6-again">Nochmals</button>';
            box.querySelector('.l6-again').addEventListener('click', function () { right = 0; done = 0; [].forEach.call(list.querySelectorAll('.l6-q'), function (q2) { delete q2.dataset.done; q2.querySelector('.l6-fb').textContent = ''; [].forEach.call(q2.querySelectorAll('button'), function (x) { x.disabled = false; x.classList.remove('ok', 'no'); }); }); box.querySelector('.l6-score').textContent = ''; });
            if (right === qs.length) party(box);
          }
        });
      });
      list.appendChild(it);
    });
    begr.parentNode.insertBefore(box, begr.nextSibling);
  }

  /* 4 'got it?' after each theory section (accordions built by tabs233) */
  [].forEach.call(document.querySelectorAll('#tab-theorie .skacc-c, #tab-beispiele .skacc-c'), function (c, i) {
    var h = c.parentNode.querySelector('h2'); if (h && /^\W*Begriffe/.test(h.textContent)) return; var key = (h ? h.textContent.trim() : 'S' + i).slice(0, 60);
    var g = el('div', 'l6-got', '<span>Verstanden?</span><button type="button" data-v="2">👍 Ja</button><button type="button" data-v="1">🤔 Halb</button><button type="button" data-v="0">😵 Noch nicht</button><em aria-live="polite"></em>');
    var prev = (C.ok || {})[key]; if (prev != null) { var pb = g.querySelector('[data-v="' + prev + '"]'); if (pb) pb.classList.add('on'); }
    [].forEach.call(g.querySelectorAll('button'), function (b) {
      b.addEventListener('click', function () {
        [].forEach.call(g.querySelectorAll('button'), function (x) { x.classList.toggle('on', x === b); });
        var v = +b.dataset.v, d = load(), cc = d.ch[id] || C; cc.ok = cc.ok || {}; cc.ok[key] = v; d.ch[id] = cc; save(d); C = cc; paint();
        g.querySelector('em').textContent = v === 2 ? 'Super, weiter!' : v === 1 ? 'Lies den letzten Absatz nochmals laut. Das hilft.' : 'Kein Problem: Schau den Erklärfilm oder frag im Trainer nach.';
        if (v === 2 && !RM) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
      });
    });
    c.appendChild(g);
  });

  /* 5 sources folded away */
  [].forEach.call(document.querySelectorAll('.sk-quellen'), function (q) {
    if (q.closest('details')) return;
    var h = q.querySelector('h2'), d = el('details', 'l6-src'), s = el('summary', '', '📚 Quellen und Lehrplangrundlage');
    d.appendChild(s); q.parentNode.insertBefore(d, q); d.appendChild(q); if (h) h.classList.add('l6-srch');
  });

  /* 6 cockpit */
  var cock = el('aside', 'l6-cock'); cock.setAttribute('aria-label', 'Dein Stand in diesem Kapitel');
  var words = (art.textContent || '').split(/\s+/).length, mins = Math.max(5, Math.round(words / 170 / 5) * 5);
  var kernS = sec('Der Kern'), kernT = kernS ? (kernS.querySelector('p') || {}).textContent || '' : '';
  cock.innerHTML = '<div class="l6-ring" aria-hidden="true"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15.9" class="bg"/><circle cx="18" cy="18" r="15.9" class="fg" stroke-dasharray="0 100"/></svg><b>0%</b></div>'
    + '<div class="l6-ck"><p class="l6-k1">Dein Stand im Kapitel</p><ul class="l6-stats"><li><b class="v-t">0</b><span>Min. gelernt</span></li><li><b class="v-g">–</b><span>Ziele</span></li><li><b class="v-q">–</b><span>Kurz-Check</span></li><li><b>~' + mins + '</b><span>Min. total</span></li></ul>'
    + (kernT ? '<p class="l6-30"><b>In 10 Sekunden:</b> ' + E(kernT) + '</p>' : '') + '<a class="l6-me" href="/statistik/">Mein Lernstand →</a></div>';
  var bar = document.querySelector('.sktab-bar');
  (bar ? bar.parentNode : art).insertBefore(cock, bar || art.querySelector('.skc-b'));
  function paint() {
    var t = Math.round((C.sec || 0) / 60), gd = (C.goals || []).filter(Boolean).length, gn = goals.length, q = (C.qc || [])[(C.qc || []).length - 1];
    cock.querySelector('.v-t').textContent = t;
    cock.querySelector('.v-g').textContent = gn ? gd + '/' + gn : '–';
    cock.querySelector('.v-q').textContent = q ? Math.round(q[1] / q[2] * 100) + '%' : '–';
    var tabsN = document.querySelectorAll('.sktab-b').length || 1, tv = Math.min(1, (C.tabs || []).length / tabsN);
    var okv = Object.keys(C.ok || {}).map(function (k) { return C.ok[k] / 2; });
    var parts2 = [tv, gn ? gd / gn : null, q ? q[1] / q[2] : null, okv.length ? okv.reduce(function (a, b) { return a + b; }, 0) / okv.length : null].filter(function (x) { return x != null; });
    var p = Math.round(100 * parts2.reduce(function (a, b) { return a + b; }, 0) / parts2.length);
    cock.querySelector('.l6-ring b').textContent = p + '%';
    cock.querySelector('.fg').setAttribute('stroke-dasharray', p + ' 100');
    if (goalsS) goalsS.querySelector('.l6-bar i').style.width = (gn ? gd / gn * 100 : 0) + '%';
  }
  /* tabs visited */
  function tabSeen() { var b = document.querySelector('.sktab-b[aria-selected=true]'); if (!b) return; var k = b.id; var d = load(), c = d.ch[id] || C; c.tabs = c.tabs || []; if (c.tabs.indexOf(k) < 0) { c.tabs.push(k); d.ch[id] = c; save(d); C = c; paint(); } }
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.sktab-b,.sktab-go')) setTimeout(tabSeen, 50); });
  tabSeen(); paint();

  /* 7 reading progress */
  var rp = el('div', 'l6-rp'); rp.setAttribute('aria-hidden', 'true'); document.body.appendChild(rp);
  addEventListener('scroll', function () { var h = document.documentElement.scrollHeight - innerHeight; rp.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, pageYOffset / h) : 0) + ')'; }, { passive: true });

  function party(host) {
    if (RM) return; var w = el('div', 'l6-conf'); w.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 26; i++) { var s = el('i'); s.style.left = (i * 37 % 100) + '%'; s.style.animationDelay = (i % 7) * 60 + 'ms'; s.style.background = ['#f5c542', '#22c55e', '#3b82f6', '#ec4899', '#a855f7'][i % 5]; w.appendChild(s); }
    host.style.position = host.style.position || 'relative'; host.appendChild(w); setTimeout(function () { w.remove(); }, 1600);
  }
})();
