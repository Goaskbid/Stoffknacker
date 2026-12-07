/*! © 2026 Stoffknacker. Mini-Quiz je Kapitel (r238). Eigene Aufgaben: alle Rechte vorbehalten. */
(function () {
  'use strict';
  var box = document.querySelector('.sk238-mq'); if (!box) return;
  var ch = box.getAttribute('data-ch'), src = box.getAttribute('data-src'), KEY = 'stoffknacker-lernen-v1';
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var OK = { STRONG: 1, EM: 1, B: 1, I: 1, SUB: 1, SUP: 1, BR: 1, CODE: 1, KBD: 1, SPAN: 1 };
  function safe(html) {
    var t = document.createElement('template'); t.innerHTML = String(html == null ? '' : html);
    (function clean(n) { Array.prototype.slice.call(n.childNodes).forEach(function (c) {
      if (c.nodeType === 1) { if (!OK[c.tagName]) { c.replaceWith(document.createTextNode(c.textContent)); return; }
        Array.prototype.slice.call(c.attributes).forEach(function (a) { c.removeAttribute(a.name); }); clean(c); }
      else if (c.nodeType !== 3) c.remove(); }); })(t.content);
    var d = document.createElement('div'); d.appendChild(t.content); return d.innerHTML;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function J() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function save(right, n) {
    try { var d = J(); d.ch = d.ch || {}; var c = d.ch[ch] = d.ch[ch] || { t: document.title.split(' | ')[0], qc: [], goals: [], ok: {} };
      c.qc = (c.qc || []).concat([[Date.now(), right, n]]).slice(-30); localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
  }
  // terms from the chapter's own «Begriffe» table, used to top up the round
  function termItems() {
    var out = [], h = Array.prototype.filter.call(document.querySelectorAll('h2'), function (x) { return x.textContent.trim() === 'Begriffe'; })[0];
    if (!h) return out; var sec = h.closest('section'); if (!sec) return out;
    var rows = Array.prototype.map.call(sec.querySelectorAll('tr'), function (r) { var d = r.querySelectorAll('td'); return d.length >= 2 ? [d[0].textContent.trim(), d[1].textContent.trim()] : null; })
      .map(function (x) { if (!x) return x; var f = x[1].split(/(?<=[.!?])\s+/)[0]; if (f.length > 220) f = f.slice(0, 220).replace(/\s+\S*$/, '') + ' …'; return [x[0], f]; })
      .filter(function (x) { return x && x[0] && x[1] && x[0].length < 80; });
    if (rows.length < 3) return out;
    rows.forEach(function (r, i) {
      var others = shuffle(rows.filter(function (_, j) { return j !== i; })).slice(0, 3).map(function (x) { return x[0]; });
      var opts = shuffle([r[0]].concat(others));
      out.push({ t: 'mc', p: 'Welcher Begriff passt? «' + esc(r[1]) + '»', o: opts.map(esc), a: opts.indexOf(r[0]), e: esc(r[0] + ': ' + r[1]) });
    });
    return shuffle(out);
  }
  var POOL = [], round = [], k = 0, right = 0;
  function start() {
    var bank = shuffle(POOL.slice()); var easy = bank.filter(function (q) { return (q.d || 2) <= 2; });
    round = (easy.length >= 5 ? easy : bank).slice(0, 5);
    if (round.length < 5) round = round.concat(termItems()).slice(0, 5);
    if (!round.length) { box.innerHTML = '<p>Zu diesem Kapitel gibt es die Übungsfragen im Übungsfilm und in der Profi-Runde.</p>'; return; }
    k = 0; right = 0; show();
  }
  function show() {
    var q = round[k], h = '<div class="mq-top"><span class="mq-n">Frage ' + (k + 1) + ' von ' + round.length + '</span><span class="mq-dots" aria-hidden="true">' +
      round.map(function (_, i) { return '<i class="' + (i < k ? 'd' : i === k ? 'c' : '') + '"></i>'; }).join('') + '</span></div><div class="mq-q">' + safe(q.p) + '</div><div class="mq-o">';
    if (q.t === 'tf') h += '<button type="button" data-v="true">Richtig</button><button type="button" data-v="false">Falsch</button>';
    else q.o.forEach(function (o, i) { h += '<button type="button" data-v="' + i + '">' + safe(o) + '</button>'; });
    box.innerHTML = h + '</div><div class="mq-fb" aria-live="polite"></div>';
  }
  box.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b || !box.contains(b)) return;
    if (b.classList.contains('mq-again')) { start(); return; }
    if (b.classList.contains('mq-next')) { k++; if (k < round.length) show(); else done(); return; }
    var q = round[k], v = b.getAttribute('data-v'); if (v == null || box.querySelector('.mq-o.locked')) return;
    var ok = q.t === 'tf' ? String(q.a) === v : +v === q.a; if (ok) right++;
    var o = box.querySelector('.mq-o'); o.classList.add('locked');
    Array.prototype.forEach.call(o.querySelectorAll('button'), function (x) {
      var xv = x.getAttribute('data-v'), isR = q.t === 'tf' ? String(q.a) === xv : +xv === q.a;
      x.disabled = true; if (isR) x.classList.add('ok'); else if (x === b) x.classList.add('no');
    });
    if (navigator.vibrate && !RM) try { navigator.vibrate(ok ? 15 : [30, 40, 30]); } catch (e) {}
    box.querySelector('.mq-fb').innerHTML = '<p class="' + (ok ? 'ok' : 'no') + '"><strong>' + (ok ? ['Richtig!', 'Genau.', 'Stark!', 'Sitzt.'][k % 4] : 'Nicht ganz.') + '</strong> ' + (q.e ? safe(q.e) : '') + '</p>' +
      '<button type="button" class="mq-next">' + (k < round.length - 1 ? 'Nächste Frage' : 'Auswertung') + '</button>';
    box.querySelector('.mq-next').focus({ preventScroll: true });
  });
  function done() {
    save(right, round.length);
    var p = right / round.length, msg = p === 1 ? 'Alles richtig. Du hast das Kapitel im Griff.' : p >= .6 ? 'Gut! Schau dir die verpassten Punkte im Lernposter nochmals an.' : 'Lies den Kern und das Lernposter nochmals, dann versuch eine neue Runde.';
    box.innerHTML = '<div class="mq-end"><p class="mq-score"><span>' + right + '</span> von ' + round.length + ' richtig</p><p>' + msg + '</p><button type="button" class="mq-again">Neue Runde mit anderen Fragen</button></div>';
    if (p === 1 && !RM) { box.classList.add('mq-win'); setTimeout(function () { box.classList.remove('mq-win'); }, 1200); }
  }
  // questions of the page's own practice film (used on pages without a bank and to top up)
  function filmItems() {
    var out = [];
    Array.prototype.forEach.call(document.querySelectorAll('.skf-mount + script[type="application/json"]'), function (sc) {
      try { (JSON.parse(sc.textContent).scenes || []).forEach(function (x) {
        if (x.type === 'ask' && x.opts && x.opts.length >= 2 && x.a != null) out.push({ t: 'mc', p: esc(x.q), o: x.opts.map(esc), a: x.a, e: esc(x.why || ''), d: 1 });
      }); } catch (e) {}
    });
    return out;
  }
  var load = src && !/\/$/.test(src) ? fetch(src, { cache: 'force-cache' }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }) : Promise.resolve({});
  var inline = []; try { inline = JSON.parse(box.getAttribute('data-items') || '[]'); } catch (e) {}
  load.then(function (d) { POOL = (d && d[ch]) || []; if (POOL.length < 5) POOL = POOL.concat(inline); if (POOL.length < 5) POOL = POOL.concat(filmItems()); start(); });
})();
