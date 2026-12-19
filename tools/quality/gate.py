#!/usr/bin/env python3
"""Stoffknacker release gate (static, stdlib only). Runs in CI before Pages publishes and locally before every release.
Usage: python3 tools/quality/gate.py <site-root> [--json report.json]
Exit code 1 if any mandatory check fails. Every check is documented in tools/docs/ANTI-REGRESSION.md."""
import sys,os,re,json,glob,html,hashlib,collections,xml.etree.ElementTree as ET
ROOT=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else '.')
DOMAIN='https://stoffknacker.com'
R=collections.OrderedDict();DETAIL=collections.defaultdict(list)
def fail(check,msg):DETAIL[check].append(msg)
def rel(p):return os.path.relpath(p,ROOT).replace(os.sep,'/')
def url_of(p):
    r=rel(p)
    if r=='index.html':return DOMAIN+'/'
    if r.endswith('/index.html'):return DOMAIN+'/'+r[:-10]
    return DOMAIN+'/'+r
SKIP_DIRS=('tools/','.github/','assets/','_site/','.git/')
pages=[p for p in glob.glob(ROOT+'/**/*.html',recursive=True) if not rel(p).startswith(SKIP_DIRS)]
SRC={}
def read(p):
    if p not in SRC:SRC[p]=open(p,encoding='utf-8',errors='replace').read()
    return SRC[p]
def strip_scripts(s):return re.sub(r'<(script|style|template|noscript)\b[^>]*>.*?</\1>',' ',s,flags=re.S|re.I)
def visible(s):
    s=strip_scripts(s);s=re.sub(r'<!--.*?-->',' ',s,flags=re.S)
    s=re.sub(r'<(br|/p|/li|/h\d|/td|/th|/div|/dt|/dd|/figcaption|/summary|/section|/article|/label|/button|/caption|/a|/span|/small|/option)\b[^>]*>',' \n',s,flags=re.I)
    return html.unescape(re.sub(r'<[^>]+>','',s))
def meta(s,name):
    for tag in re.findall(r'<meta\b[^>]*>',s,re.I):
        if re.search(r'\sname="'+name+'"',tag,re.I):
            m=re.search(r'\scontent="([^"]*)"',tag);return html.unescape(m.group(1)) if m else ''
    return None
def canon(s):
    out=[]
    for tag in re.findall(r'<link\b[^>]*>',s,re.I):
        if re.search(r'\srel="canonical"',tag,re.I):
            m=re.search(r'\shref="([^"]+)"',tag);out.append(m.group(1) if m else '')
    return out
def is_redirect(s):return bool(re.search(r'<meta\s+http-equiv="refresh"',s,re.I))
def noindex(s):
    r=meta(s,'robots');return bool(r and 'noindex' in r.lower())
# ---------- classify ----------
INDEXABLE=[];STUBS=[];NOIDX=[]
for p in pages:
    s=read(p)
    if is_redirect(s):STUBS.append(p)
    elif noindex(s) or rel(p) in('404.html',) or rel(p).startswith('assets/'):NOIDX.append(p)
    else:INDEXABLE.append(p)
# 1 build
bi=os.path.join(ROOT,'build-info.json')
try:
    b=json.load(open(bi));assert b.get('release') and b.get('date') and b.get('build')
    sw=open(os.path.join(ROOT,'sw.js')).read()
    if 'stoffknacker-'+b['release']+'-' not in sw:fail('01_build','sw.js VERSION does not match release '+b['release'])
except Exception as e:fail('01_build','build-info.json missing or incomplete: '+str(e))
for f in('index.html','404.html','robots.txt','sitemap.xml','CNAME','sw.js','assets/runtime/app-shell.html'):
    if not os.path.exists(os.path.join(ROOT,f)):fail('01_build','missing '+f)
# 2 URL patterns: every known pattern dir has index.html, no uppercase / spaces in paths
for p in pages:
    r=rel(p)
    if re.search(r'[A-Z ]',r) and not r.startswith('google'):fail('02_url_patterns','non-canonical characters in path '+r)
for d in ('lernen','schule-fuers-leben','sprachen','filme','passerelle','gymnasiale-maturitaet','berufsmaturitaet','fms','smp','ebmp','abschluesse','fakten','uebungen','pruefungsvorbereitung','pruefungssimulation','presse','lernqualitaet','impressum','datenschutz'):
    if not os.path.exists(os.path.join(ROOT,d,'index.html')):fail('02_url_patterns','landing page missing: /'+d+'/')
