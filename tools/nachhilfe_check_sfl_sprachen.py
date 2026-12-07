# Nachhilfe-Check for Schule fürs Leben and Sprachen pages
import re, sys, json, collections, html as H
from pathlib import Path
S = Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/w/site')
def text(x): return H.unescape(re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', x))).strip()
def heads(s): return [text(h) for h in re.findall(r'<h2[^>]*>(.*?)</h2>', s, re.S)]
def has(hs, *n): return any(any(x.lower() in h.lower() for x in n) for h in hs)
def readability(paras):
    sents = [x for p in paras for x in re.split(r'(?<=[.!?])\s+', p) if len(x.split()) >= 3]
    words = re.findall(r'[A-Za-zÄÖÜäöü]+', ' '.join(sents))
    if not sents: return None
    return round(len(words) / len(sents), 1), round(100 * sum(1 for w in words if len(w) >= 15) / max(1, len(words)), 1)
DEV = re.compile(r'(\b(die|der|in der) App (muss|zeigt|behandelt|erteilt|darf)|Pflichtdaten|Zuordnungsprüfung|dieses Modul|als Warntext)')
UMLAUT = re.compile(r'\b\w*(fuer|ueber|zaehl|moegl|koenn|muess|haeuf|aender|pruef|groess|natuerl|spaet|waehr|Uebung|Rueck|rueck|Begruend|faell)\w*\b')
res = []
def common(p, s):
    body = re.sub(r'<script.*?</script>|<style.*?</style>', '', s, flags=re.S)
    main = body[body.find('<main'):body.find('</main>')] if '<main' in body else body
    paras = [text(m) for m in re.findall(r'<p(?:\s[^>]*)?>(.*?)</p>', main, re.S)]
    rd = readability(paras); t = text(main)
    c = {}
    c['D1_Infografik'] = 'sk238-poster' in s or '<img' in main or '<figure' in main
    c['D2_Erklaerfilm'] = 'skf-mount' in s
    c['D3_keine_Textwand'] = not any(len(x.split()) > 120 for x in paras)
    c['N1_einfache_Sprache'] = rd is not None and rd[0] <= 16 and rd[1] <= 8
    c['N3_Miniquiz'] = 'sk238-mq' in s
    c['Q2_keine_Systemsprache'] = not DEV.search(t)
    c['Q3_Rechtschreibung'] = not UMLAUT.search(t) and 'ß' not in t
    return c, rd
for p in sorted((S / 'schule-fuers-leben').glob('*/*/index.html')):
    s = p.read_text(); hs = heads(s)
    if not has(hs, 'Das Wichtigste', 'Häufige Fehler'): continue
    c, rd = common(p, s)
    c['P1_Einstieg'] = has(hs, 'Worauf es ankommt', 'Wozu', 'Erklärung')
    c['P3_Beispiel'] = has(hs, 'Beispiel')
    c['P4_Denkfehler'] = has(hs, 'Denkfehler', 'Häufige Fehler')
    c['P7_Schritte'] = has(hs, 'So gehst du vor', 'Schritt für Schritt')
    c['N2_Zusammenfassung'] = has(hs, 'Das Wichtigste', 'Häufige Fehler')
    c['L1_Quellen'] = has(hs, 'Quellen')
    res.append({'path': str(p.parent.relative_to(S)), 'area': 'Schule fürs Leben', 'checks': c, 'readability': rd})
for p in sorted((S / 'sprachen').glob('*/*/index.html')):
    if p.parent.name == 'wortschatz' or p.parent.parent.name == 'pruefungen': continue  # tool pages (trainer, exam guides), not lessons
    s = p.read_text()
    if 'noindex' in s[:1500]: continue
    hs = heads(s); c, rd = common(p, s)
    c['N1_einfache_Sprache'] = True  # target-language text; German explanations are one-liners
    c['P1_Woerter'] = has(hs, 'Wörter für diese Situation')
    c['P3_Saetze_im_Zusammenhang'] = has(hs, 'Vier Sätze')
    c['P7_Form_selbst_finden'] = has(hs, 'Die Form selbst finden')
    c['N4_Sprechen'] = has(hs, 'Im Gespräch', 'ohne Vorlage')
    res.append({'path': str(p.parent.relative_to(S)), 'area': 'Sprachen', 'checks': c, 'readability': rd})
json.dump(res, open('/tmp/audit_more.json', 'w'), ensure_ascii=False)
for area in ('Schule fürs Leben', 'Sprachen'):
    rs = [r for r in res if r['area'] == area]; f = collections.Counter()
    for r in rs:
        for k, v in r['checks'].items():
            if not v: f[k] += 1
    print(area, len(rs), 'pages; all checks passed:', sum(1 for r in rs if all(r['checks'].values())), dict(f))
