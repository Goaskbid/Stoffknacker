# Stoffknacker Nachhilfe-Check: every chapter page scored on curriculum, pedagogy, display and tutoring fitness
import re,json,sys,collections,html as H
from pathlib import Path
S=Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/w/site')
OFFICIAL=re.compile(r'https?://[^"]*(admin\.ch|sbfi|edk\.ch|sbbk|fedlex|zh\.ch|be\.ch|sg\.ch|ag\.ch|lu\.ch|bs\.ch|bl\.ch|ge\.ch|vd\.ch|ti\.ch|ow\.ch|nw\.ch|so\.ch|tg\.ch|gr\.ch|vs\.ch|fr\.ch|ne\.ch|ju\.ch|zg\.ch|sz\.ch|ur\.ch|gl\.ch|sh\.ch|ar\.ch|ai\.ch|fms|matur|passerelle)',re.I)
def text(x):return H.unescape(re.sub(r'\s+',' ',re.sub(r'<[^>]+>',' ',x))).strip()
def sections(s):
    out={};parts=re.split(r'(<h2[^>]*>.*?</h2>)',s,flags=re.S)
    for i in range(1,len(parts),2):out[text(parts[i])]=parts[i+1]
    return out
def has(sec,*names):return any(any(n.lower() in k.lower() for n in names) for k in sec)
def get(sec,*names):
    for k,v in sec.items():
        if any(n.lower() in k.lower() for n in names):return v
    return ''
LANG_SUBJ=('englisch','franzoesisch','italienisch','spanisch','latein','griechisch','russisch','raetoromanisch')
def readability(paras):
    sents=[x for p in paras for x in re.split(r'(?<=[.!?])\s+',p) if len(x.split())>=3]
    words=re.findall(r'[A-Za-zÄÖÜäöüÉéèàç]+',' '.join(sents))
    if not sents or not words:return None
    asl=len(words)/len(sents);long=sum(1 for w in words if len(w)>=15)/len(words)
    return round(asl,1),round(long*100,1)
DEVRX=re.compile(r'(\b(die|der|in der) App (muss|zeigt|behandelt|erteilt|darf)|Pflichtdaten|Zuordnungsprüfung|Werkset|dieses Modul|Fachkennung|als Warntext|strukturierte Daten|Begrenze die Frage, plane Methode)')
def chapter(p):
    s=p.read_text();sec=sections(s);subj=p.parent.parent.name
    qe=s.find('class="sk-quellen"');main=s[s.find('<article'):qe if qe>0 else len(s)]
    body=re.sub(r'<script.*?</script>|<style.*?</style>','',main,flags=re.S)
    paras=[text(m) for m in re.findall(r'<p(?:\s[^>]*)?>(.*?)</p>',body,re.S)]
    t=' '.join(x for x in paras if x)
    rd=readability(paras)
    c={}
    qi=s.find('class="sk-quellen"');qi=qi if qi>=0 else s.find('<h2>Quellen</h2>')
    q=s[qi:s.find('</section>',qi)] if qi>=0 else ''
    c['L1_amtliche_Grundlage']=('Lehrplangrundlage' in q) and bool(OFFICIAL.search(q))
    lz=get(sec,'Lernziele');c['L2_Lernziele']=len(re.findall(r'<li',lz))>=3 or 'l6-goal' in s
    c['P1_Einstieg']=has(sec,'Worum es geht','Wozu du','Für den Einstieg')
    c['P2_Kern']=has(sec,'Der Kern')
    nb=sum(max(1,len(re.findall(r'<h3',v))) for k,v in sec.items() if any(x in k for x in ('Durchgerechnete Beispiele','Beispiel mit Rechenweg','Fallbeispiel','Schritt für Schritt erklärt')))
    bs=get(sec,'Durchgerechnete Beispiele','Ein Beispiel mit Rechenweg')
    c['P3_Beispiele']=nb>=2 or s.count('class="beispiel')>=2 or len(re.findall(r'<h3',bs))+len(re.findall(r'class="beispiel',bs))>=2
    c['P4_Fehler']=has(sec,'Typischer Fehler','Irrtum','Fehler finden')
    c['P5_Merkhilfe']=has(sec,'Merkhilfe')
    c['P6_Vorwissen']=has(sec,'Was du schon können solltest')
    c['P7_Schritte']=has(sec,'Schritt für Schritt','Kernweg in Schritten') or bool(re.search(r'<ol(?![^>]*class="pp)',re.sub(r'<figure class="sk238-poster.*?</figure>','',body,flags=re.S)))
    imgs=len(re.findall(r'<img|<figure|class="sk238-poster|class="sk-erg-fig',body))+len(re.findall(r'<svg(?![^>]*class="ski")(?![^>]*height="28")',body))
    c['D1_Infografik']=imgs>0 or 'class="sk238-poster' in s
    c['D2_Erklaerfilm']='skf-mount' in s
    wall=[x for x in paras if len(x.split())>120];c['D3_keine_Textwand']=not wall
    c['D4_Tabs_Gliederung']='tabs233' in s
    c['N1_einfache_Sprache']=rd is not None and rd[0]<=16 and rd[1]<=8
    c['N2_Zusammenfassung']=has(sec,'Das Wichtigste','Zusammenfassung')
    c['N3_Miniquiz']=has(sec,'Begriffe') or 'sk238-mq' in s
    c['N4_Uebungsrunde']=has(sec,'Übungsfilm') or 'sk238-mq' in s
    c['N5_einfach_erklaert']=has(sec,'einfach erklärt','Für den Einstieg')
    c['Q2_keine_Systemsprache']=not DEVRX.search(text(re.sub(r'<details.*?</details>|<script.*?</script>','',body,flags=re.S)))
    m=re.search(r'<h1[^>]*>(.*?)</h1>',s,re.S)
    return {'path':str(p.parent.relative_to(S)),'subject':subj,'title':text(m.group(1)) if m else '','checks':c,'readability':rd,'walls':len(wall)}
