"""Stoffknacker ontology: object types, identifiers, links and sources, generated from the built site.
Writes tools/ontology/stoffknacker-ontology.json. Internal; not published. Run: python3 tools/ontology/build_ontology.py <site>"""
import json,glob,os,re,sys,collections
S=sys.argv[1] if len(sys.argv)>1 else '.'
O={'version':'1','generated_from':'built site','types':{},'objects':{},'links':{},'checks':{}}
# Qualifications and chapters from the chapter pages
QL={'Passerelle':'passerelle','Matura':'matura','BM':'bm','FMS':'fms','SMP':'smp','EBMP':'ebmp'}
ch={};subj=collections.Counter()
for p in glob.glob(S+'/lernen/*/*/index.html'):
    t=open(p,encoding='utf-8').read();m=re.search(r'data-ch="([^"]+)"',t)
    if not m:continue
    cid=m.group(1);s=p.split('/')[-3];subj[s]+=1
    exam=[];field=[]
    g=re.search(r'Gilt für</span>(.*?)</summary>',t,re.S)
    if g:
        for cls,lab in re.findall(r'<span class="dc dc-([pfe])">([^<]+)</span>',g.group(1)):
            if lab in QL:(field if cls=='f' else exam).append(QL[lab])
    exam=sorted(set(exam));field=sorted(set(field))
    ch[cid]={'subject':s,'url':'/'+os.path.relpath(os.path.dirname(p),S)+'/','exam_material_for':exam,'subject_in':field}
# Exercises and official-outcome evidence from content files
ex={};ev={};types=collections.Counter()
for f in glob.glob(S+'/assets/content/*.json'):
    try:d=json.load(open(f,encoding='utf-8'))
    except Exception:continue
    if not isinstance(d,dict):continue
    for c in d.get('chapters',[]) if isinstance(d.get('chapters'),list) else []:
        for i,q in enumerate(c.get('questions',[]) or []):
            k=q.get('id') or '%s#%d'%(c.get('id'),i)
            ex[k]={'chapter':c.get('id'),'type':q.get('type') or ('mc' if 'options' in q else 'other'),'active':q.get('assessmentActive',True) is not False};types[ex[k]['type']]+=1
    for k,e in ((d.get('finalMaps') or {}).get('EVIDENCE_V1217') or {}).items():
        if isinstance(e,dict):ev[k]={'official_outcome':e.get('officialOutcome'),'official_source':e.get('officialSourceId'),'questions':len(e.get('questionIds') or [])}
films=[]
try:
    fi=json.load(open(S+'/assets/film/app-index.json',encoding='utf-8'));films=list(fi) if isinstance(fi,(list,dict)) else []
except Exception:pass
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
try:
    from certs253 import C
    certs={c[0]:{'name':c[1],'language':c[2],'level':c[3],'duration':c[4],'result':c[5],'validity':c[6],'format':c[7],'mock_exam':bool(c[8]),'source':c[11]} for c in C}
except Exception:certs={}
O['types']={
 'Qualification':{'id':'slug','count':len(QL),'links':['has Chapter (exam material / subject)']},
 'Subject':{'id':'folder under /lernen/','count':len(subj),'links':['groups Chapter']},
 'Chapter':{'id':'data-ch','count':len(ch),'links':['belongs to Subject','counts for Qualification','has Exercise','has Film','has OfficialOutcome (where evidenced)']},
 'Exercise':{'id':'registry key','count':len(ex),'by_type':dict(types),'links':['belongs to Chapter']},
 'OfficialOutcome':{'id':'officialSourceId + chapter','count':len(ev),'links':['evidences Chapter']},
 'Film':{'id':'folder under /filme/','count':len(films)},
 'LanguageCertificate':{'id':'slug','count':len(certs),'links':['has language, CEFR level, result rule, validity, source']},
 'Competence':{'status':'planned (SK-02)'},'Prerequisite':{'status':'planned (SK-03)'},'Misconception':{'status':'planned (SK-03)'},'ItemStatistic':{'status':'planned (SK-05)'}}
O['objects']={'chapters':ch,'certificates':certs,'official_outcomes':ev}
O['links']={'exercise_to_chapter':{k:v['chapter'] for k,v in ex.items()}}
orph=[k for k,v in ex.items() if not v['chapter']]
O['checks']={'chapters_without_qualification':sorted(k for k,v in ch.items() if not v['exam_material_for'] and not v['subject_in']),'exercises_without_chapter':len(orph),'certificates_without_source':sorted(k for k,v in certs.items() if not v['source'])}
os.makedirs(S+'/tools/ontology',exist_ok=True)
json.dump(O,open(S+'/tools/ontology/stoffknacker-ontology.json','w',encoding='utf-8'),ensure_ascii=False,indent=0)
print('ontology:',{k:v.get('count') for k,v in O['types'].items() if 'count' in v},'| checks:',len(O['checks']['chapters_without_qualification']),'chapters without qualification,',O['checks']['exercises_without_chapter'],'exercises without chapter,',len(O['checks']['certificates_without_source']),'certificates without source')
if O['checks']['certificates_without_source']:sys.exit(1)
