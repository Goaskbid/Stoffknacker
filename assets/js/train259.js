/*! © 2026 Stoffknacker. Trainer: abwechslungsreiche Aufgaben, Hören und Sprechen, passt sich deinem Stand an. */
(function(){"use strict";var R=document.getElementById("tr9");if(!R||R.__t)return;R.__t=1;
var L="/assets/film/lehrer/",IDX=null,BANK={},LANG={},ST=null;
var FLAG={en:'<svg viewBox="0 0 60 40"><rect width="60" height="40" fill="#012169"/><path d="M0 0l60 40M60 0L0 40" stroke="#fff" stroke-width="8"/><path d="M0 0l60 40M60 0L0 40" stroke="#C8102E" stroke-width="3"/><path d="M30 0v40M0 20h60" stroke="#fff" stroke-width="12"/><path d="M30 0v40M0 20h60" stroke="#C8102E" stroke-width="7"/></svg>',fr:'<svg viewBox="0 0 60 40"><rect width="20" height="40" fill="#0055A4"/><rect x="20" width="20" height="40" fill="#fff"/><rect x="40" width="20" height="40" fill="#EF4135"/></svg>',it:'<svg viewBox="0 0 60 40"><rect width="20" height="40" fill="#009246"/><rect x="20" width="20" height="40" fill="#fff"/><rect x="40" width="20" height="40" fill="#CE2B37"/></svg>',es:'<svg viewBox="0 0 60 40"><rect width="60" height="40" fill="#AA151B"/><rect y="10" width="60" height="20" fill="#F1BF00"/></svg>'};
var SKN={wort:"Wortschatz",gram:"Grammatik",hoer:"Hören",sprech:"Sprechen",satz:"Satzbau",dialog:"Gespräche"};
var FORMN={mc:"Auswahl",tf:"Richtig oder falsch",num:"Rechnen",order:"Reihenfolge",match:"Paare finden",multi:"Mehrfachauswahl",err:"Fehler finden",type:"Eintippen",vpick:"Wort verstehen",vrev:"Wort finden",vmatch:"Wortpaare",vlisten:"Wort hören",vspell:"Wort schreiben",tiles:"Satz bauen",tilesde:"Satz verstehen",ltype:"Diktat",lpick:"Hörverstehen",ltf:"Hören: stimmt das?",speak:"Nachsprechen",gap:"Lücke füllen",reply:"Antwort wählen"};
var LV={A1:-1,A2:-.3,B1:.4,B2:1},DF={1:-.8,2:0,3:.8},INT=[0,1,3,7,16,35,90];
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function pick(a,n){return shuf(a).slice(0,n)}
function today(){var d=new Date();return Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5)}
function dkey(){var d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function sig(x){return 1/(1+Math.exp(-x))}
function norm(s,keepAcc){s=String(s||"").toLowerCase().replace(/[’`´]/g,"'").replace(/[«»"“”„.,;:!?¡¿()\[\]–—-]/g," ").replace(/\s+/g," ").trim();if(!keepAcc)s=s.normalize("NFD").replace(/[̀-ͯ]/g,"");return s}
function lev(a,b){if(a===b)return 0;var m=a.length,n=b.length;if(!m)return n;if(!n)return m;var p=[],i,j;for(j=0;j<=n;j++)p[j]=j;for(i=1;i<=m;i++){var q=[i];for(j=1;j<=n;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=q}return p[n]}
// ---------- speech ----------
var SYN=window.speechSynthesis||null,VOICES=[];function loadV(){try{VOICES=SYN?SYN.getVoices():[]}catch(e){VOICES=[]}}if(SYN){loadV();try{SYN.onvoiceschanged=loadV}catch(e){}}
function voiceFor(bcp){var p=bcp.slice(0,2);var v=VOICES.filter(function(x){return x.lang&&x.lang.replace("_","-").toLowerCase()===bcp.toLowerCase()})[0]||VOICES.filter(function(x){return x.lang&&x.lang.toLowerCase().indexOf(p)===0})[0];return v||null}
function canSpeak(bcp){return !!SYN&&(VOICES.length===0||!!voiceFor(bcp))}
var AU=null;function playClip(url,slow,cb){if(window.SKAudio&&!/^blob:/.test(url)){SKAudio.url(url,{slow:slow}).then(function(){cb&&cb()});return}try{if(AU){AU.pause()}AU=new Audio(url);AU.playbackRate=slow?.8:1;AU.onended=function(){cb&&cb()};AU.onerror=function(){cb&&cb()};var p=AU.play();if(p&&p.catch)p.catch(function(){cb&&cb()})}catch(e){cb&&cb()}}
function sha16(t){if(!(window.crypto&&crypto.subtle))return Promise.resolve(null);return crypto.subtle.digest('SHA-1',new TextEncoder().encode(t)).then(function(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return('0'+x.toString(16)).slice(-2)}).join('').slice(0,16)})}
function sayQ(q,slow){var t=q.say||q.sayFirst;if(q.clip)return playClip(q.clip,slow);if(!q.lang)say(t,q.bcp||'de-DE',slow)}
function say(text,bcp,slow,cb){if(!SYN)return cb&&cb();try{SYN.cancel();var u=new SpeechSynthesisUtterance(text);u.lang=bcp;var v=voiceFor(bcp);if(v)u.voice=v;u.rate=slow?.68:.95;u.onend=function(){cb&&cb()};u.onerror=function(){cb&&cb()};SYN.speak(u)}catch(e){cb&&cb()}}
var SR=window.SpeechRecognition||window.webkitSpeechRecognition||null;
function listen(bcp,cb){if(!SR)return cb(null,"nosupport");var r;try{r=new SR()}catch(e){return cb(null,"nosupport")}r.lang=bcp;r.interimResults=false;r.maxAlternatives=5;var done=0;
 r.onresult=function(e){done=1;var alts=[];for(var i=0;i<e.results[0].length;i++)alts.push(e.results[0][i].transcript);cb(alts)};
 r.onerror=function(e){if(!done){done=1;cb(null,e.error||"error")}};r.onend=function(){if(!done){done=1;cb(null,"nospeech")}};try{r.start()}catch(e){cb(null,"error")}return r}
// ---------- settings ----------
var OPT={audio:false,listen:true,speak:false,slow:false};try{Object.assign(OPT,JSON.parse(localStorage.getItem("sk-train-opt")||"{}"))}catch(e){}
function saveOpt(){try{localStorage.setItem("sk-train-opt",JSON.stringify(OPT))}catch(e){}}
// ---------- profile ----------
function P(){return window.SKLearn?SKLearn.learn():{v:1,it:{},sk:{},dy:{},ss:[]}}
function sk(key){var p=P();return p.sk[key]||[0,0,0,0]}
function upd(key,y,b){var p=P(),s=p.sk[key]||[0,0,0,0],K=.5/(1+s[1]/25),pr=sig(s[0]-b);s[0]=Math.max(-4,Math.min(4,s[0]+K*((y?1:0)-pr)));s[1]++;if(y)s[2]++;s[3]=today();p.sk[key]=s}
function record(q,y){var p=P(),t=today(),it=p.it[q.id]||[0,0,0,0,0];it[2]++;if(y)it[3]++;it[4]=t;if(y){it[0]=Math.min(6,it[0]+1);it[1]=t+INT[it[0]]}else{it[0]=1;it[1]=t}p.it[q.id]=it;
 q.keys.forEach(function(k){upd(k,y,q.b)});var dk=dkey(),dd=p.dy[dk]||[0,0];dd[0]++;if(y)dd[1]++;p.dy[dk]=dd;if(window.SKLearn){SKLearn.touch();if(!record.ps){record.ps=1;SKLearn.persist()}}}
function mastery(key){var s=sk(key);return{m:Math.round(sig(s[0])*100),n:s[1]}}
// ---------- question builders ----------
function subjQ(it,subj){var form=it.t,b=DF[it.d]||0;var q={id:it.i,form:form,b:b,src:it,subj:subj,keys:["s:"+subj,"c:"+subj+"/"+it.c,"f:"+form].concat(it.k?["k:"+subj+"/"+it.k]:[]),read:it.p};return q}
function langPools(code){return LANG[code].pools}
function lvlOK(lvl,th){var b=LV[lvl];return b==null?true:Math.abs(b-th)<=1.1}
function mkLang(code,form,th){var pv=langPools(code),bcp=LANG[code].bcp,q=null,x,others;
 function base(id,skill,lvl){return{id:code+":"+form+":"+id,form:form,b:LV[lvl]||0,lang:code,bcp:bcp,keys:["L:"+code,"L:"+code+":"+skill,"f:"+form]}}
 var V=pv.v.filter(function(x){return lvlOK(x.lvl,th)}),Sn=pv.s.filter(function(x){return lvlOK(x.lvl,th)&&x.s.split(" ").length<=14}),G=pv.g.filter(function(x){return lvlOK(x.lvl,th)}),D=pv.d.filter(function(x){return lvlOK(x.lvl,th)&&x.turns&&x.turns.length>=2});
 if(!V.length)V=pv.v;if(!Sn.length)Sn=pv.s;if(!G.length)G=pv.g;if(!D.length)D=pv.d;
 if(form==="vpick"||form==="vrev"||form==="vlisten"){x=pick(V,1)[0];others=pick(pv.v.filter(function(o){return o.de!==x.de&&o.w!==x.w&&(o.pos===x.pos)}),3);if(others.length<3)others=pick(pv.v.filter(function(o){return o.de!==x.de&&o.w!==x.w}),3);
  q=base(x.id,form==="vlisten"?"hoer":"wort",x.lvl);
  if(form==="vrev"){q.prompt="Wie heisst «"+x.de+"»?";q.opts=shuf([x.w].concat(others.map(function(o){return o.w})));q.ans=x.w;q.say=null}
  else{q.prompt=form==="vlisten"?"Was bedeutet das Wort, das du hörst?":"Was bedeutet «"+x.w+"»?";q.opts=shuf([x.de].concat(others.map(function(o){return o.de})));q.ans=x.de;q.say=x.w}
  q.expl=x.w+" = "+x.de+(x.ex?". Beispiel: «"+x.ex+"» ("+x.ex_de+")":"");q.ui="choice";if(form==="vlisten")q.auto=1}
 else if(form==="vspell"){x=pick(V.filter(function(o){return o.w.split(" ").length<=3}),1)[0];q=base(x.id,"hoer",x.lvl);q.prompt="Schreib das Wort, das du hörst ("+x.de+").";q.say=x.w;q.ans=x.w;q.acc=[x.w];q.ui="text";q.auto=1;q.expl="Richtig geschrieben: «"+x.w+"» = "+x.de+"."}
 else if(form==="vmatch"){var vs=[];var pool=shuf(V);var seenDe={},seenW={};for(var i=0;i<pool.length&&vs.length<5;i++){var o=pool[i];if(!seenDe[o.de]&&!seenW[o.w]){seenDe[o.de]=1;seenW[o.w]=1;vs.push(o)}}
  q=base(vs.map(function(o){return o.id}).join("+").slice(0,60),"wort",vs[0].lvl);q.prompt="Finde die Paare.";q.pairs=vs.map(function(o){return[o.w,o.de]});q.ui="match";q.expl=vs.map(function(o){return o.w+" = "+o.de}).join(" · ")}
 else if(form==="tiles"||form==="tilesde"){x=pick(Sn,1)[0];q=base(x.id,"satz",x.lvl);
  if(form==="tiles"){q.prompt="Übersetze: «"+x.de+"»";q.target=x.s;q.tiles=shuf(tok(x.s).concat((x.distractor_words||[]).slice(0,3)));q.say=x.s}
  else{var oth=pick(pv.s.filter(function(o){return o.id!==x.id}),1)[0];q.prompt="Was heisst das? «"+x.s+"»";q.target=x.de;q.tiles=shuf(tok(x.de).concat(pick(tok(oth.de).filter(function(w){return tok(x.de).indexOf(w)<0}),3)));q.sayFirst=x.s}
  q.ui="tiles";q.expl=x.s+" = "+x.de+(x.gram?" ("+x.gram+")":"")}
 else if(form==="ltype"){x=pick(Sn.filter(function(o){return o.s.split(" ").length<=9}),1)[0]||pick(Sn,1)[0];q=base(x.id,"hoer",x.lvl);q.prompt="Schreib auf, was du hörst.";q.say=x.s;q.ans=x.s;q.acc=[x.s];q.ui="text";q.auto=1;q.expl="«"+x.s+"» = "+x.de}
 else if(form==="lpick"){x=pick(Sn,1)[0];others=pick(pv.s.filter(function(o){return o.id!==x.id&&o.topic===x.topic}),3);if(others.length<3)others=pick(pv.s.filter(function(o){return o.id!==x.id}),3);
  q=base(x.id,"hoer",x.lvl);q.prompt="Was hast du gehört?";q.say=x.s;q.opts=shuf([x.de].concat(others.map(function(o){return o.de})));q.ans=x.de;q.ui="choice";q.auto=1;q.expl="«"+x.s+"» = "+x.de}
 else if(form==="ltf"){x=pick(Sn,1)[0];var truth=Math.random()<.5,other=pick(pv.s.filter(function(o){return o.id!==x.id&&o.topic===x.topic}),1)[0]||pick(pv.s,1)[0];
  q=base(x.id,"hoer",x.lvl);q.prompt="Hör zu. Bedeutet der Satz: «"+(truth?x.de:other.de)+"»?";q.say=x.s;q.opts=["Ja","Nein"];q.ans=truth?"Ja":"Nein";q.ui="choice";q.auto=1;q.expl="Gesagt wurde: «"+x.s+"» = "+x.de}
 else if(form==="speak"){x=pick(Sn.filter(function(o){return o.s.split(" ").length<=10}),1)[0]||pick(Sn,1)[0];q=base(x.id,"sprech",x.lvl);q.prompt="Sprich den Satz laut nach.";q.target=x.s;q.de=x.de;q.say=x.s;q.ui="speak";q.expl="«"+x.s+"» = "+x.de}
 else if(form==="gap"){x=pick(G,1)[0];q=base(x.id,"gram",x.lvl);q.prompt=x.prompt;if(x.options&&x.options.length>1){q.opts=shuf(x.options.slice());q.ans=x.answer;q.ui="choice"}else{q.ans=x.answer;q.acc=x.accept&&x.accept.length?x.accept:[x.answer];q.ui="text";q.strictAcc=1}q.expl=(x.gram?x.gram+": ":"")+(x.why||"")}
 else if(form==="reply"){x=pick(D,1)[0];var k=1+2*Math.floor(Math.random()*Math.floor((x.turns.length)/2));if(k>=x.turns.length)k=1;var prev=x.turns[k-1],ans=x.turns[k];
  var dist=pick(pv.d.filter(function(o){return o.id!==x.id&&o.topic!==x.topic}).map(function(o){return o.turns[Math.min(1,o.turns.length-1)]}).filter(function(t){return t&&t.s!==ans.s}),2);
  q=base(x.id+"-"+k,"dialog",x.lvl);q.prompt=(x.title_de||"Gespräch")+": Was passt als Antwort?";q.ctx=prev.s;q.say=prev.s;q.opts=shuf([ans.s].concat(dist.map(function(t){return t.s})));q.ans=ans.s;q.ui="choice";q.expl="«"+prev.s+"» ("+prev.de+") – «"+ans.s+"» ("+ans.de+")"}
 if(q){q.read=null}return q}
function tok(s){return s.replace(/([.,!?;:])/g," $1").split(/\s+/).filter(function(w){return w&&!/^[.,!?;:]$/.test(w)})}
// ---------- session planning ----------
function planSubject(subj,chap){var items=BANK[subj].items.filter(function(it){return!chap||it.c===chap}),p=P(),t=today();
 var out=[],used={},th=sk("s:"+subj)[0];
 var due=items.filter(function(it){var r=p.it[it.i];return r&&r[0]>0&&r[1]<=t}).sort(function(a,b){return p.it[a.i][1]-p.it[b.i][1]});
 var chs={};items.forEach(function(it){chs[it.c]=1});var weak=Object.keys(chs).map(function(c){var s=sk("c:"+subj+"/"+c);return{c:c,m:s[1]>=3?sig(s[0]):.55,n:s[1]}}).sort(function(a,b){return a.m-b.m});
 var weakSet={};weak.slice(0,Math.max(1,Math.ceil(weak.length/3))).forEach(function(w){weakSet[w.c]=1});
 function score(it){var r=p.it[it.i],pr=sig(th-(DF[it.d]||0));var s=Math.random()*.6;if(!r)s+=1-Math.abs(pr-.72)*2;else s+=r[3]/Math.max(1,r[2])<.6?.8:.2;if(weakSet[it.c])s+=.9;return s}
 due.slice(0,4).forEach(function(it){out.push(it);used[it.i]=1});
 var rest=items.filter(function(it){return!used[it.i]}).map(function(it){return[score(it),it]}).sort(function(a,b){return b[0]-a[0]}).map(function(x){return x[1]});
 var byF={};rest.forEach(function(it){(byF[it.t]=byF[it.t]||[]).push(it)});var fc={};out.forEach(function(it){fc[it.t]=(fc[it.t]||0)+1});Object.keys(byF).sort(function(){return Math.random()-.5}).forEach(function(f){if(out.length<10&&!fc[f]){out.push(byF[f].shift());fc[f]=1}});for(var i=0;i<rest.length&&out.length<10;i++){var it=rest[i];if(out.indexOf(it)>=0)continue;if((fc[it.t]||0)>=3)continue;out.push(it);fc[it.t]=(fc[it.t]||0)+1}for(var j=0;j<rest.length&&out.length<10;j++){if(out.indexOf(rest[j])<0)out.push(rest[j])}
 return shuf(out).map(function(it){return subjQ(lbx(it),subj)})}
/* r261: where the right option is clearly the longest, the question is asked as "Stimmt diese Antwort?" with one option, so length gives nothing away */
function lbx(it){if(it.t!=="mc"||!it.lb||!Array.isArray(it.o))return it;var c=Math.random()<.5,w=it.o.map(function(_,i){return i}).filter(function(i){return i!==it.a}),k=c?it.a:w[Math.floor(Math.random()*w.length)],x={};for(var p in it)x[p]=it[p];x.t="tf";x.k="Stimmt diese Antwort?";x.p=it.p+" Antwort: «"+it.o[k]+"»";x.o=["Richtig","Falsch"];x.a=c?0:1;x.e=(c?"Richtig. ":"Falsch. Richtig ist «"+it.o[it.a]+"». ")+(it.e||"");return x}
function planLang(code){var th=sk("L:"+code)[0],forms=[["vpick","wort"],["vrev","wort"],["vmatch","wort"],["tiles","satz"],["tilesde","satz"],["gap","gram"],["reply","dialog"]];
 var bcp=LANG[code].bcp;if(OPT.listen&&LANG[code].have&&LANG[code].have.size)forms=forms.concat([["lpick","hoer"],["ltype","hoer"],["ltf","hoer"]].concat(LANG[code].words?[["vlisten","hoer"],["vspell","hoer"]]:[]));
 if(OPT.speak&&SR)forms.push(["speak","sprech"],["speak","sprech"]);
 var w=forms.map(function(f){var m=sk("L:"+code+":"+f[1]);return[f[0],(m[1]<3?1:1.6-sig(m[0]))+Math.random()*.5]}).sort(function(a,b){return b[1]-a[1]});
 var seq=[],cnt={};while(seq.length<12){for(var i=0;i<w.length&&seq.length<12;i++){var f=w[i][0];if((cnt[f]||0)>=(i<3?3:2))continue;if(Math.random()<.55||i<4){seq.push(f);cnt[f]=(cnt[f]||0)+1}}}
 seq=shuf(seq);for(var j=1;j<seq.length;j++)if(seq[j]===seq[j-1]){var k=(j+2)%seq.length;var tt=seq[j];seq[j]=seq[k];seq[k]=tt}
 return seq.map(function(f){return mkLang(code,f,th)}).filter(Boolean)}
// ---------- UI ----------
var CSS='#tr9{margin:14px 0 30px;max-width:860px;font-family:"Public Sans",system-ui,sans-serif;color:#141833}#tr9 *{box-sizing:border-box}'+
'.t9-h{font:800 clamp(22px,4vw,30px)/1.15 "Bricolage Grotesque","Public Sans",system-ui;margin:6px 0 12px}.t9-sub{margin:0 0 14px;font-size:15px;color:#4a4f68}'+
'.t9-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px;margin:0 0 18px}'+
'.t9-c{display:grid;grid-template-columns:52px 1fr;gap:2px 10px;align-items:center;text-align:left;padding:8px 12px;border:2px solid #141833;border-radius:15px 17px 14px 16px;background:#fff;box-shadow:3px 3px 0 #141833;cursor:pointer;font:inherit;color:#141833;min-height:66px;text-decoration:none!important}'+
'.t9-c img{grid-row:1/3;width:52px;height:52px;object-fit:contain;object-position:50% 100%}.t9-c .t9-fl{grid-row:1/3;display:flex;justify-content:center}.t9-fl svg{width:44px;height:30px;border-radius:4px;box-shadow:0 0 0 2px #141833}.t9-c b{font-size:15.5px;line-height:1.2}.t9-c span{font-size:12.5px;color:#4a4f68}'+
'.t9-c:hover,.t9-c:focus-visible{transform:translate(-1px,-2px);box-shadow:5px 5px 0 #7c5cff;outline:none}.t9-rec{background:#b8ff4a;grid-column:1/-1;box-shadow:5px 5px 0 #7c5cff}'+
'.t9-set{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}.t9-set button{padding:7px 12px;border:2px solid #141833;border-radius:10px 12px 9px 11px;background:#fff;font:800 13.5px "Public Sans",system-ui;color:#141833;cursor:pointer}.t9-set button[aria-pressed=true]{background:#141833;color:#fff}.t9-set small{flex-basis:100%;font-size:12.5px;color:#4a4f68}'+
'.t9-top{display:flex;align-items:center;gap:10px;margin:0 0 14px}.t9-x{width:40px;height:40px;border:2px solid #141833;border-radius:12px;background:#fff;font:800 18px system-ui;cursor:pointer;color:#141833}'+
'.t9-bar{flex:1;height:16px;border:2px solid #141833;border-radius:10px;background:#fff;overflow:hidden}.t9-bar i{display:block;height:100%;background:#b8ff4a;transition:width .35s}.t9-combo{font:800 14px "Public Sans";min-width:48px;text-align:right}'+
'.t9-q{border:2px solid #141833;border-radius:20px 22px 19px 21px;background:#fff;padding:16px;box-shadow:5px 5px 0 #141833}.t9-form{font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#5b3df5;margin:0 0 6px}'+
'.t9-p{font:700 clamp(17px,2.6vw,21px)/1.4 "Public Sans",system-ui;margin:0 0 14px}.t9-ctx{margin:0 0 12px;padding:10px 12px;border-radius:12px;background:#f3f1ff;font-size:16px}'+
'.t9-play{display:inline-flex;align-items:center;gap:8px;margin:0 8px 12px 0;padding:10px 14px;border:2px solid #141833;border-radius:14px;background:#b8ff4a;font:800 15px "Public Sans";color:#141833;cursor:pointer;box-shadow:3px 3px 0 #141833}.t9-play.slow{background:#fff}'+
'.t9-opts{display:grid;gap:8px}.t9-o{display:block;width:100%;text-align:left;padding:12px 14px;border:2px solid #141833;border-radius:13px 15px 12px 14px;background:#fff;font:600 16px/1.35 "Public Sans";color:#141833;cursor:pointer;box-shadow:2px 2px 0 #141833}.t9-o:hover{background:#f6f4ff}'+
'.t9-o.sel{background:#e9e4ff;border-color:#5b3df5}.t9-o.ok{background:#dcffc0;border-color:#1e8a52}.t9-o.no{background:#ffe0e4;border-color:#c0392b}.t9-o:disabled{cursor:default}'+
'.t9-tf{display:grid;grid-template-columns:1fr 1fr;gap:10px}.t9-tf .t9-o{text-align:center;font-weight:800;font-size:17px;padding:16px}'+
'.t9-in{width:100%;min-height:52px;padding:0 14px;border:2px solid #141833;border-radius:14px;font:600 18px "Public Sans";color:#141833;background:#fff}.t9-in:focus{outline:3px solid #b8ff4a}'+
'.t9-ans{min-height:58px;display:flex;flex-wrap:wrap;gap:8px;align-content:flex-start;padding:10px;border-bottom:2px dashed #c9c4ff;margin:0 0 12px}.t9-bank{display:flex;flex-wrap:wrap;gap:8px}'+
'.t9-tile{padding:9px 12px;border:2px solid #141833;border-radius:11px 13px 10px 12px;background:#fff;font:700 16px "Public Sans";color:#141833;cursor:pointer;box-shadow:2px 3px 0 #141833}.t9-tile.used{visibility:hidden}'+
'.t9-mx{display:grid;grid-template-columns:1fr 1fr;gap:8px}.t9-mx .t9-o{text-align:center;padding:10px}.t9-o.gone{opacity:.35;pointer-events:none;background:#dcffc0}'+
'.t9-ord{display:grid;gap:8px;counter-reset:o}.t9-ord .t9-o{display:flex;gap:10px;align-items:center}.t9-ord .t9-o b{flex:none;width:28px;height:28px;border-radius:50%;border:2px solid #141833;display:inline-flex;align-items:center;justify-content:center;font-size:13px}'+
'.t9-mic{display:flex;flex-direction:column;align-items:center;gap:10px;margin:8px 0}.t9-mic button{width:86px;height:86px;border-radius:50%;border:3px solid #141833;background:#b8ff4a;font-size:34px;cursor:pointer;box-shadow:4px 4px 0 #141833}.t9-mic button.rec{background:#ff7eb0;animation:t9p 1s ease-in-out infinite}@keyframes t9p{50%{transform:scale(1.08)}}'+
'.t9-heard{font-size:15px;text-align:center}.t9-heard .m{background:#dcffc0;border-radius:4px;padding:0 3px}.t9-heard .x{background:#ffe0e4;border-radius:4px;padding:0 3px;text-decoration:line-through}'+
'.t9-go{display:flex;justify-content:flex-end;gap:10px;margin:14px 0 0}.t9-btn{min-height:50px;padding:0 22px;border:2px solid #141833;border-radius:13px 15px 12px 14px;background:#b8ff4a;font:800 16px "Public Sans";color:#141833;cursor:pointer;box-shadow:3px 3px 0 #141833}.t9-btn:disabled{background:#e7e9f3;color:#8a8fa8;box-shadow:none}.t9-btn.w{background:#fff}'+
'.t9-fb{margin:14px 0 0;padding:14px;border:2px solid #141833;border-radius:16px;font-size:15.5px;line-height:1.5}.t9-fb.ok{background:#e9ffd8}.t9-fb.no{background:#fff0f2}.t9-fb b{display:block;font:800 18px "Bricolage Grotesque","Public Sans";margin-bottom:4px}'+
'.t9-end{text-align:center}.t9-big{font:800 52px/1 "Bricolage Grotesque","Public Sans";margin:8px 0}.t9-end img{width:120px;height:120px;object-fit:contain}'+
'.t9-chg{list-style:none;padding:0;margin:14px auto;max-width:520px;display:grid;gap:8px;text-align:left}.t9-chg li{display:grid;grid-template-columns:1fr 120px 44px;gap:10px;align-items:center;font-size:14.5px}.t9-chg i{display:block;height:12px;border-radius:6px;background:#e7e9f3;overflow:hidden}.t9-chg i b{display:block;height:100%;background:#5b3df5}'+
'.t9-note{font-size:13px;color:#4a4f68;margin:10px 0 0}@media(max-width:560px){.t9-grid{grid-template-columns:1fr 1fr}.t9-c{grid-template-columns:1fr;justify-items:center;text-align:center}.t9-c img,.t9-c .t9-fl{grid-row:auto}.t9-mx{gap:6px}.t9-chg li{grid-template-columns:1fr 80px 40px}}';
var st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);
function top(){var y=R.getBoundingClientRect().top+scrollY-80;if(Math.abs(scrollY-y)>40)window.scrollTo({top:Math.max(0,y),behavior:"smooth"})}
function settings(){var s='<div class="t9-set" role="group" aria-label="Einstellungen"><button type="button" data-o="listen" aria-pressed="'+OPT.listen+'">🎧 Hörübungen</button>'+
 (SR?'<button type="button" data-o="speak" aria-pressed="'+OPT.speak+'">🎤 Sprechübungen</button>':'')+'<button type="button" data-o="slow" aria-pressed="'+OPT.slow+'">🐢 Langsam sprechen</button>'+
 '<small>'+(SR?'Sprechübungen nutzen die Spracherkennung deines Browsers. In Chrome und Edge wird die Aufnahme dafür an den Dienst des Browserherstellers geschickt, in Safari an Apple. Stoffknacker erhält keine Aufnahmen.':'Sprechübungen: In diesem Browser gibt es keine Spracherkennung. In Chrome, Edge oder Safari kannst du auch sprechen üben.')+''+'</small></div>';return s}
function home(){var p=P(),rec=recommend();var h='<h2 class="t9-h">Was willst du trainieren?</h2>';
 if(rec)h+='<div class="t9-grid"><button type="button" class="t9-c t9-rec" data-go="'+rec.go+'">'+rec.img+'<b>Für dich empfohlen: '+esc(rec.t)+'</b><span>'+esc(rec.s)+'</span></button></div>';
 h+='<p class="t9-sub"><b>Fächer</b> · Auswahl, Rechnen, Paare, Reihenfolgen, Fehler finden und mehr</p><div class="t9-grid">'+IDX.subjects.map(function(s){var m=mastery("s:"+s.s);return'<button type="button" class="t9-c" data-go="S:'+s.s+'"><img src="'+L+s.w+'/neutral.webp?v=255" alt="" width="432" height="432" loading="lazy"><b>'+esc(s.n)+'</b><span>'+s.q.toLocaleString("de-CH")+' Aufgaben'+(m.n?' · '+m.m+' %':'')+'</span></button>'}).join("")+'</div>'+
 '<p class="t9-sub"><b>Sprachen</b> · Hören, Sprechen, Wörter, Sätze bauen, Grammatik und Gespräche</p><div class="t9-grid">'+IDX.languages.map(function(l){var m=mastery("L:"+l.c);return'<button type="button" class="t9-c" data-go="L:'+l.c+'"><span class="t9-fl">'+(FLAG[l.c]||"")+'</span><b>'+esc(l.n)+'</b><span>'+(l.v+l.s+l.g+l.d).toLocaleString("de-CH")+' Aufgaben'+(m.n?' · '+m.m+' %':'')+'</span></button>'}).join("")+'</div>'+
 '<h2 class="t9-h t9-h2">Einstellungen</h2>'+settings()+
 '<p class="t9-note">Jede Runde hat 10 bis 12 Aufgaben. Wiederholt wird, was fällig ist, geübt wird, wo du noch unsicher bist, und neue Aufgaben kommen in der Schwierigkeit, die zu dir passt. <a href="/mein-stand/">Mein Stand mit allen Stärken und Schwächen</a></p>';
 R.innerHTML=h}
function recommend(){var p=P(),best=null;Object.keys(p.sk).forEach(function(k){var m=/^c:([^/]+)\/(.+)$/.exec(k);if(!m)return;var s=p.sk[k];if(s[1]<3)return;var v=sig(s[0]);if(!best||v<best.v)best={v:v,subj:m[1],c:m[2]}});
 if(best&&IDX){var S=IDX.subjects.filter(function(x){return x.s===best.subj})[0];if(S){var ch=S.ch.filter(function(c){return c[0]===best.c})[0];return{go:"S:"+best.subj+":"+best.c,t:ch?ch[1]:S.n,s:S.n+' · bisher '+Math.round(best.v*100)+' %, hier lohnt sich Üben am meisten',img:'<img src="'+L+S.w+'/erklaert.webp?v=255" alt="" width="432" height="432">'}}}
 var lw=null;IDX&&IDX.languages.forEach(function(l){Object.keys(SKN).forEach(function(k){var s=sk("L:"+l.c+":"+k);if(s[1]>=3){var v=sig(s[0]);if(!lw||v<lw.v)lw={v:v,c:l.c,n:l.n,k:k}}})});
 if(lw)return{go:"L:"+lw.c,t:lw.n+": "+SKN[lw.k],s:"Deine schwächste Fertigkeit, bisher "+Math.round(lw.v*100)+" %",img:'<span class="t9-fl">'+(FLAG[lw.c]||"")+'</span>'};return null}
var SES=null;
function start(go){var parts=go.split(":");top();
 if(parts[0]==="L"){loadLang(parts[1]).then(function(){return clips(parts[1],planLang(parts[1]))}).then(function(qs){run({qs:qs.slice(0,12),scope:go,title:LANG[parts[1]].n})})}
 else loadSubj(parts[1]).then(function(){var qs=planSubject(parts[1],parts[2]||"");if(!qs.length){R.innerHTML='<p>Zu diesem Kapitel gibt es noch keine Aufgaben im Trainer. <a href="/trainieren/">Zur Auswahl</a></p>';return}run({qs:qs,scope:go})})}
function loading(){R.innerHTML='<p class="t9-sub">Aufgaben werden geladen …</p>'}
function loadSubj(s){if(BANK[s])return Promise.resolve();loading();return fetch("/assets/data/drill/"+s+".json").then(function(r){return r.json()}).then(function(d){BANK[s]=d})}
function loadLang(c){if(LANG[c])return Promise.resolve();loading();var l=IDX.languages.filter(function(x){return x.c===c})[0];return Promise.all([fetch(l.file).then(function(r){return r.json()}),fetch('/assets/audio/'+c+'/have.json').then(function(r){return r.ok?r.json():{s:[],w:0}}).catch(function(){return{s:[],w:0}})]).then(function(a){LANG[c]={n:l.n,bcp:l.bcp,pools:a[0].pools[0].value,have:new Set(a[1].s||[]),words:!!a[1].w}})}
function clips(code,qs){var L0=LANG[code];return Promise.all(qs.map(function(q){var t=q.say||q.sayFirst;if(!t)return q;return sha16(code+'|'+t.trim()).then(function(k){q.clip=k&&L0.have.has(k)?'/assets/audio/'+code+'/'+k+'.mp3':null;return q})})).then(function(a){return a.filter(function(q){return!(q.auto&&!q.clip)})})}
function run(s){SES={qs:s.qs,i:0,ok:0,combo:0,scope:s.scope,redo:[],before:snapshot(s.scope),t0:Date.now()};show()}
function snapshot(scope){var p=P(),o={};Object.keys(p.sk).forEach(function(k){o[k]=p.sk[k].slice()});return o}
function show(){var q=SES.qs[SES.i];if(!q)return finish();var pct=Math.round(SES.i/SES.qs.length*100);
 var h='<div class="t9-top"><button type="button" class="t9-x" data-a="quit" aria-label="Runde beenden">×</button><div class="t9-bar" role="progressbar" aria-valuenow="'+pct+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+pct+'%"></i></div><span class="t9-combo">'+(SES.combo>=3?"🔥 "+SES.combo:"")+'</span></div>';
 h+='<div class="t9-q"><p class="t9-form">'+esc(FORMN[q.form]||"")+'</p>'+body(q)+'<div class="t9-go"><button type="button" class="t9-btn w" data-a="skip">Weiss ich nicht</button><button type="button" class="t9-btn" data-a="check" disabled>Prüfen</button></div><div class="t9-fbw"></div></div>';
 R.innerHTML=h;wire(q);var bcp=q.bcp||"de-CH";
 if(q.clip&&(q.auto||q.sayFirst)&&OPT.listen)setTimeout(function(){sayQ(q,OPT.slow)},250);
 else if(false){var txt=q.read||"";var it=q.src;if(it&&it.o)txt+=". "+it.o.map(function(o,i){return String.fromCharCode(65+i)+": "+o}).join(". ");setTimeout(function(){say(txt,"de-DE",OPT.slow)},250)}}
function plays(q){if(!q.clip)return"";return'<button type="button" class="t9-play" data-say="n">🔊 Anhören</button><button type="button" class="t9-play slow" data-say="s">🐢 Langsam</button>'}
function body(q){var it=q.src,h="";
 if(q.lang){h+='<p class="t9-p">'+esc(q.prompt)+'</p>'+(q.ctx?'<p class="t9-ctx">«'+esc(q.ctx)+'»</p>':'')+(OPT.listen?plays(q):'');
  if(q.ui==="choice")h+='<div class="t9-opts'+(q.opts.length===2?' t9-tf':'')+'">'+q.opts.map(function(o,i){return'<button type="button" class="t9-o" data-i="'+i+'">'+esc(o)+'</button>'}).join("")+'</div>';
  else if(q.ui==="text")h+='<input class="t9-in" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" lang="'+q.bcp+'" placeholder="Hier eintippen" aria-label="Antwort">';
  else if(q.ui==="tiles")h+='<div class="t9-ans" aria-label="Deine Antwort"></div><div class="t9-bank">'+q.tiles.map(function(w,i){return'<button type="button" class="t9-tile" data-t="'+i+'">'+esc(w)+'</button>'}).join("")+'</div>';
  else if(q.ui==="match"){var L1=shuf(q.pairs.map(function(p,i){return[p[0],i]})),R1=shuf(q.pairs.map(function(p,i){return[p[1],i]}));h+='<div class="t9-mx">'+L1.map(function(x,k){return'<button type="button" class="t9-o" data-l="'+x[1]+'">'+esc(x[0])+'</button><button type="button" class="t9-o" data-r="'+R1[k][1]+'">'+esc(R1[k][0])+'</button>'}).join("")+'</div>'}
  else if(q.ui==="speak")h+='<p class="t9-ctx" lang="'+q.bcp+'">«'+esc(q.target)+'»<br><small>'+esc(q.de)+'</small></p><div class="t9-mic"><button type="button" data-a="mic" aria-label="Aufnahme starten">🎤</button><div class="t9-heard">Tippe aufs Mikrofon und sprich den Satz.</div></div>';
  return h}
 h+='<p class="t9-p">'+esc(it.p)+'</p>';
 if(it.t==="mc"||it.t==="tf"||it.t==="err")h+='<div class="t9-opts'+(it.t==="tf"?' t9-tf':'')+'">'+(it.t==="err"?it.o.map(function(o,i){return'<button type="button" class="t9-o" data-i="'+i+'">Schritt '+(i+1)+': '+esc(o)+'</button>'}).join(""):(q.ord=q.ord||(it.t==="tf"?[0,1]:shuf(it.o.map(function(_,i){return i}))),q.ord.map(function(i){return'<button type="button" class="t9-o" data-i="'+i+'">'+esc(it.o[i])+'</button>'}).join("")))+'</div>';
 else if(it.t==="multi"){q.ord=q.ord||shuf(it.o.map(function(_,i){return i}));h+='<p class="t9-sub">Mehrere Antworten können stimmen.</p><div class="t9-opts">'+q.ord.map(function(i){return'<button type="button" class="t9-o" data-m="'+i+'" aria-pressed="false">'+esc(it.o[i])+'</button>'}).join("")+'</div>'}
 else if(it.t==="num")h+='<input class="t9-in" type="text" inputmode="decimal" autocomplete="off" placeholder="Zahl eingeben'+(it.u?' ('+esc(it.u)+')':'')+'" aria-label="Zahl">';
 else if(it.t==="type")h+='<input class="t9-in" type="text" autocomplete="off" placeholder="Antwort eintippen" aria-label="Antwort">';
 else if(it.t==="order"){q.ord=q.ord||shuf(it.it.map(function(_,i){return i}));h+='<p class="t9-sub">Tippe die Schritte in der richtigen Reihenfolge an.</p><div class="t9-ans t9-ord"></div><div class="t9-opts">'+q.ord.map(function(i){return'<button type="button" class="t9-o" data-oi="'+i+'">'+esc(it.it[i])+'</button>'}).join("")+'</div>'}
 else if(it.t==="match"){var a=shuf(it.pr.map(function(p,i){return[p[0],i]})),b=shuf(it.pr.map(function(p,i){return[p[1],i]}));h+='<div class="t9-mx">'+a.map(function(x,k){return'<button type="button" class="t9-o" data-l="'+x[1]+'">'+esc(x[0])+'</button><button type="button" class="t9-o" data-r="'+b[k][1]+'">'+esc(b[k][0])+'</button>'}).join("")+'</div>'}
 return h}
var CUR=null;
function wire(q){CUR={q:q,sel:null,multi:{},tiles:[],order:[],ml:null,mdone:0,mwrong:0,heard:null};var chk=R.querySelector('[data-a="check"]'),inp=R.querySelector(".t9-in");
 if(inp){inp.addEventListener("input",function(){chk.disabled=!inp.value.trim()});inp.addEventListener("keydown",function(e){if(e.key==="Enter"&&inp.value.trim())check()});setTimeout(function(){try{inp.focus({preventScroll:true})}catch(e){}},50)}
 if(q.ui==="match"||(q.src&&q.src.t==="match"))chk.style.display="none"}
function check(){var q=CUR.q,it=q.src,y=false,given="",correct="",note="";
 if(q.lang){if(q.ui==="choice"){given=q.opts[CUR.sel];y=given===q.ans;correct=q.ans}
  else if(q.ui==="text"){given=R.querySelector(".t9-in").value;var r=gradeText(given,q.acc,q.strictAcc);y=r.y;note=r.note;correct=q.acc[0]}
  else if(q.ui==="tiles"){given=CUR.tiles.map(function(i){return q.tiles[i]}).join(" ");var r2=gradeText(given,[q.target],false);y=r2.y&&norm(given)===norm(q.target);correct=q.target}
  else if(q.ui==="match"){y=CUR.mwrong===0;correct=""}
  else if(q.ui==="speak"){y=CUR.heard&&CUR.heard.score>=.75;correct=q.target}}
 else{var t=it.t;if(t==="mc"||t==="tf"||t==="err"){y=CUR.sel===it.a;correct=it.o[it.a];if(!y&&it.w&&CUR.sel!=null&&it.w[CUR.sel])note=it.w[CUR.sel]}
  else if(t==="multi"){var g=Object.keys(CUR.multi).filter(function(k){return CUR.multi[k]}).map(Number).sort();y=JSON.stringify(g)===JSON.stringify(it.a);correct=it.a.map(function(i){return it.o[i]}).join(" · ")}
  else if(t==="num"){var v=parseNum(R.querySelector(".t9-in").value);y=v!=null&&Math.abs(v-it.a)<=Math.max(it.tol||0,Math.abs(it.a)*1e-6);correct=fmtNum(it.a)+(it.u?" "+it.u:"")}
  else if(t==="type"){var r3=gradeText(R.querySelector(".t9-in").value,it.acc,true);y=r3.y;note=r3.note;correct=it.a}
  else if(t==="order"){y=CUR.order.join()===it.it.map(function(_,i){return i}).join();correct=it.it.map(function(x,i){return(i+1)+". "+x}).join("<br>")}
  else if(t==="match"){y=CUR.mwrong===0}}
 finishQ(y,correct,note)}
function gradeText(g,acc,strict){var ng=norm(g),best=99,exact=false,accentOnly=false;(acc||[]).forEach(function(a){var na=norm(a);if(norm(g,true)===norm(a,true))exact=true;else if(ng===na)accentOnly=true;else best=Math.min(best,lev(ng,na))});
 if(exact)return{y:true};if(accentOnly)return{y:true,note:"Achte auf die Akzente."};var L0=norm(acc[0]).length;if(!strict&&L0>8&&best<=Math.max(1,Math.floor(L0/12)))return{y:true,note:"Fast perfekt, kleiner Tippfehler."};if(strict&&L0>10&&best===1)return{y:true,note:"Kleiner Tippfehler."};return{y:false}}
function parseNum(s){s=String(s||"").replace(/[’' ]/g,"").replace("−","-").replace(",",".");if(!/^-?\d*\.?\d+(e-?\d+)?$/i.test(s))return null;return parseFloat(s)}
function fmtNum(x){var s=Math.abs(x-Math.round(x))<1e-9?String(Math.round(x)):String(+x.toFixed(4));s=s.replace(".",",").replace("-","−");var p=s.split(",");p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g," ");return p.join(",")}
function finishQ(y,correct,note){var q=CUR.q,it=q.src;record(q,y);if(y){SES.ok++;SES.combo++}else{SES.combo=0;if(!q.redo){var c=Object.assign({},q);c.redo=1;c.ord=null;SES.redo.push(c)}}
 [].forEach.call(R.querySelectorAll(".t9-o,.t9-tile,.t9-in,[data-a=mic]"),function(b){b.disabled=true});
 if(q.ui==="choice"||(it&&(it.t==="mc"||it.t==="tf"||it.t==="err"))){[].forEach.call(R.querySelectorAll(".t9-o[data-i]"),function(b){var i=+b.dataset.i,ok=q.lang?q.opts[i]===q.ans:i===it.a;if(ok)b.classList.add("ok");else if(i===CUR.sel)b.classList.add("no")})}
 var ex=q.lang?q.expl:(it.e||"");var who=q.lang?"maya":(IDX.subjects.filter(function(s){return s.s===q.subj})[0]||{}).w||"frau-keller";
 var fb='<div class="t9-fb '+(y?"ok":"no")+'"><b>'+(y?pickMsg(["Richtig!","Stark!","Genau.","Sitzt!","Super."]):"Noch nicht.")+'</b>'+(note?'<p>'+esc(note)+'</p>':'')+(!y&&correct?'<p>Richtig ist: <strong>'+(it&&it.t==="order"?correct:esc(correct))+'</strong></p>':'')+(ex?'<p>'+esc(ex)+'</p>':'')+(q.lang&&q.clip&&OPT.listen?'<button type="button" class="t9-play" data-say="n">🔊 Nochmals anhören</button>':'')+'</div>';
 R.querySelector(".t9-fbw").innerHTML=fb;var go=R.querySelector(".t9-go");go.innerHTML='<button type="button" class="t9-btn" data-a="next">Weiter</button>';go.querySelector("button").focus({preventScroll:true});
 R.querySelector(".t9-fbw").scrollIntoView({block:"nearest",behavior:"smooth"})}
function pickMsg(a){return a[Math.floor(Math.random()*a.length)]}
function next(){SES.i++;if(SES.i>=SES.qs.length&&SES.redo.length){SES.qs=SES.qs.concat(SES.redo.splice(0,3))}show()}
function finish(){var p=P(),n=SES.qs.length,ok=SES.ok,pct=Math.round(ok/Math.max(1,n)*100);p.ss.unshift([Date.now(),SES.scope,n,ok]);p.ss.length=Math.min(p.ss.length,200);if(window.SKLearn)SKLearn.save();
 var keys=Object.keys(p.sk).filter(function(k){return SES.before[k]?p.sk[k][1]!==SES.before[k][1]:true}).filter(function(k){return/^(c:|L:[a-z]+:|f:)/.test(k)});
 var rows=keys.slice(0,8).map(function(k){var a=SES.before[k]?Math.round(sig(SES.before[k][0])*100):null,b=Math.round(sig(p.sk[k][0])*100);return'<li><span>'+esc(label(k))+'</span><i><b style="width:'+b+'%"></b></i><span>'+b+'%'+(a!=null&&b!==a?(b>a?' ▲':' ▼'):'')+'</span></li>'}).join("");
 var who=SES.scope[0]==="L"?"maya":"frau-keller";
 R.innerHTML='<div class="t9-end"><img src="'+L+who+'/'+(pct>=70?'erklaert':'fragt')+'.webp?v=255" alt="" width="432" height="432"><p class="t9-big">'+ok+' / '+n+'</p><p>'+(pct>=85?"Ausgezeichnet. Das sitzt.":pct>=60?"Gut gemacht. Die Fehler kommen in einer der nächsten Runden wieder.":"Dranbleiben lohnt sich. Wir wiederholen genau diese Aufgaben bald wieder.")+'</p>'+(rows?'<p class="t9-sub">Dein Stand nach dieser Runde</p><ul class="t9-chg">'+rows+'</ul>':'')+
  '<div class="t9-go" style="justify-content:center"><a class="t9-btn w" href="/mein-stand/" style="display:inline-flex;align-items:center;text-decoration:none">Mein Stand</a><button type="button" class="t9-btn" data-go="'+esc(SES.scope)+'">Nächste Runde</button></div><p class="t9-note"><a href="/trainieren/">Anderes Fach oder andere Sprache</a></p></div>';top()}
function label(k){var m;if((m=/^c:([^/]+)\/(.+)$/.exec(k))){var S=IDX.subjects.filter(function(x){return x.s===m[1]})[0];var ch=S&&S.ch.filter(function(c){return c[0]===m[2]})[0];return ch?ch[1]:m[2]}
 if((m=/^L:([a-z]+):(.+)$/.exec(k)))return(IDX.languages.filter(function(l){return l.c===m[1]})[0]||{n:m[1]}).n+": "+(SKN[m[2]]||m[2]);if((m=/^f:(.+)$/.exec(k)))return"Aufgabenform: "+(FORMN[m[1]]||m[1]);return k}
// ---------- events ----------
R.addEventListener("click",function(e){var b=e.target.closest("button,a");if(!b||!R.contains(b))return;var d=b.dataset;
 if(d.o){OPT[d.o]=!OPT[d.o];saveOpt();b.setAttribute("aria-pressed",String(OPT[d.o]));if(d.o==="speak"&&OPT.speak&&SR){try{navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&navigator.mediaDevices.getUserMedia({audio:true}).then(function(s){s.getTracks().forEach(function(t){t.stop()})}).catch(function(){})}catch(x){}}return}
 if(d.go){e.preventDefault();history.replaceState(null,"","/trainieren/?r="+encodeURIComponent(d.go));start(d.go);return}
 if(!CUR&&!SES)return;var q=CUR&&CUR.q,it=q&&q.src,chk=R.querySelector('[data-a="check"]');
 if(d.say){sayQ(q,d.say==="s"||OPT.slow);return}
 if(d.read){var txt=it.p;if(it.o)txt+=". "+it.o.map(function(o,i){return String.fromCharCode(65+i)+": "+o}).join(". ");say(txt,"de-DE",OPT.slow);return}
 if(d.a==="quit"){if(SYN)SYN.cancel();SES=null;CUR=null;home();top();return}
 if(d.a==="skip"){finishQ(false,q.lang?(q.ans||q.target||(q.acc&&q.acc[0])||""):(it.t==="mc"||it.t==="tf"||it.t==="err"?it.o[it.a]:it.t==="num"?fmtNum(it.a):it.t==="type"?it.a:it.t==="multi"?it.a.map(function(i){return it.o[i]}).join(" · "):it.t==="order"?it.it.map(function(x,i){return(i+1)+". "+esc(x)}).join("<br>"):""),"");return}
 if(d.a==="check"){check();return}
 if(d.a==="next"){next();return}
 if(d.i!=null&&!b.disabled){[].forEach.call(R.querySelectorAll(".t9-o[data-i]"),function(x){x.classList.toggle("sel",x===b)});CUR.sel=+d.i;chk.disabled=false;return}
 if(d.m!=null){CUR.multi[d.m]=!CUR.multi[d.m];b.setAttribute("aria-pressed",String(CUR.multi[d.m]));b.classList.toggle("sel",CUR.multi[d.m]);chk.disabled=!Object.keys(CUR.multi).some(function(k){return CUR.multi[k]});return}
 if(d.t!=null){var i=+d.t,ans=R.querySelector(".t9-ans");if(b.parentNode===ans){CUR.tiles.splice(CUR.tiles.indexOf(i),1);R.querySelector('.t9-bank [data-t="'+i+'"]').classList.remove("used");b.remove()}else{CUR.tiles.push(i);b.classList.add("used");var c=document.createElement("button");c.type="button";c.className="t9-tile";c.dataset.t=i;c.textContent=q.tiles[i];ans.appendChild(c);}chk.disabled=!CUR.tiles.length;return}
 if(d.oi!=null){var oi=+d.oi;CUR.order.push(oi);b.disabled=true;b.style.opacity=".35";var ord=R.querySelector(".t9-ord"),x=document.createElement("div");x.className="t9-o";x.innerHTML="<b>"+CUR.order.length+"</b>"+esc(it.it[oi]);ord.appendChild(x);chk.disabled=CUR.order.length<it.it.length;if(CUR.order.length===it.it.length)chk.disabled=false;return}
 if(d.l!=null||d.r!=null){var side=d.l!=null?"l":"r",idx=+(d.l!=null?d.l:d.r);var pairs=q.lang?q.pairs:it.pr;
  if(!CUR.ml||CUR.ml.side===side){[].forEach.call(R.querySelectorAll(".t9-mx .t9-o"),function(o){o.classList.remove("sel")});b.classList.add("sel");CUR.ml={side:side,idx:idx,el:b};return}
  var li=side==="l"?idx:CUR.ml.idx,ri=side==="r"?idx:CUR.ml.idx;var ok=li===ri||pairs[li][1]===pairs[ri][1];
  if(ok){b.classList.add("gone");CUR.ml.el.classList.add("gone");CUR.mdone++;}else{CUR.mwrong++;b.classList.add("no");CUR.ml.el.classList.add("no");setTimeout(function(){[].forEach.call(R.querySelectorAll(".t9-mx .no"),function(o){o.classList.remove("no","sel")})},600)}
  [].forEach.call(R.querySelectorAll(".t9-mx .sel"),function(o){o.classList.remove("sel")});CUR.ml=null;if(CUR.mdone===pairs.length)finishQ(CUR.mwrong===0,"",CUR.mwrong?CUR.mwrong+" Fehlversuch"+(CUR.mwrong>1?"e":"")+". Diese Paare kommen bald wieder.":"");return}
 if(d.a==="mic"){if(!SR){return}b.classList.add("rec");R.querySelector(".t9-heard").textContent="Ich höre zu …";listen(q.bcp,function(alts,err){b.classList.remove("rec");var hd=R.querySelector(".t9-heard");if(!alts){hd.textContent=err==="not-allowed"||err==="service-not-allowed"?"Das Mikrofon ist blockiert. Erlaube es in den Browser-Einstellungen oder schalte Sprechübungen aus.":err==="nosupport"?"Spracherkennung nicht verfügbar.":"Nichts gehört. Versuch es nochmals.";return}
  var best=null;alts.forEach(function(a){var s=speechScore(a,q.target);if(!best||s.score>best.score)best=s});CUR.heard=best;hd.innerHTML="Gehört: "+best.html+"<br><b>"+Math.round(best.score*100)+" % erkannt</b>";chk.disabled=false})}
});
function speechScore(heard,target){var hw=norm(heard).split(" "),tw=norm(target).split(" "),used={},m=0;var html=tw.map(function(w){var j=hw.findIndex(function(h,k){return!used[k]&&(h===w||(w.length>4&&lev(h,w)<=1))});if(j>=0){used[j]=1;m++;return'<span class="m">'+esc(w)+'</span>'}return'<span class="x">'+esc(w)+'</span>'}).join(" ");return{score:tw.length?m/tw.length:0,html:html}}
// ---------- boot ----------
R.innerHTML='<p class="t9-sub">Einen Moment …</p>';
var kh=document.querySelector("main .skt-hero");if(kh)kh.remove();
Promise.all([fetch("/assets/data/drill/index.json").then(function(r){return r.json()}),window.SKLearn?SKLearn.ready:Promise.resolve()]).then(function(a){IDX=a[0];
 var u=new URLSearchParams(location.search),go=u.get("r")||(u.get("sprache")?"L:"+u.get("sprache"):u.get("fach")?"S:"+u.get("fach")+(u.get("k")?":"+u.get("k"):""):"");
 if(!go&&u.get("k")){var k=u.get("k");IDX.subjects.forEach(function(s){if(s.ch.some(function(c){return c[0]===k}))go="S:"+s.s+":"+k})}
 if(go&&((go[0]==="L"&&IDX.languages.some(function(l){return"L:"+l.c===go}))||(go[0]==="S"&&IDX.subjects.some(function(s){return s.s===go.split(":")[1]}))))start(go);else home()}).catch(function(){R.innerHTML='<p>Der Trainer konnte nicht geladen werden. Bitte lade die Seite neu.</p>'});
window.SKTrain={start:start,plan:{subj:planSubject,lang:planLang},home:home};
})();