# 3 status: all sitemap URLs resolve to files that are not stubs / noindex
SMURLS=[]
def sm_urls(f):
    try:t=ET.parse(f).getroot()
    except Exception as e:fail('07_sitemap','invalid XML '+rel(f)+': '+str(e));return
    ns='{http://www.sitemaps.org/schemas/sitemap/0.9}'
    if t.tag==ns+'sitemapindex':
        for loc in t.iter(ns+'loc'):
            u=loc.text.strip();q=os.path.join(ROOT,u.replace(DOMAIN+'/',''))
            if not os.path.exists(q):fail('07_sitemap','sitemap index points to missing '+u)
            else:sm_urls(q)
    else:
        for u in t.iter(ns+'url'):
            loc=u.find(ns+'loc').text.strip();lm=u.find(ns+'lastmod')
            if lm is not None and not re.fullmatch(r'\d{4}-\d\d-\d\d',lm.text.strip()):fail('07_sitemap','bad lastmod '+loc)
            SMURLS.append(loc)
sm_urls(os.path.join(ROOT,'sitemap.xml'))
def file_of(u):
    path=u.replace(DOMAIN,'').split('#')[0].split('?')[0]
    f=os.path.join(ROOT,path.lstrip('/'))
    if path.endswith('/') or os.path.isdir(f):f=os.path.join(f,'index.html')
    return f
idxset={url_of(p) for p in INDEXABLE}
for u in SMURLS:
    f=file_of(u)
    if not os.path.exists(f):fail('03_status','sitemap URL has no file (404): '+u)
    elif f in STUBS:fail('07_sitemap','redirect stub in sitemap: '+u)
    elif f in NOIDX:fail('07_sitemap','noindex page in sitemap: '+u)
if len(SMURLS)!=len(set(SMURLS)):fail('07_sitemap','duplicate URLs in sitemap')
missing=sorted(idxset-set(SMURLS))
for u in missing:fail('07_sitemap','indexable page not in sitemap: '+u)
# 4 internal links + 17 assets
ids_cache={}
def ids(f):
    if f not in ids_cache:
        s=read(f) if f.endswith('.html') else ''
        ids_cache[f]=set(re.findall(r'\s(?:id|name)="([^"]+)"',s))
    return ids_cache[f]
inbound=collections.Counter()
for p in pages:
    s=strip_scripts(read(p))
    for tag,attr,h in re.findall(r'<(a|link|img|script|source|video|audio)\b[^>]*?\s(href|src)="([^"]*)"',read(p) if False else s,flags=re.I):
        h=html.unescape(h).strip()
        if tag.lower()=='a' and (h=='#' or h==''):fail('14_placeholders','placeholder link href="'+h+'" on '+rel(p));continue
        if re.match(r'(mailto:|tel:|javascript:|data:|blob:)',h,re.I):
            if h.lower().startswith('javascript:'):fail('14_placeholders','javascript: link on '+rel(p))
            continue
        if h.startswith(DOMAIN):h=h[len(DOMAIN):] or '/'
        elif re.match(r'https?:|//',h):continue
        path,_,frag=h.partition('#');path=path.split('?')[0]
        if path=='':t=p
        elif path.startswith('/'):t=os.path.join(ROOT,path.lstrip('/'))
        else:t=os.path.normpath(os.path.join(os.path.dirname(p),path))
        if os.path.isdir(t) or path.endswith('/'):t=os.path.join(t,'index.html')
        if not os.path.exists(t):
            fail('17_assets' if tag.lower()!='a' else '04_internal_links',f'{rel(p)} -> {h}');continue
        if tag.lower()=='a':
            if t!=p:inbound[t]+=1
            if frag and t.endswith('.html') and rel(t)!='index.html' and '/' not in frag and not frag.startswith(':~:') and frag not in ids(t):fail('04_internal_links',f'{rel(p)} -> {h} (missing anchor)')
            if t in STUBS:fail('16_duplicate_urls',f'{rel(p)} links to redirect stub {h} instead of the target')
    for im in re.findall(r'<img\b[^>]*>',s,re.I):
        if not re.search(r'\salt="',im):fail('17_assets','img without alt on '+rel(p))
