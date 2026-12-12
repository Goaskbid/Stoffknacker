"""Stoffknacker source registry. Collects every external source linked from the site's content, marks the
sources behind prices, dates and admission rules as 'fact' (checked every 30 days) and everything else as
'source' (checked every 365 days). Writes tools/freshness/sources.json. Run: python3 build_registry.py <site>"""
import re,glob,json,os,sys,collections
S=sys.argv[1] if len(sys.argv)>1 else '.'
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
SKIP=re.compile(r'(stoffknacker\.com|tixterex|nestlyzer|curvescout|dipmapper|schema\.org|creativecommons|openmoji|w3\.org)')
pages=collections.defaultdict(set)
for f in glob.glob(S+'/**/index.html',recursive=True):
    r=os.path.relpath(f,S)
    if r.startswith(('embed/','tools/')):continue
    t=open(f,encoding='utf-8').read();m=t[t.find('<main'):t.find('</main>')] if '<main' in t else t
    for u in set(re.findall(r'href="(https?://[^"#\s]+)"',m)):
        if not SKIP.search(u):pages[u.replace('&amp;','&')].add('/'+os.path.dirname(r).replace('\\','/')+('/' if os.path.dirname(r) else ''))
facts={}
try:
    from certs253 import CH,UNI,C
    for slug,d in CH.items():
        for u in d['feesrc']:facts.setdefault(u,{'what':[],'expect':[]})['what'].append('Kosten '+slug);facts[u]['expect'].append(d['fee'])
        for a,b,u in d['acc']:facts.setdefault(u,{'what':[],'expect':[]})['what'].append('Anerkennung '+slug)
    for a,b,u in UNI:facts.setdefault(u,{'what':[],'expect':[]})['what'].append('Regeln '+a)
    for c in C:facts.setdefault(c[11],{'what':[],'expect':[]})['what'].append('Format '+c[0])
except Exception as e:print('no certificate data',e)
out=[]
for u in sorted(set(pages)|set(facts)):
    f=facts.get(u)
    out.append({'url':u,'kind':'fact' if f else 'source','every_days':30 if f else 365,'pages':sorted(pages.get(u,[]))[:50],'page_count':len(pages.get(u,[])),
                'what':sorted(set(f['what'])) if f else [],'expect':sorted(set(f['expect'])) if f else []})
os.makedirs(S+'/tools/freshness',exist_ok=True)
json.dump({'generated':'build','sources':out},open(S+'/tools/freshness/sources.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
print('registry:',len(out),'sources,',sum(1 for x in out if x['kind']=='fact'),'facts')
