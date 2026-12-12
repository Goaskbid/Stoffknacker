"""Checks due sources over the internet (for a machine or CI with open internet access): HTTP status, final URL,
whether expected facts (e.g. a price) still appear, and a text hash to see if the page changed. Updates
state.json and writes report.json. Run: python3 check_sources.py <site> [N]. Never edits site content."""
import json,sys,os,re,hashlib,datetime,urllib.request,subprocess
S=sys.argv[1] if len(sys.argv)>1 else '.';N=sys.argv[2] if len(sys.argv)>2 else '25'
here=os.path.dirname(os.path.abspath(__file__))
due=json.loads(subprocess.run([sys.executable,here+'/due.py',S,N],capture_output=True,text=True).stdout)
st=S+'/tools/freshness/state.json';state=json.load(open(st,encoding='utf-8')) if os.path.exists(st) else {}
rep=[];today=datetime.date.today().isoformat()
for x in due:
    r={'url':x['url'],'kind':x['kind'],'checked':today}
    try:
        q=urllib.request.Request(x['url'],headers={'User-Agent':'Stoffknacker-Quellenpruefung/1.0 (+https://stoffknacker.com/fakten/)'})
        with urllib.request.urlopen(q,timeout=25) as h:
            body=h.read(3_000_000).decode('utf-8','ignore');r['status']=h.status;r['final']=h.geturl()
        text=re.sub(r'\s+',' ',re.sub(r'<[^>]+>',' ',body))
        r['hash']=hashlib.sha256(text.encode()).hexdigest()[:16]
        prev=state.get(x['url'],{}).get('hash');r['changed']=bool(prev and prev!=r['hash'])
        miss=[e for e in x.get('expect',[]) if not any(n in text for n in re.findall(r'\d+[.,]?\d*',e)[:1])]
        r['expect_missing']=miss
    except Exception as e:
        r['status']=getattr(e,'code',0) or 0;r['error']=str(e)[:200]
    fails=state.get(x['url'],{}).get('fails',0)
    r['fails']=0 if r.get('status')==200 else fails+1
    r['needs_new_source']=r['fails']>=3 or r.get('status') in (404,410)
    state[x['url']]={k:r.get(k) for k in ('checked','status','hash','fails','final')}
    rep.append(r)
json.dump(state,open(st,'w',encoding='utf-8'),indent=1)
json.dump({'date':today,'checked':rep},open(S+'/tools/freshness/report.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
bad=[r for r in rep if r.get('needs_new_source') or r.get('changed') or r.get('expect_missing')]
print('checked',len(rep),'| attention',len(bad))
for r in bad:print('-',r['url'],'status',r.get('status'),'changed' if r.get('changed') else '','missing '+str(r.get('expect_missing')) if r.get('expect_missing') else '','NEW SOURCE NEEDED' if r.get('needs_new_source') else '')