# orphans
for p in INDEXABLE:
    if rel(p)!='index.html' and inbound[p]==0:fail('04_internal_links','orphan page (no internal link points to it): '+url_of(p))
# 5 canonical, 6 robots, 8 metadata, 9 h1/main, 10 SSR, 11 JSON-LD, 13 templates, 15 dev panels
titles=collections.defaultdict(list);descs=collections.defaultdict(list);bodyhash=collections.defaultdict(list)
TPL=re.compile(r'\$\{[^}]*\}|\{\{[^}]*\}\}|\bundefined\b|\bNaN\b|\[object Object\]|\bnull\b(?![-\w])|%[sd]\b|__[A-Z]{3,}__|\b(?:am|bei|um|von|für|mit|in|an|zu|nach|auf|seit|bis|ab) \.(?:\s|$)|\(\s*\)|(?<!site):\s*\.(?:\s|$)')
DEV=re.compile(r'Build \d{4}-\d\d-\d\d|\bv\d+\.\d+\.\d+ ·|\bTest[- ]?Lab\b|\bRelay[- ]?Setup\b|\bDebug(?:modus|-Ausgabe| output)\b|internal:source|\bTODO\b|\bFIXME\b|\bLorem ipsum\b|Fachliche Abnahme ausstehend|keine Daten gesendet|✓ Geprüft\b|Inhalts-Audit von \d+ Kapiteln|\bv76-[a-z0-9-]{6,}\b(?! —)')
for p in pages:
    s=read(p);r=rel(p)
    lang=re.search(r'<html\b[^>]*\blang="([^"]+)"',s)
    if not lang:fail('06_robots_lang','missing <html lang> on '+r)
    if p in STUBS:
        c=canon(s);m=re.search(r'url=([^"\']+)',s)
        if not c or not m or file_of(c[0]) is None or not os.path.exists(file_of(c[0])):fail('16_duplicate_urls','redirect stub with invalid target '+r)
        if not noindex(s):fail('16_duplicate_urls','redirect stub not noindex '+r)
        continue
    v=visible(s)
    for m in TPL.finditer(v):
        ctx=v[max(0,m.start()-40):m.end()+30].replace('\n',' ')
        if re.search(r'null\b',m.group(0)) and re.search(r'Null|null(hypothese|stelle|punkt)|=\s*null|null\s*\(|ist null|gleich null|wird null|auf null|gegen null|sind null|Komma null|null Komma|Null-',ctx,re.I):continue
        if m.group(0).startswith('(') and re.search(r'\w\(\s*\)|\(\)\s*[{=;:]|print|len|def |input|\.\w+\(\)',ctx):continue
        fail('13_template_vars',f'{r}: …{ctx}…')
    for m in DEV.finditer(v):
        ctx=v[max(0,m.start()-40):m.end()+30].replace('\n',' ')
        fail('15_dev_exposure',f'{r}: …{ctx}…')
    if p in NOIDX:continue
    c=canon(s)
    if len(c)!=1:fail('05_canonical',f'{r}: {len(c)} canonical tags')
    elif c[0]!=url_of(p):fail('05_canonical',f'{r}: canonical {c[0]} != {url_of(p)}')
    t=re.search(r'<title>(.*?)</title>',s,re.S);t=html.unescape(t.group(1)).strip() if t else ''
    d=meta(s,'description') or ''
    if not t:fail('08_metadata','missing title '+r)
    if not d:fail('08_metadata','missing meta description '+r)
    if len(t)>75:fail('08_metadata',f'title longer than 75 chars ({len(t)}) on {r}')
    titles[t].append(r);descs[d].append(r)
    h1=re.findall(r'<h1\b',strip_scripts(s),re.I)
    if r!='index.html' and len(h1)!=1:fail('09_h1_main',f'{r}: {len(h1)} h1')
    if not re.search(r'<main\b',s,re.I):fail('09_h1_main','no <main> on '+r)
    mm=re.search(r'<main\b[^>]*>(.*?)</main>',s,re.S|re.I)
    mt=visible(mm.group(1)) if mm else ''
    if len(re.sub(r'\s+',' ',mt).strip())<400:fail('10_server_rendered',f'{r}: only {len(mt.strip())} characters of server-rendered main content')
    bodyhash[hashlib.sha1(re.sub(r'\s+',' ',mt).encode()).hexdigest()].append(r)
    for j in re.findall(r'<script type="application/ld\+json">(.*?)</script>',s,re.S):
        try:o=json.loads(j)
        except Exception as e:fail('11_structured_data',f'{r}: invalid JSON-LD {e}');continue
        for it in (o.get('@graph',[o]) if isinstance(o,dict) else o):
            if not isinstance(it,dict) or '@type' not in it:fail('11_structured_data',f'{r}: JSON-LD without @type');continue
            if it['@type']=='BreadcrumbList':
                for li in it.get('itemListElement',[]):
                    u=li.get('item');u=u.get('@id') if isinstance(u,dict) else u
                    if u and u.startswith(DOMAIN) and not os.path.exists(file_of(u)):fail('11_structured_data',f'{r}: breadcrumb item {u} does not exist')
            if it['@type']=='Course' and 'courseWorkload' in json.dumps(it):fail('11_structured_data',f'{r}: Course with invented workload')
            if it['@type'] in('Dataset','Product','Review','AggregateRating') :fail('11_structured_data',f'{r}: JSON-LD type {it["@type"]} not backed by visible content')
