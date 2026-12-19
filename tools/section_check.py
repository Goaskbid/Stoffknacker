#!/usr/bin/env python3
"""Stoffknacker section gate. Checks every content section (Lernen, Schule fürs Leben, Sprachen)
on six rules: A1 Inhalt, A2 kurze Sätze, A3 eigener Text, A4 keine Systemsprache, A5 Darstellung, A6 vollständig.
Usage: python3 tools/section_check.py SITE_DIR [report.json]   -> exit code 1 if any section fails.
Every build must pass this gate before it is packed."""
import json,re,collections,sys
"""Section model for Stoffknacker r239: extract every content section of lesson pages."""
import sys,re,glob,os,json,html
from bs4 import BeautifulSoup
SITE=sys.argv[1] if len(sys.argv)>1 else '.'
EXCL=re.compile(r'^(Erklärfilm|Übungsfilm|Quellen|Fehler entdeckt|Weiter |Weitere Themen|Teste dich|Auf einen Blick|Verständnis prüfen|Prüfe dein Verständnis|Profi-Runde|Erklär es selbst|Jetzt ohne Vorlage|Die Form selbst finden|Nachweise|Lehrplangrundlage|Vertiefen$|Film zu|Alle Kapitel|Mehr aus|Dein Lernstand|Inhalt)',re.I)
KINDS=[('intro',r'^(Worum es geht|Für den Einstieg|Darum geht|Erklärung$)'),('why',r'^Wozu'),('core',r'^Der Kern'),
('prior',r'^Was du schon'),('goals',r'^Lernziele'),('steps',r'^(Schritt für Schritt|Kernweg in Schritten|So gehst du vor)'),
('examples',r'^(Durchgerechnete Beispiele|Beispiel|Ein Beispiel mit Rechenweg|Fallbeispiel|Typische Aufgabe|Vier Sätze|Im Gespräch|Das Dokument)'),
('mistake',r'^(Typischer Fehler|Ein verbreiteter Irrtum|Typischer Denkfehler|Häufige Fehler|Falsche Freunde|Fehler finden)'),
('memo',r'^Merkhilfe'),('terms',r'^(Begriffe|Wörter für)'),('formulas',r'^Modelle und Formeln'),('exam',r'^Bezug zur Prüfung'),
('transfer',r'^(Anwendung|Wende die Idee an|Vertiefen|Reflexion)'),('tips',r'^Worauf es ankommt'),('summary',r'^(Das Wichtigste|Zusammenfassung)')]
def kind(h):
    for k,rx in KINDS:
        if re.search(rx,h):return k
    return 'topic'
def T(el):return re.sub(r'\s+',' ',el.get_text(' ',strip=True)).replace(' ,',',').replace(' .','.').replace(' :',':').strip()
def pages():
    out=[]
    for p in sorted(glob.glob(SITE+'/lernen/*/*/index.html')):out.append(('lernen',p))
    for p in sorted(glob.glob(SITE+'/schule-fuers-leben/*/*/index.html')):out.append(('sfl',p))
    for lang in ('en','fr','it','es'):
        for p in sorted(glob.glob(SITE+f'/sprachen/{lang}/*/index.html')):
            if '/wortschatz/' not in p and '/sprachstand-' not in p:out.append(('sprachen',p))
    return out
