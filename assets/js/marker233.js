/* r233 study tools on chapter pages and app lessons:
   - mark text with six Stabilo-Boss colours (select text, tap a colour; tap a marking to remove it)
   - stick Post-it notes under any section (write, edit, delete)
   Everything is saved only on this device (localStorage), per chapter. Nothing is sent anywhere. */
(function () {
  var COL = [['gelb', 'Gelb'], ['gruen', 'Grün'], ['pink', 'Pink'], ['orange', 'Orange'], ['blau', 'Blau'], ['lila', 'Lila']];
  var BLOCK = 'p,li,td,th,dd,dt,h3,h4,blockquote,figcaption';
  function load(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function ctx() {
    var art = document.querySelector('article.skc2');
    if (art) return { root: art, key: 'sk233:' + location.pathname, secs: function () { return [].filter.call(art.querySelectorAll('section'), function (s) { return s.querySelector(':scope>h2') && !s.closest('.skf') && !s.classList.contains('skf'); }); } };
    var book = document.querySelector('section.lb-buch'), m = /#lesson\/([^?&#\/]+)/.exec(location.hash);
    if (book && m && book.offsetParent !== null) return { root: book, key: 'sk233:lesson:' + m[1], secs: function () { return [].slice.call(book.querySelectorAll(':scope>section.lb-stufe')); } };
    return null;
  }
  function blocks(root) { return [].filter.call(root.querySelectorAll(BLOCK), function (b) { return !b.closest('.skf,.skm-bar,.skm-note,button,nav') && !b.querySelector(BLOCK); }); }
  function secName(s) { var h = s.querySelector(':scope>h2,:scope h2'); return h ? h.textContent.trim().slice(0, 80) : ''; }
  /* ---------- markings ---------- */
  function wrap(block, a, b, col, id) {
    var w = document.createTreeWalker(block, NodeFilter.SHOW_TEXT), n, pos = 0, parts = [];
    while ((n = w.nextNode())) {
      var L = n.nodeValue.length, s = Math.max(a, pos), e = Math.min(b, pos + L);
      if (e > s && !n.parentNode.closest('.skm-hl')) parts.push([n, s - pos, e - pos]);
      pos += L;
    }
    parts.forEach(function (p) {
      var node = p[0];
      if (p[2] < node.nodeValue.length) node.splitText(p[2]);
      var mid = p[1] > 0 ? node.splitText(p[1]) : node;
      var mk = document.createElement('mark'); mk.className = 'skm-hl skm-' + col; mk.setAttribute('data-skm', id);
      mid.parentNode.insertBefore(mk, mid); mk.appendChild(mid);
    });
    return parts.length;
  }
  function offsetIn(block, node, off) {
    var w = document.createTreeWalker(block, NodeFilter.SHOW_TEXT), n, pos = 0;
    while ((n = w.nextNode())) { if (n === node) return pos + off; pos += n.nodeValue.length; }
    return -1;
  }
  var C = null, data = null, bar = null, selInfo = null, tapped = null;
  function persist() { if (C) save(C.key, data); }
  function applyAll() {
    var bl = blocks(C.root);
    (data.hl || []).forEach(function (h) {
      var b = bl[h.b];
      if (!b || b.querySelector('[data-skm="' + h.id + '"]')) return;
      if (b.textContent.slice(h.s, h.e) !== h.q) { /* text moved: find the quote again */
        var i = b.textContent.indexOf(h.q); if (i < 0) return; h.s = i; h.e = i + h.q.length;
      }
      wrap(b, h.s, h.e, h.c, h.id);
    });
  }
  function makeBar() {
    bar = document.createElement('div'); bar.className = 'skm-bar'; bar.hidden = true; bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Text markieren');
    COL.forEach(function (c) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'skm-c skm-' + c[0]; b.setAttribute('aria-label', 'Mit ' + c[1] + ' markieren');
      b.addEventListener('mousedown', function (e) { e.preventDefault(); });
      b.addEventListener('click', function () { mark(c[0]); });
      bar.appendChild(b);
    });
    var del = document.createElement('button'); del.type = 'button'; del.className = 'skm-del'; del.textContent = 'Entfernen';
    del.addEventListener('mousedown', function (e) { e.preventDefault(); });
    del.addEventListener('click', unmark); bar.appendChild(del);
    document.body.appendChild(bar);
  }
  function showBar(mode) { bar.hidden = false; bar.classList.toggle('skm-rm', mode === 'rm'); document.documentElement.classList.add('skm-open'); }
  function hideBar() { if (bar) bar.hidden = true; document.documentElement.classList.remove('skm-open'); selInfo = null; tapped = null; }
  function mark(col) {
    if (tapped) { var id0 = tapped; data.hl.forEach(function (h) { if (h.id === id0) h.c = col; }); [].forEach.call(C.root.querySelectorAll('[data-skm="' + id0 + '"]'), function (m) { m.className = 'skm-hl skm-' + col; }); persist(); hideBar(); return; }
    if (!selInfo) return;
    var bl = blocks(C.root), i = bl.indexOf(selInfo.block), id = Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    if (i < 0) return hideBar();
    if (wrap(selInfo.block, selInfo.s, selInfo.e, col, id)) {
      (data.hl = data.hl || []).push({ id: id, b: i, s: selInfo.s, e: selInfo.e, c: col, q: selInfo.block.textContent.slice(selInfo.s, selInfo.e) });
      persist();
    }
    try { window.getSelection().removeAllRanges(); } catch (e) {}
    hideBar();
  }
  function unmark() {
    if (!tapped) return hideBar();
    var id = tapped;
    [].forEach.call(C.root.querySelectorAll('[data-skm="' + id + '"]'), function (m) { var p = m.parentNode; while (m.firstChild) p.insertBefore(m.firstChild, m); p.removeChild(m); p.normalize(); });
    data.hl = (data.hl || []).filter(function (h) { return h.id !== id; }); persist(); hideBar();
  }
  document.addEventListener('selectionchange', function () {
    if (!C || tapped) return;
    var s = window.getSelection(); if (!s || s.isCollapsed || !s.rangeCount) { if (!tapped) hideBar(); return; }
    var r = s.getRangeAt(0), a = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode;
    var block = a.closest && a.closest(BLOCK);
    if (!block || !C.root.contains(block) || !block.contains(r.endContainer) || blocks(C.root).indexOf(block) < 0) { hideBar(); return; }
    var st = offsetIn(block, r.startContainer, r.startOffset), en = offsetIn(block, r.endContainer, r.endOffset);
    if (r.startContainer.nodeType !== 3 || r.endContainer.nodeType !== 3 || st < 0 || en <= st) { hideBar(); return; }
    selInfo = { block: block, s: st, e: en }; showBar('add');
  });
  document.addEventListener('click', function (e) {
    if (!C) return;
    var m = e.target.closest && e.target.closest('.skm-hl');
    if (m && C.root.contains(m)) { tapped = m.getAttribute('data-skm'); showBar('rm'); return; }
    if (bar && !bar.contains(e.target) && window.getSelection().isCollapsed) hideBar();
  });
  /* ---------- Post-it notes ---------- */
  function noteEl(n) {
    var d = document.createElement('div'); d.className = 'skm-note'; d.setAttribute('data-note', n.id);
    var t = document.createElement('textarea'); t.value = n.t || ''; t.rows = 3; t.setAttribute('aria-label', 'Notiz'); t.placeholder = 'Deine Notiz …';
    t.addEventListener('input', function () { n.t = t.value; persist(); });
    var x = document.createElement('button'); x.type = 'button'; x.className = 'skm-ndel'; x.textContent = 'Notiz löschen';
    x.addEventListener('click', function () { data.notes = data.notes.filter(function (o) { return o.id !== n.id; }); persist(); d.parentNode.removeChild(d); });
    d.appendChild(t); d.appendChild(x); return d;
  }
  function addNoteButtons() {
    C.secs().forEach(function (s) {
      if (s.querySelector(':scope>.skm-add')) return;
      var name = secName(s); if (!name) return;
      var host = s.querySelector(':scope>.skacc-c') || s;
      (data.notes || []).filter(function (n) { return n.sec === name; }).forEach(function (n) { if (!host.querySelector('[data-note="' + n.id + '"]')) host.insertBefore(noteEl(n), host.querySelector(':scope>.sk-lbnext') || null); });
      var b = document.createElement('button'); b.type = 'button'; b.className = 'skm-add'; b.textContent = '+ Post-it';
      b.setAttribute('aria-label', 'Post-it-Notiz zu «' + name + '» anheften');
      b.addEventListener('click', function () {
        var n = { id: Date.now().toString(36), sec: name, t: '' }; (data.notes = data.notes || []).push(n); persist();
        var el = noteEl(n); host.insertBefore(el, b); el.querySelector('textarea').focus();
      });
      host.insertBefore(b, host.querySelector(':scope>.sk-lbnext') || null);
    });
  }
  function init() {
    var c = ctx(); if (!c) return;
    if (C && C.root === c.root) return;
    C = c; data = load(C.key) || { hl: [], notes: [] };
    if (!bar) makeBar();
    hideBar(); applyAll(); addNoteButtons();
  }
  var q = 0; function soon() { if (q) return; q = setTimeout(function () { q = 0; init(); }, 250); }
  new MutationObserver(soon).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('hashchange', function () { C = null; soon(); });
  soon();
})();