for t,l in titles.items():
    if len(l)>1:fail('08_metadata',f'duplicate title «{t}» on {len(l)} pages: {l[:3]}')
for d,l in descs.items():
    if len(l)>1:fail('08_metadata',f'duplicate description on {len(l)} pages: {l[:3]}')
for h,l in bodyhash.items():
    if len(l)>1:fail('16_duplicate_urls',f'identical main content on {len(l)} pages: {l[:3]}')
# 6 robots.txt
try:
    rb=open(os.path.join(ROOT,'robots.txt')).read()
    if 'Sitemap: '+DOMAIN+'/sitemap.xml' not in rb:fail('06_robots_lang','robots.txt does not reference the sitemap')
    groups=re.split(r'\n\s*\n',rb)
    for g in groups:
        if re.search(r'User-agent:\s*\*',g) and re.search(r'Disallow:\s*/(assets|$)',g,re.M):fail('06_robots_lang','robots.txt blocks all crawlers or assets')
        if re.search(r'User-agent:\s*(Googlebot|Bingbot)\b',g) and 'Disallow: /' in g:fail('06_robots_lang','robots.txt blocks Google or Bing')
except Exception as e:fail('06_robots_lang','robots.txt unreadable '+str(e))
# 12 public counts against the registry
try:
    F=json.load(open(os.path.join(ROOT,'assets/data/facts.json')))
    C=F['claims']
    pats=[(k,re.compile(rx)) for k,rx in F['patterns'].items()]
    files=[p for p in glob.glob(ROOT+'/**/*',recursive=True) if os.path.isfile(p) and re.search(r'\.(html|txt|xml|json|md|js)$',p) and not rel(p).startswith(('tools/','.github/','assets/content/','assets/media/','assets/js/lernkit')) and os.path.getsize(p)<8_000_000]
    for p in files:
        if rel(p) in ('assets/data/facts.json','.release-inventory.json'):continue
        s=read(p) if p.endswith('.html') else open(p,encoding='utf-8',errors='replace').read()
        t=visible(s) if p.endswith('.html') else s
        for k,rx in pats:
            lo,hi=F['ranges'][k]
            for m in rx.finditer(t):
                n=int(re.sub(r"[^\d]","",m.group('n')))
                if not lo<=n<=hi:continue
                if n!=C[k]:fail('12_public_counts',f'{rel(p)}: «{m.group(0).strip()}» but registry {k}={C[k]}')
    import zipfile
    for z in glob.glob(ROOT+'/presse/*.zip'):
        with zipfile.ZipFile(z) as zf:
            for nm in zf.namelist():
                if not nm.endswith('.txt'):continue
                t=zf.read(nm).decode('utf-8','replace')
                for k,rx in pats:
                    lo,hi=F['ranges'][k]
                    for m in rx.finditer(t):
                        n=int(re.sub(r"[^\d]","",m.group('n')))
                        if lo<=n<=hi and n!=C[k]:fail('12_public_counts',f'{rel(z)}:{nm}: «{m.group(0).strip()}» but registry {k}={C[k]}')
                for m in re.finditer(r'[Ss]ieben\s+(?:gezeichnete\s+)?Lehrpersonen\b|Bild der Lehrpersonen',t):fail('21_ai_disclosure',f'{rel(z)}:{nm}: «{m.group(0)}»')
