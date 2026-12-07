# Stoffknacker SEO gate: checks every instruction from the SEO briefs against the built site (no network)
import re, sys, json, collections, html as H
from pathlib import Path
from urllib.parse import urljoin, urlparse
S = Path(sys.argv[1] if len(sys.argv) > 1 else '.'); BASE = 'https://stoffknacker.com/'
R = collections.OrderedDict(); details = {}
def ok(name, cond, info=''): R[name] = (bool(cond), info)
def text(x): return H.unescape(re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', x))).strip()
# --- sitemaps
idx = (S / 'sitemap.xml').read_text()
children = re.findall(r'<loc>(.*?)</loc>', idx)
urls = {}
for c in children:
    f = S / urlparse(c).path.lstrip('/'); x = f.read_text()
    for m in re.finditer(r'<url><loc>(.*?)</loc>(?:<lastmod>(.*?)</lastmod>)?', x): urls[m.group(1)] = m.group(2)
robots = (S / 'robots.txt').read_text()
ok('robots.txt erlaubt Crawling und nennt die Sitemap', 'Allow: /' in robots and 'Sitemap: https://stoffknacker.com/sitemap.xml' in robots and not re.search(r'User-agent: \*\s*\nDisallow: /\s*\n', robots))
ok('Sitemap-Index mit Teil-Sitemaps an der Wurzel', idx.startswith('<?xml') and 'sitemapindex' in idx and len(children) >= 2, f'{len(children)} Teil-Sitemaps')
# --- pages
def path_of(u):
    p = urlparse(u).path; f = S / p.lstrip('/')
    return f / 'index.html' if p.endswith('/') else f
pages = {}
for p in S.rglob('*.html'):
    if '/assets/' in str(p) or '/tools/' in str(p) or p.name == '404.html': continue
    rel = '/' + str(p.relative_to(S)).replace('index.html', '')
    pages[BASE.rstrip('/') + rel] = p
indexable = {}; dup_canon = []
for u, p in pages.items():
    s = p.read_text()[:20000]
    cc = re.findall(r'<link (?:rel="canonical" href="([^"]+)"|href="([^"]+)" rel="canonical")', s); cc = [a or b for a, b in cc]
    if cc and cc[0] != u: dup_canon.append(u); continue
    if re.search(r'<meta (?:name="robots" content="[^"]*noindex|content="[^"]*noindex[^"]*" name="robots")', s): continue
    indexable[u] = p
missing_in_sitemap = sorted(set(indexable) - set(urls)); not_indexable = sorted(u for u in urls if u not in indexable)
ok('Jede indexierbare Seite steht in der Sitemap', not missing_in_sitemap, f'{len(indexable)} indexierbare Seiten; fehlend: {missing_in_sitemap[:5]}')
ok('Sitemap enthält nur existierende, indexierbare Seiten', not not_indexable, f'{len(urls)} URLs; Problemfälle: {not_indexable[:5]}')
ok('Doppelte Seiten verweisen per Canonical auf das Original und stehen nicht in der Sitemap', not (set(dup_canon) & set(urls)), f'{len(dup_canon)} Weiterleitungs-Seiten')
titles = collections.Counter(); descs = collections.Counter(); bad = collections.defaultdict(list); depth_links = {}
for u, p in indexable.items():
    s = p.read_text()
    t = re.search(r'<title>(.*?)</title>', s, re.S); t = text(t.group(1)) if t else ''
    d = re.search(r'<meta (?:name="description" content="([^"]*)"|content="([^"]*)" name="description")', s); d = H.unescape(d.group(1) or d.group(2)) if d else ''
    c = re.findall(r'<link (?:rel="canonical" href="([^"]+)"|href="([^"]+)" rel="canonical")', s); c = [a or b for a, b in c]
    h1 = len(re.findall(r'<h1[\s>]', s))
    titles[t] += 1; descs[d] += 1
    if not t or len(t) > 70: bad['Titel fehlt oder länger als 70 Zeichen'].append((u, len(t)))
    if not (50 <= len(d) <= 170): bad['Beschreibung fehlt oder nicht 50–170 Zeichen'].append((u, len(d)))
    if c != [u]: bad['Canonical fehlt oder zeigt nicht auf sich selbst'].append((u, c))
    if h1 != 1: bad['Nicht genau eine H1'].append((u, h1))
    if 'lang="de' not in s[:300]: bad['Sprache fehlt'].append(u)
    if '/lernen/' in u and u.count('/') >= 6:
        if '"BreadcrumbList"' not in s: bad['Kapitelseite ohne BreadcrumbList'].append(u)
        body = re.sub(r'<script.*?</script>|<style.*?</style>', '', s, flags=re.S)
        if len(text(body).split()) < 400: bad['Kapitelseite mit weniger als 400 Wörtern im HTML'].append(u)
        if 'Interaktiv lernen' not in s: bad['Kapitelseite ohne «Interaktiv lernen»'].append(u)
    if 'og:title' not in s or ('og:description' not in s and 'twitter:description' not in s): bad['Open-Graph-Angaben fehlen'].append(u)
    for js in re.findall(r'<script type="application/ld\+json">(.*?)</script>', s, re.S):
        try: json.loads(js)
        except Exception: bad['Strukturierte Daten ungültig'].append(u)
    for img in re.findall(r'<img\b[^>]*>', s):
        if 'alt=' not in img: bad['Bild ohne alt-Text'].append(u); break
    depth_links[u] = s
dup_t = [t for t, n in titles.items() if n > 1]; dup_d = [d for d, n in descs.items() if n > 1]
ok('Titel einzigartig', not dup_t, f'{len(titles)} Titel; doppelt: {dup_t[:3]}')
ok('Beschreibungen einzigartig', not dup_d, f'doppelt: {[x[:60] for x in dup_d[:3]]}')
for k in ['Titel fehlt oder länger als 70 Zeichen', 'Beschreibung fehlt oder nicht 50–170 Zeichen', 'Canonical fehlt oder zeigt nicht auf sich selbst', 'Nicht genau eine H1', 'Sprache fehlt', 'Kapitelseite ohne BreadcrumbList', 'Kapitelseite mit weniger als 400 Wörtern im HTML', 'Kapitelseite ohne «Interaktiv lernen»', 'Open-Graph-Angaben fehlen', 'Strukturierte Daten ungültig', 'Bild ohne alt-Text']:
    ok(k.replace('fehlt', 'fehlt nie').join(['', '']) if False else 'Keine Seite: ' + k, not bad[k], f'{len(bad[k])} Fälle {bad[k][:3]}')
# --- crawl from home with HTML links only
seen = {BASE: 0}; q = [BASE]; broken = set()
while q:
    u = q.pop(0); p = pages.get(u)
    if not p: continue
    s = p.read_text()
    for h in re.findall(r'<a\b[^>]*href="([^"#?]+)[^"]*"', s):
        v = urljoin(u, h)
        if not v.startswith(BASE): continue
        v = v.split('#')[0]
        tgt = path_of(v)
        if v.endswith('/') or v.endswith('.html'):
            if not tgt.exists(): broken.add((u, v)); continue
            if v not in seen: seen[v] = seen[u] + 1; q.append(v)
        else:
            if not (S / urlparse(v).path.lstrip('/')).exists(): broken.add((u, v))
orph = [u for u in urls if u not in seen]
deep = [u for u in urls if seen.get(u, 0) > 4]
ok('Jede Sitemap-Seite ist von der Startseite über normale Links erreichbar', not orph, f'{len(seen)} Seiten gefunden; verwaist: {orph[:5]}')
ok('Linktiefe höchstens 4 Klicks', not deep, f'tiefer als 4: {len(deep)} {deep[:3]}')
ok('Keine defekten internen Links', not broken, f'{len(broken)} {sorted(broken)[:5]}')
home = (S / 'index.html').read_text()
ok('Startseite verlinkt «Alle Lernkapitel» sichtbar', re.search(r'<a [^>]*href="[^"]*lernen/"[^>]*>[^<]*Lernkapitel', home) is not None)
ok('404-Seite vorhanden (echter 404 für falsche Adressen)', (S / '404.html').exists())
ok('IndexNow-Schlüsseldatei vorhanden', any(re.fullmatch(r'[0-9a-f]{32}\.txt', f.name) for f in S.iterdir()))
sw = (S / 'sw.js').read_text()
ok('Service Worker speichert Kapitelseiten nicht vorab', '/lernen/' not in re.search(r'const SHELL=(\[.*?\]);', sw, re.S).group(1))
lm = [v for v in urls.values() if v]; ok('lastmod gesetzt und gültig', all(re.fullmatch(r'\d{4}-\d{2}-\d{2}', v) for v in lm), f'{len(lm)} von {len(urls)} mit lastmod')
fails = [k for k, (v, _) in R.items() if not v]
json.dump({k: {'ok': v, 'info': i} for k, (v, i) in R.items()}, open(sys.argv[2] if len(sys.argv) > 2 else '/tmp/seo_report.json', 'w'), ensure_ascii=False, indent=1)
for k, (v, i) in R.items(): print(('PASS ' if v else 'FAIL ') + k + ('' if v else '  -> ' + str(i)[:300]))
print('SEO checks:', len(R) - len(fails), 'of', len(R), 'pass')
sys.exit(1 if fails else 0)