def secs_of(path,area):
    soup=BeautifulSoup(open(path,encoding='utf-8').read(),'html.parser')
    main=soup.find('main') or soup
    h1=main.find('h1');title=T(h1) if h1 else ''
    res=[]
    for i,h in enumerate(main.find_all('h2')):
        ht=T(h)
        if EXCL.search(ht):continue
        box=h.parent
        if box.name not in('section','aside','div'):continue
        if box.find('h2')!=h:continue
        d={'h':ht,'kind':kind(ht),'idx':i,'paras':[],'lists':[],'ol':[],'tables':[],'ex':[],'err':[],'dl':[],'qa':[],'imgs':0,'h3':[]}
        for el in box.find_all(['p','ul','ol','table','dl','details','img','h3','div'],recursive=True):
            if el.find_parent(['details'])and el.name!='details':continue
            cls=' '.join(el.get('class',[]))
            if el.name=='div' and 'beispiel' in cls:
                e={'title':'','task':'','steps':[],'result':''}
                h3=el.find(['h3','h4']);e['title']=T(h3) if h3 else ''
                for p in el.find_all('p'):
                    t=T(p)
                    if t.startswith('Aufgabe:'):e['task']=t[8:].strip()
                    elif t.startswith('Ergebnis:'):e['result']=t[9:].strip()
                    elif t.startswith('Lösung:'):e['result']=e['result'] or t[7:].strip()
                ps=[T(x) for x in el.find_all('p') if T(x)]
                if not e['task'] and ps:e['task']=ps[0]
                if not e['result'] and len(ps)>1:e['result']=ps[-1]
                ol=el.find(['ol','ul'])
                if ol:e['steps']=[T(li) for li in ol.find_all('li',recursive=False)]
                d['ex'].append(e);continue
            if el.find_parent('div',class_='beispiel'):continue
            if el.name=='p':
                t=T(el)
                if 'hinweis' in cls or not t:continue
                if t.startswith('Typischer Fehler') or 'skl-tag' in str(el)[:200]:d['err'].append(re.sub(r'^Typischer Fehler:?\s*','',t));continue
                if el.find_parent(['li','td','th','dd']):continue
                d['paras'].append(t)
            elif el.name=='ul':
                if el.find_parent(['li']):continue
                d['lists'].append([T(li) for li in el.find_all('li',recursive=False)])
            elif el.name=='ol':
                if el.find_parent(['li']):continue
                d['ol'].append([T(li) for li in el.find_all('li',recursive=False)])
            elif el.name=='table':
                rows=[[T(c) for c in tr.find_all(['th','td'])] for tr in el.find_all('tr')]
                d['tables'].append(rows)
            elif el.name=='dl':
                dts=el.find_all('dt');dds=el.find_all('dd')
                d['dl']+= [(T(a),T(b)) for a,b in zip(dts,dds)]
            elif el.name=='details':
                s=el.find('summary')
                if s:d['qa'].append((T(s),re.sub(re.escape(T(s)),'',T(el),count=1).strip()))
            elif el.name=='img':d['imgs']+=1
            elif el.name=='h3':d['h3'].append(T(el))
        words=sum(len(x.split()) for x in d['paras'])+sum(len(' '.join(l).split()) for l in d['lists']+d['ol'])+sum(len((e['task']+' '+' '.join(e['steps'])+' '+e['result']).split()) for e in d['ex'])+sum(len((a+' '+b).split()) for a,b in d['dl'])+sum(len(' '.join(c for r in t for c in r).split()) for t in d['tables'])+sum(len(x.split()) for x in d['err'])
        d['words']=words
        res.append(d)
    rel=os.path.relpath(path,SITE)
    return {'path':rel,'area':area,'title':title,'secs':res}
if True:
    import sys,collections
    allp=[secs_of(p,a) for a,p in pages()]
    SECTIONS=allp
    c=collections.Counter(s['kind'] for p in allp for s in p['secs'])

# ---- checks ----

A=SECTIONS
def body(s):
    parts=s['paras']+[x for l in s['lists']+s['ol'] for x in l]+s['err']+[a+': '+b for a,b in s['dl']]
    for e in s['ex']:parts+= [e['task']]+e['steps']+[e['result']]
    for t in s['tables']:parts+=[' | '.join(r) for r in t]
    return [p for p in parts if p]
def sents(t):return [x for x in re.split(r'(?<=[.!?])\s+(?=[A-ZÄÖÜ«"„])|(?<=[.!?][»"“)])\s+(?=[A-ZÄÖÜ«"„])|(?<=[a-zäöü]{3}[.])\s+(?=\d+ [a-zäöüA-ZÄÖÜ])',t) if x.strip()]
def norm(t):return re.sub(r'[^a-zäöüéèàß0-9 ]','',t.lower())
MIN={'intro':15,'why':12,'core':6,'prior':3,'goals':10,'steps':12,'examples':40,'model':16,'mistake':8,'memo':3,'terms':20,'formulas':12,'exam':25,'transfer':10,'summary':15,'topic':20,'tips':8}
TEMPL=re.compile(r'ausrichtungsspezifische Aufgaben|vollständiger Lösungsweg oder begründetes Urteil|Eine vollständige Lösung dokumentiert|Grundlegendes Lesen|strukturierte Notizen|fachlich erklären und anwenden|Lorem|\{\{|\}\}',re.I)
TEMPL2=re.compile(r'\bTODO\b|\bXXX\b')
APP=re.compile(r'Pflichtdaten|Werkset|Freigabe durch Lehrpersonen|KI geprüft|Modul-ID|\b(die|der) App (muss|speichert|zeigt dir|kann nicht|prüft)',re.I)
TSENT=[norm(x) for x in ['Jetzt überträgst du das Gelernte auf eine neue Aufgabe.','Begründe kurz, warum dein Vorgehen zur Frage passt.','Das eigene Ergebnis mit einer Probe oder einem Beleg kontrollieren.','Kontext lesen, Form bestimmen, Regel anwenden, Sinn kontrollieren.','Das hilft: Nutze die Angaben des fiktiven Falls und benenne fehlende Informationen.','Vermeide: Leite aus diesem Lernfall keine persönliche Finanz-, Steuer- oder Rechtsentscheidung ab.','Aufgabe und Kontext bestimmen','Signalwörter und Formen markieren','Ergebnis im Satz kontrollieren','Begriffe korrekt verwenden','Vorgehen zeigen','Resultat begründen','vollständiger Lösungsweg oder begründetes Urteil','ausrichtungsspezifische Aufgaben','erklären und an einem Beispiel anwenden']]
UML=re.compile(r'\b\w*(ae|oe|ue)\w*\b')
# cross-page duplicates per kind
dup=collections.defaultdict(set)
for p in A:
    for s in p['secs']:
        n=norm(' '.join(body(s)))
        if len(n)>30:dup[(s['kind'],n)].add(p['path'])