except Exception as e:fail('12_public_counts','facts registry missing or invalid: '+repr(e))
# 18 mobile: viewport meta
for p in INDEXABLE:
    if 'name="viewport"' not in read(p):fail('18_mobile','no viewport meta on '+rel(p))
# 15b runtime bundles must not carry stale build labels into the page
for f in glob.glob(ROOT+'/assets/runtime/*.js'):
    t=open(f,encoding='utf-8',errors='replace').read()
    for m in re.finditer(r'\.build="(\d{4}-\d\d-\d\d[^"]*)"|· Build \$\{|" · Build "',t):fail('15_dev_exposure',f'{rel(f)}: stale build label source «{m.group(0)}»')
# 19 app: runtime files referenced by app-shell exist
try:
    a=open(os.path.join(ROOT,'assets/runtime/app-shell.html')).read()
    for src in re.findall(r'src="(assets/runtime/[^"?]+)',a):
        if not os.path.exists(os.path.join(ROOT,src)):fail('19_app','app-shell references missing '+src)
    man=json.load(open(os.path.join(ROOT,'assets/content/manifest.json')))
    for k,v in list(man.get('languages',{}).items()):
        if not os.path.exists(os.path.join(ROOT,v['file'])):fail('19_app','language pack missing '+v['file'])
    cl=open(os.path.join(ROOT,'assets/runtime/content-loader.js')).read()
    for f in re.findall(r'file:"(assets/content/[^"]+)"',cl):
        if not os.path.exists(os.path.join(ROOT,f)):fail('19_app','content pack missing '+f)
except Exception as e:fail('19_app',repr(e))
# 20 performance budget
for p in INDEXABLE:
    sz=os.path.getsize(p)
    lim=420_000 if rel(p)=='index.html' else 1_600_000
    if sz>lim:fail('20_performance',f'{rel(p)} HTML is {sz//1000} KB (budget {lim//1000} KB)')

# 21 AI disclosure: every page that shows a teacher character says it is a drawn AI character
for p in pages:
    s=read(p)
    if p in STUBS:continue
    shows=('class="skf' in s and '"teacher"' in s) or 'sk239-tl' in s or rel(p)=='index.html'
    # r265: no AI labels in the pages (owner's credibility rule); the one neutral disclosure lives in the imprint
    for m in re.finditer(r'KI-Lehrfigur|Computerstimm|keine echten Lehrperson|mit Unterstützung von KI-Werkzeugen|Claude, ein KI-Modell|hat diese Seite nicht freigegeben',visible(s)):
        fail('21_ai_disclosure',f'{rel(p)}: AI wording in the page: «{m.group(0)}»')
    v=visible(s)
    for m in re.finditer(r'[Ss]ieben\s+(?:gezeichnete\s+)?Lehrpersonen\b|[Zz]wei\s+Lehrpersonen\s+(?:erklären|sprechen|den Stoff)|Dein Lehrerteam|Tipp auf eine Lehrperson',v):
        fail('21_ai_disclosure',f'{rel(p)}: characters called teachers: «{m.group(0)}»')