pages=sorted(p for p in (S/'lernen').rglob('index.html') if len(p.relative_to(S/'lernen').parts)==3)
res=[chapter(p) for p in pages]
TEMPLATE=re.compile(r'(Eine vollständige Lösung dokumentiert|Eine gute Lösung nennt Ausgangslage|überträgst du die drei Kernbereiche|fachlich erklären und anwenden$|sicher anwenden$|Grundlegendes Lesen, strukturierte Notizen|schliesst eine bekannte Inhaltslücke|externer Konfigurationsnachweis|keine Freigabe durch Lehrpersonen|Begrenze die Frage, plane Methode)')
UI=('Wenn dir etwas davon unsicher','Das eigene Ergebnis mit einer Probe','Neue Fachwörter werden','✓','Die Selbstvergleiche','Tippe','Übungsfilm','Stimme und Musik','Grundlage sind amtliche','Erklärungen von Stoffknacker','Erklärfilm','Ein Gespräch zum Kapitel','Ich teste mich','Profi-Runde','Verständnis prüfen','Fünf kurze Fragen','Lernposter','Dieses Kapitel baut auf','Du kannst direkt einsteigen','Kofi','Offene Fragen mit','Es werden keine Daten','Mit computergenerierter','Filmtext','Interaktiv lernen','Jetzt überträgst du','Begründe kurz')
occ=collections.defaultdict(set);subj=collections.defaultdict(set);sent_by={}
for p,r in zip(pages,res):
    s_=p.read_text();b=re.sub(r'<script.*?</script>|<section class="skf.*?</section>|<details.*?</details>|<figure class="sk238-poster.*?</figure>|<section class="sk238-mq-s.*?</section>','',s_[s_.find('<article'):s_.find('class="sk-quellen"')],flags=re.S)
    ss=set()
    for el in re.findall(r'<(?:p|li|td)[^>]*>(.*?)</(?:p|li|td)>',b,re.S):
        ss.add(text(el).strip())
        for x in re.split(r'(?<=[.!?])\s+',text(el)):
            x=x.strip()
            if len(x.split())>=3 and not x.startswith(UI):ss.add(x)
    sent_by[r['path']]=ss
    for x in ss:occ[x].add(r['path']);subj[x].add(r['subject'])
for r in res:
    shared=[x for x in sent_by[r['path']] if TEMPLATE.search(x)]
    r['checks']['Q1_eigener_Text']=not shared;r['shared']=shared[:3]
if __name__=='__main__':
    fails=collections.Counter()
    for r in res:
        for k,v in r['checks'].items():
            if not v:fails[k]+=1
    print('chapters',len(res))
    for k in sorted(res[0]['checks']):print(f'{k:24s} pass {len(res)-fails[k]:4d}  fail {fails[k]}')
    full=sum(1 for r in res if all(r['checks'].values()));print('all checks passed:',full)
    json.dump(res,open('/tmp/audit.json','w'),ensure_ascii=False)
