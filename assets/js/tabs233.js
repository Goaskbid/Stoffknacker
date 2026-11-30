/* r233 chapter tabs: the chapter page becomes five steps (Start, Theorie, Beispiele, Üben, Kurz) instead of one
   35-screen scroll. Progressive: without JS every section stays visible; all content stays in the page. */
(function () {
  var art = document.querySelector('article.skc2'), body = art && art.querySelector('.skc-b');
  if (!art || !body || art.querySelector('.sktab-bar')) return;
  var T = [['start', 'Start'], ['theorie', 'Theorie'], ['beispiele', 'Beispiele'], ['ueben', 'Üben'], ['kurz', 'Kurz']];
  var START = /^(Worum es geht|Der Kern|Wozu du das brauchst|Lernziele|Was du schon können solltest|Überblick|Erklärfilm\b)/;
  var BSP = /^(Durchgerechnete Beispiele|Schritt für Schritt erklärt|Fallbeispiel|Typischer Fehler|Merkhilfe|Ein verbreiteter Irrtum|Anwendung, Transfer|Anwendung|Beispiel)/;
  var UEB = /^(Übungsfilm|Profi-Runde|Verständnis prüfen|Fehler finden|Teste dich|Übung)/;
  var KURZ = /^(Das Wichtigste|Zusammenfassung|Auf einen Blick|Bezug zur Prüfung)/;
  function kind(el) {
    var h = el.querySelector(':scope>h2,:scope>summary'), s = h ? h.textContent.trim() : '';
    if (el.classList.contains('skq')) return 'ueben';
    if (el.classList.contains('skf') || el.classList.contains('skf-tx') || el.classList.contains('karte')) return 'start';
    if (START.test(s)) return 'start'; if (BSP.test(s)) return 'beispiele'; if (UEB.test(s)) return 'ueben'; if (KURZ.test(s)) return 'kurz';
    return 'theorie';
  }
  var film = art.querySelector(':scope>section.skf'), items = [].slice.call(body.children);
  if (film) items.unshift(film);
  /* older template: the chapter sections follow the article inside main */
  for (var s = art.nextElementSibling; s; s = s.nextElementSibling) {
    if (/^(SECTION|ASIDE|DETAILS)$/.test(s.tagName) && !s.matches('.sk-quellen,.sk-melden,.sk-rel,[class*="top"]')) items.push(s);
  }
  var P = {}, bar = document.createElement('nav'), wrap = document.createElement('div');
  bar.className = 'sktab-bar'; bar.setAttribute('aria-label', 'Kapitel in Schritten'); bar.setAttribute('role', 'tablist');
  wrap.className = 'sktab-wrap';
  T.forEach(function (t) { var p = document.createElement('div'); p.className = 'sktab-p'; p.id = 'tab-' + t[0]; p.setAttribute('role', 'tabpanel'); P[t[0]] = p; });
  items.forEach(function (el) { P[kind(el)].appendChild(el); });
  var used = T.filter(function (t) { return P[t[0]].children.length; });
  var lesson = (art.querySelector('.skc-a a[href*="#lesson/"]') || {}).getAttribute ? art.querySelector('.skc-a a[href*="#lesson/"]').getAttribute('href') : null;
  used.forEach(function (t, i) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'sktab-b'; b.id = 'tabb-' + t[0];
    b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'tab-' + t[0]);
    b.innerHTML = '<span class="sktab-n">' + (i + 1) + '</span><span class="sktab-l">' + t[1] + '</span>';
    b.addEventListener('click', function () { show(t[0], true); });
    bar.appendChild(b);
    var p = P[t[0]]; p.setAttribute('aria-labelledby', b.id);
    var nx = document.createElement('div'); nx.className = 'sktab-next';
    if (t[0] === 'ueben' && lesson) nx.innerHTML = '<a class="sktab-cta" href="' + lesson + '">Im Trainer üben: Fragen mit Rückmeldung</a>';
    if (used[i + 1]) {
      var n = document.createElement('button'); n.type = 'button'; n.className = 'sktab-go';
      n.textContent = 'Weiter: ' + used[i + 1][1] + ' →';
      n.addEventListener('click', function () { show(used[i + 1][0], true); });
      nx.appendChild(n);
    }
    if (nx.children.length) p.appendChild(nx);
    wrap.appendChild(p);
  });
  body.parentNode.insertBefore(bar, body); body.parentNode.insertBefore(wrap, body); body.parentNode.removeChild(body);
  /* long tabs: each section folds under its heading, the first stays open, so the tab reads like a contents list */
  var accN = 0;
  ['theorie', 'beispiele'].forEach(function (k) {
    var secs = [].filter.call(P[k].children, function (s) { return s.tagName === 'SECTION' && s.querySelector(':scope>h2') && !s.classList.contains('skf'); });
    if (secs.length < 3) return;
    secs.forEach(function (s, i) {
      var h = s.querySelector(':scope>h2'), c = document.createElement('div'), b = document.createElement('button');
      c.className = 'skacc-c'; c.id = 'skacc-' + (++accN);
      while (h.nextSibling) c.appendChild(h.nextSibling);
      s.appendChild(c); s.classList.add('skacc');
      b.type = 'button'; b.className = 'skacc-b'; b.setAttribute('aria-controls', c.id);
      while (h.firstChild) b.appendChild(h.firstChild);
      h.appendChild(b);
      var open = function (on) { b.setAttribute('aria-expanded', on ? 'true' : 'false'); c.hidden = !on; if (on) try { window.dispatchEvent(new Event('resize')); } catch (e) {} };
      s._open = open; open(i === 0);
      b.addEventListener('click', function () { open(c.hidden); });
    });
  });
  function reveal(el) { for (var a = el; a && a !== document.body; a = a.parentElement) if (a._open && a.querySelector('.skacc-c').hidden) a._open(true); }
  var cur = null;
  function show(k, scroll) {
    if (!P[k] || !P[k].parentNode) return;
    cur = k;
    used.forEach(function (t) {
      var on = t[0] === k; P[t[0]].hidden = !on;
      var b = document.getElementById('tabb-' + t[0]); b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1;
    });
    if (scroll) { var y = bar.getBoundingClientRect().top + window.pageYOffset; if (window.pageYOffset > y) window.scrollTo(0, y); }
    try { window.dispatchEvent(new Event('resize')); } catch (e) {}
  }
  bar.addEventListener('keydown', function (e) {
    var i = used.map(function (t) { return t[0]; }).indexOf(cur), n = used.length;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { i = (i + (e.key === 'ArrowRight' ? 1 : n - 1)) % n; show(used[i][0]); document.getElementById('tabb-' + used[i][0]).focus(); e.preventDefault(); }
  });
  function fromHash() {
    var h = decodeURIComponent(location.hash.slice(1)); if (!h) return false;
    if (/^tab-/.test(h) && P[h.slice(4)]) { show(h.slice(4)); return true; }
    var el = document.getElementById(h); if (!el) return false;
    for (var k in P) if (P[k].contains(el)) { show(k); reveal(el); el.scrollIntoView(); return true; }
    return false;
  }
  window.addEventListener('hashchange', fromHash);
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
    var el = document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)));
    if (el) for (var k in P) if (P[k].contains(el)) { if (k !== cur) show(k); reveal(el); }
  });
  document.documentElement.classList.add('sktab-on');
  if (!fromHash()) show(used[0][0]);
})();