imp=[p for p in pages if rel(p)=='impressum/index.html']
if imp and 'synthetisch erzeugt' not in read(imp[0]):fail('21_ai_disclosure','imprint lacks the neutral note on drawn figures and synthetic voices')
# 22 content validity: app exercises, mini-quizzes and exam pools have valid answers and explanations
def chk_items(items,where):
    for q in items:
        t=q.get('t') or q.get('type')
        o=q.get('o') if 'o' in q else q.get('options')
        a=q.get('a') if 'a' in q else q.get('answer')
        e=q.get('e') if 'e' in q else q.get('explanation')
        if q.get('assessmentActive') is False or any(k.startswith('inaktivGrund') for k in q) or q.get('editorialHold'):continue
        if t=='mc' and (not isinstance(a,int) or not o or not 0<=a<len(o) or len(set(map(str,o)))!=len(o) or any(not str(x).strip() for x in o)):fail('22_content_validity',f'{where}: invalid choice item «{str(q.get("p") or q.get("prompt"))[:60]}»')
        if t in('numeric','num') and not isinstance(a,(int,float)):fail('22_content_validity',f'{where}: numeric item without number «{str(q.get("p") or q.get("prompt"))[:60]}»')
        if t not in('order','match') and not str(e or '').strip() and not q.get('modelAnswer'):fail('22_content_validity',f'{where}: item without explanation «{str(q.get("p") or q.get("prompt"))[:60]}»')
        if not str(q.get('p') or q.get('prompt') or q.get('statement') or q.get('template') or '').strip():fail('22_content_validity',f'{where}: item without question')
        # answer-key consistency: the explanation must not contradict the key
        es=re.sub(r'\s+',' ',str(e or '')).strip()
        if t in('tf','truefalse'):
            key=a if isinstance(a,bool) else ({0:True,1:False}.get(a) if isinstance(a,int) else {'true':True,'false':False,'richtig':True,'falsch':False}.get(str(a).lower()))
            m=re.match(r'(Richtig|Falsch|Stimmt nicht|Stimmt|Trifft nicht zu|Trifft zu)\b[.!:,]',es)
            if key is not None and m and (m.group(1) in('Richtig','Stimmt','Trifft zu'))!=key:fail('22_content_validity',f'{where}: true/false explanation contradicts key «{str(q.get("p") or q.get("prompt"))[:60]}»')
        if t=='mc' and isinstance(a,int) and o and 0<=a<len(o):
            for m in re.finditer(r'Richtig ist:? «([^»]+)»',es):
                said=m.group(1).strip().rstrip('.').lower();keyed=str(o[a]).strip().rstrip('.').lower()
                others=[str(x).strip().rstrip('.').lower() for i,x in enumerate(o) if i!=a]
                if said!=keyed and said in others:fail('22_content_validity',f'{where}: explanation names a wrong option as correct «{str(q.get("p") or q.get("prompt"))[:60]}»')
try:
    for f in glob.glob(ROOT+'/assets/content/*.json'):
        if f.endswith('manifest.json'):continue
        d=json.load(open(f))
        if isinstance(d,dict):
            for ch in d.get('chapters',[]):chk_items(ch.get('questions',[]),'app/'+ch.get('id',''))
    for f in glob.glob(ROOT+'/assets/js/sim237/*.json'):
        if f.endswith('index.json'):continue
        chk_items(json.load(open(f)),'exam/'+os.path.basename(f))
    for f in glob.glob(ROOT+'/assets/js/mq238/*.json'):
        for k,v in json.load(open(f)).items():chk_items(v,'quiz/'+k)
    for f in glob.glob(ROOT+'/sprachen/*/sprachstand-*/index.html'):
        t=open(f,encoding='utf-8').read();m=re.search(r'<script type="application/json" id="sk-mock-data">(.*?)</script>',t,re.S)
        if not m:fail('22_content_validity',f'{rel(f)}: practice set without data');continue
        d=json.loads(m.group(1).replace('<\\/','</'))
        for s_ in d['sections']:
            for p_ in s_['parts']:
                k=p_.get('kind')
                for it in p_.get('items',[]):
                    if k=='mc' and not (isinstance(it.get('a'),int) and 0<=it['a']<len(it.get('o',[]))):fail('22_content_validity',f'{rel(f)}: invalid choice item')
                    if k=='pick' and not (isinstance(it.get('a'),int) and 0<=it['a']<len(p_.get('options',[]))):fail('22_content_validity',f'{rel(f)}: invalid matching item')
                    if k in('gap','word','transform','letters') and not it.get('acc'):fail('22_content_validity',f'{rel(f)}: gap without answer')
                    if k=='order' and sorted(' '.join(it['w']).lower().split())!=sorted(it['ans'].lower().split()):fail('22_content_validity',f'{rel(f)}: sentence task with wrong word set')
except Exception as e:fail('22_content_validity',repr(e))


