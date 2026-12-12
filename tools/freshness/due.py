"""Which sources are due today? Reads sources.json and state.json (last check per URL), prints up to N due
sources, facts first and oldest first. Run: python3 due.py <site> [N]"""
import json,sys,datetime,os
S=sys.argv[1] if len(sys.argv)>1 else '.';N=int(sys.argv[2]) if len(sys.argv)>2 else 25
R=json.load(open(S+'/tools/freshness/sources.json',encoding='utf-8'))['sources']
st=S+'/tools/freshness/state.json';state=json.load(open(st,encoding='utf-8')) if os.path.exists(st) else {}
today=datetime.date.today()
def age(x):
    d=state.get(x['url'],{}).get('checked');return (today-datetime.date.fromisoformat(d)).days if d else 10**6
due=[x for x in R if age(x)>=x['every_days']]
due.sort(key=lambda x:(x['kind']!='fact',-age(x)))
print(json.dumps([{'url':x['url'],'kind':x['kind'],'what':x['what'],'expect':x['expect'],'pages':x['pages'][:3]} for x in due[:N]],ensure_ascii=False,indent=1))
print('due today:',min(N,len(due)),'of',len(due),'overdue; registry',len(R),file=sys.stderr)
