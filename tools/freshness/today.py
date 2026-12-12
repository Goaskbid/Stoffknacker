"""Today's slice without any saved state: every fact once in 30 days, every other source once in 28 days
(rotation by day of the year). Run: python3 today.py <site> [YYYY-MM-DD]"""
import json,sys,datetime
S=sys.argv[1] if len(sys.argv)>1 else '.'
d=datetime.date.fromisoformat(sys.argv[2]) if len(sys.argv)>2 else datetime.date.today();k=d.toordinal()
R=json.load(open(S+'/tools/freshness/sources.json',encoding='utf-8'))['sources']
F=[x for x in R if x['kind']=='fact'];O=[x for x in R if x['kind']!='fact']
pick=[x for i,x in enumerate(F) if i%30==k%30]+[x for i,x in enumerate(O) if i%28==k%28]
print(json.dumps([{'url':x['url'],'kind':x['kind'],'what':x['what'],'expect':x['expect'],'pages':x['pages'][:3]} for x in pick],ensure_ascii=False,indent=1))
print('today',d,len(pick),'sources (facts',sum(1 for x in pick if x['kind']=='fact'),')',file=sys.stderr)