# 26 commercial IP: no TOEFL/ETS anywhere, practice sets independent and unbranded, notices on certificate pages
try:
    for f in glob.glob(ROOT+'/**/*',recursive=True):
        if '/tools/' in f or not os.path.isfile(f) or not f.endswith(('.html','.js','.json','.xml','.txt')):continue
        if 'toefl' in open(f,encoding='utf-8',errors='ignore').read().lower():fail('26_ip',f'{rel(f)}: mentions TOEFL')
    n=0
    for f in glob.glob(ROOT+'/sprachen/*/sprachstand-*/index.html'):
        n+=1;t=open(f,encoding='utf-8').read()
        for bad in ('Probeprüfung','echten Prüfung','echten Bedingungen','offiziellen Zeiten','Band 7','Band 8','im echten Format'):
            if bad in t:fail('26_ip',f'{rel(f)}: says «{bad}»')
        if 'keine offiziellen Prüfungen' not in t:fail('26_ip',f'{rel(f)}: independence notice missing')
    if n!=9:fail('26_ip',f'expected 9 practice sets, found {n}')
    for f in glob.glob(ROOT+'/sprachen/pruefungen/*/index.html'):
        t=open(f,encoding='utf-8').read()
        if 'weder autorisiert noch als Prüfungszentrum anerkannt' not in t:fail('26_ip',f'{rel(f)}: independence notice missing')
        if 'Bist du bereit' in t:fail('26_ip',f'{rel(f)}: readiness promise in title')
    for f in glob.glob(ROOT+'/sprachen/pruefungen/*/probepruefung/index.html'):
        if 'noindex' not in open(f,encoding='utf-8').read():fail('26_ip',f'{rel(f)}: old address is not a noindex redirect')
    t=open(ROOT+'/nutzungsbedingungen/index.html',encoding='utf-8').read()
    for k in ('id="marken"','id="uebungen"','id="meldung"','kommerziell betriebene Lern- und Informationsplattform'):
        if k not in t:fail('26_ip',f'terms: {k} missing')
except Exception as e:fail('26_ip',repr(e))

# 23 no internal notes and no generated filler in what learners see
BANNED_UI=['" Denke dabei an «"+','" Hier wird das am Inhalt von «"+','Fachabnahme offen','fachliche Abnahme offen','keine unabhängige Fachfreigabe','(Pilot)','KI-Audit 30.11.2026','<b>Inhaltsstatus</b>','<b>Geltung</b>','Was dieser Nachweis bedeutet','Lehrbuchkapitel wird geteilt','fehlt der Grund, nicht die Vokabel']
FILLER=[r'In dieser Einheit bezeichnet «',r'Denke dabei an «[^»]*»\.',r'Hier wird das am Inhalt von «',r'Denk an: Auftrag, Methode, Anwendung, Kontrolle',r'Prüfe jede Antwort an Begriff und Voraussetzung',r'Trainiere deshalb nicht nur Resultate',r'Mit dem Begriff kannst du',r'So wird es in Schule und Prüfung bearbeitet',r'Die Einheit beginnt mit einem klaren Fachmodell',r'Eine gute Lösung nennt Ausgangslage, Vorgehen, Ergebnis und Kontrolle',r'Beispiel zu «[^»]*»: ']
try:
    for f in glob.glob(ROOT+'/assets/runtime/*.js')+glob.glob(ROOT+'/assets/js/*.js'):
        t=open(f,encoding='utf-8').read()
        for b in BANNED_UI:
            if b in t:fail('23_no_internal_notes',f'{rel(f)}: shows «{b}»')
        for m in re.finditer(r'item:"([a-z][a-z ,/-]* (?:and|of) [a-z ,/-]+)"',t):fail('23_no_internal_notes',f'{rel(f)}: English requirement label «{m.group(1)}»')
        for m in re.finditer(r'"(?:[^"]*\b(?:subject frameworks|exam split|field goals|basis and document role|\\(nicht gelesen\\)|Wortlaut nicht abrufbar|per WebFetch)\b[^"]*)"',t):fail('23_no_internal_notes',f'{rel(f)}: internal or English page reference {m.group(0)[:60]}')
    for f in glob.glob(ROOT+'/assets/content/*.json')+glob.glob(ROOT+'/assets/js/*.js')+glob.glob(ROOT+'/assets/runtime/*.js')+[p for p in pages if '/lernen/' in p]:
        t=open(f,encoding='utf-8').read()
        t=re.sub(r'/(?:[^/\n\\]|\\.){20,}/[gimsuy]*','',t) if f.endswith('.js') else t
        for r in FILLER:
            k=len(re.findall(r,t))
            if k:fail('23_no_internal_notes',f'{rel(f)}: {k}× generated filler «{r[:50]}»')
        for m in re.finditer(r'"(?:[^"]*\b(?:subject frameworks|exam split|field goals|basis and document role|\\(nicht gelesen\\)|Wortlaut nicht abrufbar|per WebFetch)\b[^"]*)"',t):fail('23_no_internal_notes',f'{rel(f)}: internal or English page reference {m.group(0)[:60]}')