def checks(p,s):
    if p['area']=='sprachen' and s['kind']=='examples':s=dict(s,kind='model')
    b=body(s);txt=' '.join(b);w=len(txt.split());k=s['kind'];r={}
    lang=p['area']=='sprachen' or re.search(r'/(englisch|franzoesisch|italienisch|spanisch|latein|raetoromanisch|russisch|griechisch)/',p['path'])
    nitems=sum(len(l) for l in s['lists']+s['ol'])+len(s['dl'])+sum(len(t) for t in s['tables'])
    r['A1_Inhalt']=w>=(18 if (k=='examples' and p['area']=='sfl') else MIN[k]) or (k in('summary','steps','goals','tips','terms') and nitems>=3)
    ss=[x for para in s['paras']+s['err'] for x in sents(para)]
    lens=[len(x.split()) for x in ss]
    r['A2_kurze_Saetze']=(not lens) or (sum(lens)/len(lens)<=22 and max(lens)<=45)
    nt=norm(txt)
    r['A3_eigener_Text']=not TEMPL.search(txt) and not TEMPL2.search(txt) and not any((t in nt) if len(t.split())>=5 else any(norm(x)==t for x in b) for t in TSENT) and (len(dup.get((k,nt),()))<=1 or k in('prior','formulas','topic') or w<6)
    r['A4_keine_Systemsprache']=p['area']!='lernen' or not APP.search(txt)
    r['A5_Darstellung']=all(len(x.split())<=120 for x in s['paras']) and all(len(t[0])<=6 for t in s['tables'] if t)
    ok=True
    if k=='examples' and p['area']=='sfl' and not s['ex']:ok=w>=18 and len(sents(txt))>=2
    elif k=='examples' and s['h'].startswith(('Fallbeispiel','Beispiel aus')):ok=w>=40
    elif k=='examples':
        cpl=[bool(e['task'] and (e['steps'] or e['result'])) for e in s['ex']]
        ok=(sum(cpl)>=1 and sum(cpl)*2>=len(cpl)) if s['ex'] else w>=40 and len(b)>=2
    elif k=='steps' and sum(len(l) for l in s['ol']+s['lists'])>=3:ok=True
    elif k=='steps':ok=(sum(len(l) for l in s['ol']+s['lists'])>=3) or len(s['paras'])+len(s['h3'])>=3
    elif k=='model':ok=len(sents(txt))>=4 or len(b)>=4
    elif k=='mistake':ok=w>=8
    elif k=='goals':ok=sum(len(l) for l in s['lists']+s['ol'])>=3
    elif k=='summary':ok=(sum(len(l) for l in s['lists']+s['ol'])>=3) or len(sents(' '.join(s['paras'])))>=3
    elif k=='tips':ok=len(b)>=2
    elif k=='terms' and len(s['paras'])>=3 and w>=60:ok=True
    elif k=='terms':ok=len(s['dl'])+sum(len(t) for t in s['tables'])+sum(len(l) for l in s['lists'])+len(s['h3'])>=3
    elif k=='exam':ok=w>=25
    r['A6_vollstaendig']=ok
    return r
if __name__=='__main__':
    out=[];fails=collections.Counter();kf=collections.Counter();tot=0;app=0
    for p in A:
        for s in p['secs']:
            r=checks(p,s);tot+=1;good=all(r.values());app+=good
            for c,v in r.items():
                if not v:fails[c]+=1;kf[(s['kind'],c)]+=1
            out.append({'path':p['path'],'h':s['h'],'kind':s['kind'],'ok':good,'fail':[c for c,v in r.items() if not v]})
    print('Abschnitte geprüft:',tot,'freigegeben:',app)
    for o in out:
        if not o['ok']:print('NICHT FREIGEGEBEN:',o['path'],'|',o['h'],'|',', '.join(o['fail']))
    if len(sys.argv)>2:json.dump(out,open(sys.argv[2],'w'),ensure_ascii=False)
    sys.exit(0 if app==tot else 1)
