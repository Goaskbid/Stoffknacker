/* r236 'Mein Lernstand': preparedness, learning time, words, quiz and big charts. Reads only this device's
   localStorage (trainer, vocabulary, exam simulations, Lernen pages). Nothing is sent anywhere. */
(function () {
  'use strict';
  var root = document.getElementById('sk-stats'); if (!root) return;
  function J(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pct(a, b) { return b ? Math.round(a / b * 100) : 0; }
  function dk(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function fmt(n) { return Math.round(n).toLocaleString('de-CH'); }
  var S = J('mnemika-v16', {}) || {}, H = J('mnemika-exam-history-v1', {}) || {}, V = J('mnemika-vocab-v1', {}) || {},
    ST = J('mnemika-streak-v1', {}) || {}, L = J('stoffknacker-lernen-v1', {}) || {}, MI = J('mnemika-mistakes-v1', []) || [];
  var items = S.items || {}, att = Array.isArray(H.attempts) ? H.attempts : [], lch = L.ch || {};
  fetch(root.dataset.index).then(function (r) { return r.json(); }).then(draw, function () { draw(null); });

  function draw(IX) {
    var SUB = (IX && IX.s) || {}, CH = (IX && IX.c) || [], QC = (IX && IX.q) || {};
    var chById = {}; CH.forEach(function (c, i) { chById[c[0]] = i; });
    /* per subject: questions total, seen, correct answers */
    var subj = {};
    function sb(k) { return subj[k] || (subj[k] = { k: k, n: SUB[k] || k, tot: 0, seen: 0, ok: 0, ans: 0, mast: 0, min: 0, chs: 0 }); }
    CH.forEach(function (c) { sb(c[1]).tot += c[3]; });
    var nAns = 0, nOk = 0, nSeen = 0;
    Object.keys(items).forEach(function (q) {
      var it = items[q] || {}, n = +it.n || 0, ok = +it.ok || 0; if (!n) return;
      nSeen++; nAns += n; nOk += Math.min(ok, n);
      var ci = QC[q], s = ci != null && CH[ci] ? sb(CH[ci][1]) : sb('_');
      s.seen++; s.ans += n; s.ok += Math.min(ok, n); if (ok >= 2 && ok / n >= 0.75) s.mast++;
    });
    Object.keys(lch).forEach(function (id) {
      var c = lch[id], i = chById[id], k = i != null ? CH[i][1] : null;
      var s = sb(k || ('l:' + (c.s || '?'))); if (!k) s.n = c.sn || c.s || 'Weitere'; s.min += (c.sec || 0) / 60; s.chs++;
    });
    delete subj._;
    var list = Object.keys(subj).map(function (k) { return subj[k]; }).filter(function (s) { return s.seen || s.min >= 1; });
    list.forEach(function (s) {
      var cov = s.tot ? s.seen / s.tot : 0, acc = s.ans ? s.ok / s.ans : 0, mas = s.tot ? s.mast / s.tot : 0;
      s.cov = cov; s.acc = acc; s.ready = s.tot ? Math.round(100 * Math.min(1, 0.45 * cov + 0.35 * mas * 2 + 0.2 * acc * cov * 2)) : 0;
    });
    list.sort(function (a, b) { return b.ready - a.ready || b.min - a.min; });
    /* time */
    var days = {}; Object.keys(L.days || {}).forEach(function (d) { days[d] = (days[d] || 0) + (L.days[d] || 0) / 60; });
    var sDays = S.days || {}; Object.keys(sDays).forEach(function (d) { var v = +sDays[d] || 0; days[d] = (days[d] || 0) + Math.min(v, 120); });
    att.forEach(function (a) { var d = String(a.submittedAt || '').slice(0, 10); if (d) days[d] = (days[d] || 0) + Math.max(5, (a.total || 0) * 1.2); });
    var lernMin = 0; Object.keys(lch).forEach(function (k) { lernMin += (lch[k].sec || 0) / 60; });
    var activeDays = Object.keys(days).filter(function (d) { return days[d] >= 1; }).length;
    /* vocab */
    var lv = [0, 0, 0, 0, 0, 0], vn = 0; Object.keys(V).forEach(function (k) { var l = Math.max(0, Math.min(5, +(V[k] && V[k].level) || 0)); lv[l]++; vn++; });
    /* quiz */
    var qcs = []; Object.keys(lch).forEach(function (k) { (lch[k].qc || []).forEach(function (q) { qcs.push({ t: q[0], ok: q[1], n: q[2], c: lch[k].t }); }); });
    var exams = att.map(function (a) { return { t: Date.parse(a.submittedAt) || 0, ok: a.correct || 0, n: a.total || 0, m: a.mode || '', p: a.programmeId || '' }; }).filter(function (a) { return a.n; }).sort(function (a, b) { return a.t - b.t; });
    var overall = list.length ? Math.round(list.reduce(function (a, s) { return a + s.ready * Math.max(1, s.tot); }, 0) / list.reduce(function (a, s) { return a + Math.max(1, s.tot); }, 0)) : 0;
    var any = nSeen || lernMin >= 1 || vn || exams.length || qcs.length;

    var h = '';
    if (!any) h += '<div class="st-empty"><b>Noch leer, aber nicht mehr lange.</b><p>Sobald du ein Lernkapitel liest, im Trainer übst, Wörter lernst oder eine Prüfung simulierst, füllen sich diese Grafiken. Alles bleibt auf diesem Gerät.</p><p><a class="st-cta" href="/lernen/">Erstes Kapitel öffnen</a> <a class="st-cta alt" href="/" data-app="1">Trainer starten</a></p></div>';
    h += '<section class="st-kpis" aria-label="Kennzahlen">'
      + kpi('Bereitschaft', overall + '%', 'Schätzung aus Abdeckung, Trefferquote und sicher gekonnten Fragen', 'gold')
      + kpi('Lernzeit', fmt(lernMin + exams.reduce(function (a, e) { return a + e.n * 1.2; }, 0)) + ' Min.', activeDays + ' aktive Tage')
      + kpi('Serie', (ST.count || S.streak || 0) + ' Tage', 'am Stück gelernt')
      + kpi('Fragen', fmt(nAns), pct(nOk, nAns) + '% richtig · ' + fmt(nSeen) + ' verschiedene')
      + kpi('Wörter', fmt(vn), lv[5] + ' sitzen sicher')
      + kpi('Prüfungen', exams.length, exams.length ? 'beste ' + Math.max.apply(null, exams.map(function (e) { return pct(e.ok, e.n); })) + '%' : 'noch keine Simulation')
      + '</section>';
    h += card('Bereitschaft pro Fach', 'Je Fach: wie viel Stoff du schon geübt hast, wie sicher du ihn kannst und wie oft du richtig liegst.', list.length >= 3 ? radar(list.slice(0, 10)) + bars(list) : bars(list), 'wide');
    h += card('Lernaktivität der letzten 26 Wochen', 'Jedes Kästchen ist ein Tag. Je dunkler, desto mehr Minuten (Lesen, Trainer und Prüfungen zusammen).', heat(days), 'wide');
    h += card('Trefferquote im Zeitverlauf', 'Prüfungssimulationen und Kurz-Checks auf den Lernseiten, in Prozent richtig.', line(exams, qcs), 'wide');
    h += card('Wortschatz', vn ? fmt(vn) + ' Karten, ' + lv[5] + ' auf der höchsten Stufe.' : 'Im Sprachtrainer lernst du Wörter in Stufen von 0 bis 5.', vocab(lv, vn));
    h += card('Quiz und Prüfungen', exams.length + qcs.length ? 'Deine letzten Runden.' : 'Noch keine Runde gespeichert.', quiz(exams, qcs));
    h += card('Lernkapitel', Object.keys(lch).length ? 'Wo du am meisten Zeit verbracht hast.' : 'Öffne ein Lernkapitel, dann erscheint es hier.', chapters(lch), 'wide');
    h += '<p class="st-note">So wird gerechnet: Die Bereitschaft ist eine Schätzung, kein Prüfungsresultat. Sie steigt, wenn du mehr Fragen eines Fachs geübt hast, sie mehrfach richtig beantwortest und deine Trefferquote hoch ist. Fehlerfragen in der Wiederholung: ' + (MI.length || 0) + '. Alle Daten liegen nur in diesem Browser; wer Verlauf und Website-Daten löscht, löscht auch diese Statistik.</p>';
    root.innerHTML = h;
    var sc = root.querySelector('.st-scroll'); if (sc) sc.scrollLeft = sc.scrollWidth;
    [].forEach.call(root.querySelectorAll('[data-tip]'), function (e) { e.addEventListener('mouseenter', tip); e.addEventListener('focus', tip); e.addEventListener('mouseleave', untip); e.addEventListener('blur', untip); });
  }
  var tipEl = null;
  function tip(e) { untip(); var t = e.currentTarget, r = t.getBoundingClientRect(); tipEl = document.createElement('div'); tipEl.className = 'st-tip'; tipEl.textContent = t.dataset.tip; document.body.appendChild(tipEl); var w = tipEl.offsetWidth; tipEl.style.left = Math.max(6, Math.min(innerWidth - w - 6, r.left + r.width / 2 - w / 2)) + 'px'; tipEl.style.top = (r.top + pageYOffset - tipEl.offsetHeight - 8) + 'px'; }
  function untip() { if (tipEl) { tipEl.remove(); tipEl = null; } }
  function kpi(l, v, s, c) { return '<div class="st-kpi' + (c ? ' ' + c : '') + '"><span>' + E(l) + '</span><b>' + E(v) + '</b><small>' + E(s) + '</small></div>'; }
  function card(t, s, body, w) { return '<section class="st-card' + (w ? ' ' + w : '') + '"><h2>' + E(t) + '</h2><p class="st-sub">' + E(s) + '</p>' + body + '</section>'; }
  function radar(L) {
    var n = L.length, W = 340, cx = 170, cy = 150, R = 112, g = '', p1 = [], p2 = [];
    for (var r = 1; r <= 4; r++) { var pts = []; for (var i = 0; i < n; i++) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; pts.push((cx + Math.cos(a) * R * r / 4).toFixed(1) + ',' + (cy + Math.sin(a) * R * r / 4).toFixed(1)); } g += '<polygon points="' + pts.join(' ') + '" class="st-grid"/>'; }
    L.forEach(function (s, i) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / n, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
      g += '<line x1="' + cx + '" y1="' + cy + '" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '" class="st-grid"/>';
      var lx = cx + Math.cos(a) * (R + 16), ly = cy + Math.sin(a) * (R + 16), an = Math.abs(Math.cos(a)) < .2 ? 'middle' : Math.cos(a) > 0 ? 'start' : 'end';
      g += '<text x="' + lx.toFixed(1) + '" y="' + (ly + 4).toFixed(1) + '" text-anchor="' + an + '" class="st-ax">' + E(s.n.length > 14 ? s.n.slice(0, 13) + '…' : s.n) + '</text>';
      p1.push((cx + Math.cos(a) * R * s.ready / 100).toFixed(1) + ',' + (cy + Math.sin(a) * R * s.ready / 100).toFixed(1));
      p2.push((cx + Math.cos(a) * R * s.cov).toFixed(1) + ',' + (cy + Math.sin(a) * R * s.cov).toFixed(1));
    });
    g += '<polygon points="' + p2.join(' ') + '" class="st-r2"/><polygon points="' + p1.join(' ') + '" class="st-r1"/>';
    L.forEach(function (s, i) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; g += '<circle cx="' + (cx + Math.cos(a) * R * s.ready / 100).toFixed(1) + '" cy="' + (cy + Math.sin(a) * R * s.ready / 100).toFixed(1) + '" r="5" class="st-dot" tabindex="0" data-tip="' + E(s.n + ': Bereitschaft ' + s.ready + '%, Abdeckung ' + Math.round(s.cov * 100) + '%') + '"/>'; });
    return '<div class="st-radar"><svg viewBox="-40 0 ' + (W + 80) + ' 300" role="img" aria-label="Netzdiagramm Bereitschaft pro Fach">' + g + '</svg><p class="st-leg"><i class="c1"></i>Bereitschaft <i class="c2"></i>Abdeckung</p></div>';
  }
  function bars(L) {
    if (!L.length) return '<p class="st-none">Noch keine Fachdaten. Übe im Trainer oder lies ein Lernkapitel.</p>';
    return '<div class="st-bars" role="table" aria-label="Bereitschaft pro Fach">' + L.map(function (s) {
      return '<div class="st-row" role="row"><span class="st-name" role="cell">' + E(s.n) + '</span><span class="st-track" role="cell" tabindex="0" data-tip="' + E(s.n + ': ' + s.ready + '% Bereitschaft · ' + Math.round(s.cov * 100) + '% des Stoffs geübt · ' + Math.round(s.acc * 100) + '% richtig · ' + Math.round(s.min) + ' Min. gelesen') + '"><i style="width:' + s.ready + '%"></i><em style="width:' + Math.round(s.cov * 100) + '%"></em></span><b role="cell">' + s.ready + '%</b></div>';
    }).join('') + '</div><p class="st-leg"><i class="c1"></i>Bereitschaft <i class="c2"></i>Abdeckung (geübter Anteil)</p>';
  }
  function heat(days) {
    var end = new Date(); end.setHours(0, 0, 0, 0); var start = new Date(end); start.setDate(start.getDate() - 7 * 26 + 1); start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    var cells = '', d = new Date(start), col = 0, max = 1, k, months = '', lastM = -1;
    for (k in days) if (days[k] > max) max = days[k];
    while (d <= end) {
      var row = (d.getDay() + 6) % 7, v = days[dk(d)] || 0, lvl = v <= 0 ? 0 : v < max * .25 ? 1 : v < max * .5 ? 2 : v < max * .75 ? 3 : 4;
      if (row === 0 && d.getMonth() !== lastM) { lastM = d.getMonth(); months += '<text x="' + (24 + col * 13) + '" y="10" class="st-ax">' + ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'][lastM] + '</text>'; }
      cells += '<rect x="' + (24 + col * 13) + '" y="' + (16 + row * 13) + '" width="11" height="11" rx="2.5" class="h' + lvl + '" tabindex="-1" data-tip="' + d.toLocaleDateString('de-CH') + ': ' + Math.round(v) + ' Min."/>';
      d.setDate(d.getDate() + 1); if (((d.getDay() + 6) % 7) === 0) col++;
    }
    var dl = ['Mo', '', 'Mi', '', 'Fr', '', 'So'].map(function (t, i) { return t ? '<text x="0" y="' + (25 + i * 13) + '" class="st-ax">' + t + '</text>' : ''; }).join('');
    return '<div class="st-scroll"><svg viewBox="0 0 ' + (30 + (col + 1) * 13) + ' 112" class="st-heat" role="img" aria-label="Kalender der Lernaktivität">' + months + dl + cells + '</svg></div><p class="st-leg">weniger <i class="h0"></i><i class="h1"></i><i class="h2"></i><i class="h3"></i><i class="h4"></i> mehr</p>';
  }
  function line(ex, qc) {
    var pts = ex.map(function (e) { return { t: e.t, v: pct(e.ok, e.n), k: 0, l: 'Prüfung ' + e.ok + '/' + e.n }; }).concat(qc.map(function (q) { return { t: q.t, v: pct(q.ok, q.n), k: 1, l: 'Kurz-Check ' + q.ok + '/' + q.n + ' · ' + q.c }; })).filter(function (p) { return p.t; }).sort(function (a, b) { return a.t - b.t; });
    if (!pts.length) return '<p class="st-none">Mach einen Kurz-Check auf einer Lernseite oder eine Prüfungssimulation, dann erscheint hier deine Kurve.</p>';
    var W = Math.max(340, Math.min(640, (root.clientWidth || 640) - 34)), Hh = 220, L0 = 36, B = 26, t0 = pts[0].t, t1 = Math.max(pts[pts.length - 1].t, t0 + 864e5);
    function X(t) { return L0 + (t - t0) / (t1 - t0) * (W - L0 - 14); } function Y(v) { return 10 + (100 - v) / 100 * (Hh - B - 10); }
    var g = ''; [0, 25, 50, 75, 100].forEach(function (v) { g += '<line x1="' + L0 + '" x2="' + (W - 8) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" class="st-gl"/><text x="' + (L0 - 6) + '" y="' + (Y(v) + 4) + '" text-anchor="end" class="st-ax">' + v + '%</text>'; });
    [0, 1].forEach(function (k) {
      var s = pts.filter(function (p) { return p.k === k; }); if (!s.length) return;
      if (s.length > 1) g += '<polyline points="' + s.map(function (p) { return X(p.t).toFixed(1) + ',' + Y(p.v).toFixed(1); }).join(' ') + '" class="st-l' + k + '"/>';
      s.forEach(function (p) { g += '<circle cx="' + X(p.t).toFixed(1) + '" cy="' + Y(p.v).toFixed(1) + '" r="5" class="st-p' + k + '" tabindex="0" data-tip="' + E(new Date(p.t).toLocaleDateString('de-CH') + ': ' + p.v + '% · ' + p.l) + '"/>'; });
    });
    g += '<text x="' + L0 + '" y="' + (Hh - 6) + '" class="st-ax">' + new Date(t0).toLocaleDateString('de-CH') + '</text><text x="' + (W - 8) + '" y="' + (Hh - 6) + '" text-anchor="end" class="st-ax">' + new Date(t1).toLocaleDateString('de-CH') + '</text>';
    return '<svg viewBox="0 0 ' + W + ' ' + Hh + '" class="st-line" role="img" aria-label="Trefferquote im Zeitverlauf">' + g + '</svg><p class="st-leg"><i class="c1"></i>Prüfungssimulationen <i class="c3"></i>Kurz-Checks</p>';
  }
  function vocab(lv, n) {
    var lab = ['neu', 'Stufe 1', 'Stufe 2', 'Stufe 3', 'Stufe 4', 'sitzt'], mx = Math.max.apply(null, lv) || 1;
    return '<div class="st-vb">' + lv.map(function (v, i) { return '<div class="st-vc" tabindex="0" data-tip="' + lab[i] + ': ' + v + ' Wörter"><span style="height:' + Math.max(2, Math.round(v / mx * 100)) + '%" class="v' + i + '"></span><b>' + v + '</b><small>' + lab[i] + '</small></div>'; }).join('') + '</div>' + (n ? '' : '<p class="st-none"><a href="/sprachtrainer/">Zum Sprachtrainer</a></p>');
  }
  function quiz(ex, qc) {
    var rows = ex.map(function (e) { return [e.t, 'Prüfung' + (e.m ? ' (' + e.m + ')' : ''), e.ok, e.n]; }).concat(qc.map(function (q) { return [q.t, 'Kurz-Check: ' + q.c, q.ok, q.n]; })).sort(function (a, b) { return b[0] - a[0]; }).slice(0, 10);
    if (!rows.length) return '<p class="st-none">Starte eine <a href="/" data-app="1">Prüfungssimulation</a> oder einen Kurz-Check.</p>';
    return '<table class="st-tab"><thead><tr><th>Datum</th><th>Runde</th><th>Ergebnis</th></tr></thead><tbody>' + rows.map(function (r) { var p = pct(r[2], r[3]); return '<tr><td>' + new Date(r[0]).toLocaleDateString('de-CH', { day: 'numeric', month: 'numeric', year: '2-digit' }) + '</td><td>' + E(r[1]) + '</td><td><span class="st-pill ' + (p >= 80 ? 'g' : p >= 50 ? 'm' : 'b') + '">' + r[2] + '/' + r[3] + ' · ' + p + '%</span></td></tr>'; }).join('') + '</tbody></table>';
  }
  function chapters(ch) {
    var a = Object.keys(ch).map(function (k) { var c = ch[k], g = (c.goals || []).filter(Boolean).length, q = (c.qc || [])[(c.qc || []).length - 1]; return { k: k, c: c, m: (c.sec || 0) / 60, g: g, gn: c.gn || 0, q: q }; }).sort(function (x, y) { return y.m - x.m; }).slice(0, 12);
    if (!a.length) return '<p class="st-none"><a href="/lernen/">Alle Lernkapitel</a></p>';
    var mx = Math.max.apply(null, a.map(function (x) { return x.m; })) || 1;
    return '<ul class="st-ch">' + a.map(function (x) { var href = '/lernen/' + (x.c.s ? x.c.s + '/' : '') + x.k + '/'; return '<li><a href="' + E(href) + '">' + E(x.c.t || x.k) + '</a><span class="st-chb"><i style="width:' + Math.max(3, Math.round(x.m / mx * 100)) + '%"></i></span><small>' + Math.round(x.m) + ' Min.' + (x.gn ? ' · Ziele ' + x.g + '/' + x.gn : '') + (x.q ? ' · Check ' + pct(x.q[1], x.q[2]) + '%' : '') + '</small></li>'; }).join('') + '</ul>';
  }
})();