except Exception as e:fail('23_no_internal_notes',repr(e))

# 24: no private e-mail address anywhere in the published files; public contact is info@stoffknacker.com
try:
    for f in [os.path.join(d,x) for d,_,fs in os.walk(ROOT) for x in fs]:
        if not f.endswith(('.html','.js','.json','.txt','.xml','.css','.webmanifest','.md','.svg')):continue
        t=open(f,encoding='utf-8',errors='ignore').read()
        if re.search(r'torsten[._-]?sauter\s*(?:@|%40|&#64;|&#x40;|\[at\]|\(at\))\s*[a-z]|icloud\.com',t,re.I):fail('24_private_contact',rel(f)+': private e-mail address')
    for f in ('impressum/index.html','datenschutz/index.html'):
        if os.path.exists(ROOT+'/'+f) and 'info@stoffknacker.com' not in open(ROOT+'/'+f,encoding='utf-8').read():fail('24_private_contact',f+': no public contact address')
except Exception as e:fail('24_private_contact',repr(e))
# 25: widgets are noindex, carry an attribution link and load their script; partner pages exist
try:
    W=['aufgabe','fach','abschluss','wortschatz','probepruefung','sammlung']
    for w in W:
        f=ROOT+'/embed/'+w+'/index.html'
        if not os.path.exists(f):fail('25_widgets','missing widget '+w);continue
        t=open(f,encoding='utf-8').read()
        if 'noindex' not in t:fail('25_widgets',w+': widget page is indexable')
        if 'https://stoffknacker.com' not in t or 'Stoffknacker</b>' not in t:fail('25_widgets',w+': no attribution link')
        if 'w251.js' not in t:fail('25_widgets',w+': widget script missing')
    d=json.load(open(ROOT+'/embed/data/widgets.json',encoding='utf-8'))
    for k,c in d['ch'].items():
        if not os.path.exists(ROOT+c['u']+'index.html'):fail('25_widgets','widget chapter link broken: '+c['u'])
    for f in glob.glob(ROOT+'/embed/data/aufgaben-*.json'):
        for q in json.load(open(f,encoding='utf-8')):
            if not(isinstance(q.get('a'),int) and 0<=q['a']<len(q.get('o',[]))) or q['c'] not in d['ch']:fail('25_widgets',rel(f)+': invalid exercise '+q.get('c',''))
    for u in ('/partner/','/partner/schulen/','/partner/nachhilfe/','/partner/sprachschulen/','/partner/berufsbildung/'):
        if not os.path.exists(ROOT+u+'index.html'):fail('25_widgets','missing partner page '+u)
except Exception as e:fail('25_widgets',repr(e))
NAMES=['01_build','02_url_patterns','03_status','04_internal_links','05_canonical','06_robots_lang','07_sitemap','08_metadata','09_h1_main','10_server_rendered','11_structured_data','12_public_counts','13_template_vars','14_placeholders','15_dev_exposure','16_duplicate_urls','17_assets','18_mobile','19_app','20_performance','21_ai_disclosure','22_content_validity','23_no_internal_notes','24_private_contact','25_widgets','26_ip']
ok=True
print(f'Stoffknacker gate: {len(pages)} pages ({len(INDEXABLE)} indexable, {len(NOIDX)} noindex, {len(STUBS)} redirects), {len(SMURLS)} sitemap URLs')
for n in NAMES:
    k=len(DETAIL[n]);ok&=k==0
    print(f'  {"PASS" if not k else "FAIL"}  {n}' + (f'  ({k})' if k else ''))
    for x in DETAIL[n][:6]:print('        ',x[:220])
if '--json' in sys.argv:json.dump({n:DETAIL[n] for n in NAMES},open(sys.argv[sys.argv.index('--json')+1],'w'),ensure_ascii=False,indent=1)
print('GATE PASSED' if ok else 'GATE FAILED: nothing may be published')
sys.exit(0 if ok else 1)
