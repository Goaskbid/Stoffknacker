/*! © 2026 Stoffknacker. Vokabeltrainer, Wortschatztest, Einstufung und Prüfungsbereitschaft. */
(function(){"use strict";
var KEY="stoffknacker-vokabeln-v1",SKEY="stoffknacker-sprachstand-v1",LEV=["A1","A2","B1","B2","C1"],GAP=[0,0,1,3,7,16,35];
var VOICE={en:"en-GB",fr:"fr-FR",it:"it-IT",es:"es-ES"},NAME={en:"Englisch",fr:"Französisch",it:"Italienisch",es:"Spanisch"};
function ld(k){try{return JSON.parse(localStorage.getItem(k)||"{}")||{}}catch(e){return{}}}
function sv(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function day(){return Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5)}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function norm(t){return String(t).toLowerCase().replace(/\(.*?\)/g,"").replace(/^(the|to|a|an|le|la|les|l'|un|une|il|lo|gli|i|uno|una|el|los|las)\s+/,"").replace(/[.,;!?¿¡]/g,"").replace(/\s+/g," ").trim()}
function bare(t){return norm(t).normalize("NFD").replace(/[̀-ͯ]/g,"")}
function buzz(ok){try{navigator.vibrate&&navigator.vibrate(ok?18:[30,40,30])}catch(e){}}
var voices=[];function loadV(){try{voices=speechSynthesis.getVoices()}catch(e){}}
if("speechSynthesis"in window){loadV();try{speechSynthesis.onvoiceschanged=loadV}catch(e){}}
function pickVoice(lang){var L=VOICE[lang]||lang,pref=/natural|neural|online|premium|enhanced|google/i;
 var c=voices.filter(function(v){return v.lang&&v.lang.replace("_","-").toLowerCase().indexOf(L.slice(0,2).toLowerCase())===0});
 c.sort(function(a,b){return(pref.test(b.name)?2:0)+(b.lang.replace("_","-")===L?1:0)-((pref.test(a.name)?2:0)+(a.lang.replace("_","-")===L?1:0))});return c[0]||null}
function skDevNote(){if(skDevNote.d)return;skDevNote.d=1;try{var n=document.createElement("p");n.className="ska-note";n.setAttribute("role","status");n.setAttribute("style","position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147483000;max-width:min(92vw,420px);margin:0;padding:10px 14px;border-radius:12px;background:#141833;color:#fff;font:600 14px/1.35 system-ui,sans-serif;text-align:center");n.textContent="Für diesen Text gibt es keine Aufnahme. Dein Gerät liest ihn vor.";document.body.appendChild(n);setTimeout(function(){n.remove()},4500)}catch(e){}}function say(text,lang,rate,done){var slow=!!(rate&&rate<.85);if(window.SKAudio){SKAudio.say(lang,text,{slow:slow}).then(function(ok){if(ok){done&&done(true);return}skDevNote();devSay(text,lang,slow?.7:rate,done)});return true}return devSay(text,lang,rate,done)}
function devSay(text,lang,rate,done){if(!("speechSynthesis"in window)){done&&done(false);return false}
 try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(String(text).replace(/\(.*?\)/g,""));var v=pickVoice(lang);if(v)u.voice=v;u.lang=v?v.lang:(VOICE[lang]||lang);u.rate=rate||.9;
 u.onend=function(){done&&done(true)};u.onerror=function(){done&&done(false)};speechSynthesis.speak(u);return true}catch(e){done&&done(false);return false}}
window.SK239say=say;
/* ---------------- Vokabeltrainer ---------------- */
function Trainer(root){
 var lang=root.dataset.lang,src=root.dataset.src,items=[],st=ld(KEY),S=st[lang]||(st[lang]={w:{},days:[]}),cur=null,mode="karte",level=root.dataset.level||"A1",dir="f";
 function save(){st[lang]=S;sv(KEY,st)}
 function known(w){var x=S.w[w];return x&&x.b>=3}
 function stats(){var by={};LEV.forEach(function(l){by[l]={n:0,k:0}});items.forEach(function(it){var b=by[it[2]];if(!b)return;b.n++;if(known(it[0]))b.k++});return by}
 function due(){var d=day();return items.filter(function(it){var x=S.w[it[0]];return x&&x.d<=d&&x.b<6})}
 function head(){var by=stats(),tot=0,kn=0;LEV.forEach(function(l){tot+=by[l].n;kn+=by[l].k});
  var streak=0,d=day(),days=S.days||[];while(days.indexOf(d-streak)>=0)streak++;
  return '<div class="v-stat"><div><b>'+kn+'</b><span>Wörter sicher</span></div><div><b>'+due().length+'</b><span>heute fällig</span></div><div><b>'+streak+'</b><span>Tage in Folge</span></div><div><b>'+tot+'</b><span>Wörter im Trainer</span></div></div>'+
  '<div class="v-lev" role="group" aria-label="Stufe wählen">'+LEV.filter(function(l){return by[l].n}).map(function(l){var p=Math.round(100*by[l].k/Math.max(1,by[l].n));
   return '<button type="button" class="v-lb'+(l===level?" on":"")+'" data-l="'+l+'" aria-pressed="'+(l===level)+'"><b>'+l+'</b><small>'+by[l].k+' / '+by[l].n+'</small><i style="--p:'+p+'%"></i></button>'}).join("")+'</div>'}
 function menu(){root.innerHTML=head()+
  '<div class="v-modes" role="group" aria-label="Übungsart"><button type="button" data-m="karte" class="'+(mode==="karte"?"on":"")+'">🃏 Karteikarten</button><button type="button" data-m="wahl" class="'+(mode==="wahl"?"on":"")+'">✅ Auswahl</button><button type="button" data-m="schreiben" class="'+(mode==="schreiben"?"on":"")+'">⌨️ Schreiben</button><button type="button" data-m="hoeren" class="'+(mode==="hoeren"?"on":"")+'">🎧 Hören</button></div>'+
  '<div class="v-go"><button type="button" class="v-start">▶ 10 Wörter üben ('+level+')</button>'+(due().length?'<button type="button" class="v-due">↻ '+due().length+' fällige wiederholen</button>':"")+'<button type="button" class="v-dir">Richtung: '+(dir==="f"?NAME[lang]+" → Deutsch":"Deutsch → "+NAME[lang])+'</button></div>'+
  '<details class="v-list"><summary>Wortliste '+level+' ansehen</summary><ul>'+items.filter(function(i){return i[2]===level}).map(function(i){return '<li><button type="button" class="v-say" data-w="'+esc(i[0])+'" aria-label="Aussprache">🔊</button> <b>'+esc(i[0])+'</b> '+esc(i[1])+(known(i[0])?' <span class="v-ok">✓</span>':"")+'</li>'}).join("")+'</ul></details>'}
 var Q=[],qi=0,right=0;
 function session(list){Q=list.slice(0,10);qi=0;right=0;if(!Q.length){root.querySelector(".v-go").insertAdjacentHTML("beforeend",'<p class="v-msg">Für diese Stufe ist gerade nichts offen. Wähle eine andere Stufe.</p>');return}show()}
 function newOnes(){var d=day();var fresh=items.filter(function(i){return i[2]===level&&!S.w[i[0]]});var dueL=due().filter(function(i){return i[2]===level});return shuf(dueL).concat(fresh).slice(0,10)}
 function opts(it){var pool=items.filter(function(i){return i[2]===it[2]&&i[0]!==it[0]&&i[1]!==it[1]});return shuf([it].concat(shuf(pool).slice(0,3)))}
 function prog(){return '<div class="v-pg"><span style="width:'+Math.round(100*qi/Q.length)+'%"></span></div><p class="v-n">'+(qi+1)+' / '+Q.length+'</p>'}
 function front(it){return dir==="f"?it[0]:it[1]} function back(it){return dir==="f"?it[1]:it[0]}
 function ex(it){return it[3]?'<p class="v-ex"><button type="button" class="v-say" data-w="'+esc(it[3])+'" aria-label="Beispielsatz anhören">🔊</button><button type="button" class="v-say v-slow" data-slow="1" data-w="'+esc(it[3])+'" aria-label="Beispielsatz langsam anhören">🐢</button><button type="button" class="v-say v-slow" data-slow="1" data-w="'+esc(it[3])+'" aria-label="Beispielsatz langsam anhören">🐢</button> <i>'+esc(it[3])+'</i>'+(it[4]?'<br><small>'+esc(it[4])+'</small>':"")+'</p>':""}
 function show(){cur=Q[qi];var it=cur,h=prog();try{window.SKAudio&&SKAudio.prefetch(lang,Q.slice(qi,qi+4).map(function(x){return x[0]}))}catch(e){}try{window.SKAudio&&SKAudio.prefetch(lang,Q.slice(qi,qi+4).map(function(x){return x[0]}))}catch(e){}
  if(mode==="karte"){h+='<div class="v-card" tabindex="0"><p class="v-w">'+esc(front(it))+'</p>'+(dir==="f"?'<span class="v-pl"><span class="v-pl"><button type="button" class="v-say big" data-w="'+esc(it[0])+'">🔊 Anhören</button><button type="button" class="v-say big v-slow" data-slow="1" data-w="'+esc(it[0])+'">🐢 Langsam</button></span><button type="button" class="v-say big v-slow" data-slow="1" data-w="'+esc(it[0])+'">🐢 Langsam</button></span>':"")+'<button type="button" class="v-flip">Umdrehen</button></div>'}
  else if(mode==="wahl"||mode==="hoeren"){var o=opts(it);h+='<div class="v-card">'+(mode==="hoeren"?'<span class="v-pl"><span class="v-pl"><button type="button" class="v-say big" data-w="'+esc(it[0])+'">🔊 Nochmals hören</button><button type="button" class="v-say big v-slow" data-slow="1" data-w="'+esc(it[0])+'">🐢 Langsam wiederholen</button></span><button type="button" class="v-say big v-slow" data-slow="1" data-w="'+esc(it[0])+'">🐢 Langsam wiederholen</button></span><p class="v-hint">Was bedeutet das Wort?</p>':'<p class="v-w">'+esc(front(it))+'</p>')+
   '<div class="v-o">'+o.map(function(x){return '<button type="button" data-ok="'+(x===it?1:0)+'">'+esc(mode==="hoeren"||dir==="f"?x[1]:x[0])+'</button>'}).join("")+'</div></div>';
   if(mode==="hoeren")setTimeout(function(){say(it[0],lang)},250)}
  else{h+='<div class="v-card"><p class="v-w">'+esc(it[1])+'</p><label class="v-in"><span>Auf '+NAME[lang]+':</span><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" lang="'+lang+'"></label><button type="button" class="v-check">Prüfen</button></div>'}
  root.innerHTML=h;var f=root.querySelector("input");f&&f.focus()}
 function grade(ok,msg){var x=S.w[cur[0]]||{b:0,d:0,c:0};x.b=ok?Math.min(6,x.b+1):1;x.d=day()+(ok?GAP[x.b]:0);x.c=(x.c||0)+(ok?1:0);S.w[cur[0]]=x;if(S.days.indexOf(day())<0)S.days.push(day());S.days=S.days.slice(-400);save();if(ok)right++;buzz(ok);
  var card=root.querySelector(".v-card");card.insertAdjacentHTML("beforeend",'<div class="v-fb '+(ok?"ok":"no")+'"><b>'+(ok?"Richtig!":"Nicht ganz.")+'</b> '+esc(cur[0])+' = '+esc(cur[1])+(msg?'<br><small>'+esc(msg)+'</small>':"")+ex(cur)+'<button type="button" class="v-next">Weiter →</button></div>');root.querySelector(".v-next").focus()}
 function next(){qi++;if(qi<Q.length)show();else{root.innerHTML='<div class="v-end"><p class="v-big">'+right+' von '+Q.length+' richtig</p><p>'+(right===Q.length?"Perfekt. Die Wörter kommen in ein paar Tagen zur Kontrolle wieder.":right>=Q.length*.7?"Gut gemacht. Falsche Wörter kommen gleich nochmals dran.":"Dranbleiben: Falsche Wörter wiederholst du heute nochmals.")+'</p><button type="button" class="v-back">Zurück zur Übersicht</button></div>'}}
 root.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
  if(b.classList.contains("v-say")){say(b.dataset.w,lang,b.dataset.slow?.7:0);return}
  if(b.dataset.l){level=b.dataset.l;menu();return} if(b.dataset.m){mode=b.dataset.m;menu();return}
  if(b.classList.contains("v-dir")){dir=dir==="f"?"b":"f";menu();return}
  if(b.classList.contains("v-start")){session(newOnes());return} if(b.classList.contains("v-due")){session(shuf(due()));return}
  if(b.classList.contains("v-flip")){var c=root.querySelector(".v-card");c.innerHTML='<p class="v-w">'+esc(front(cur))+'</p><p class="v-b">'+esc(back(cur))+'</p>'+ex(cur)+'<div class="v-o two"><button type="button" class="v-know" data-k="1">✓ Gewusst</button><button type="button" class="v-know" data-k="0">✗ Noch nicht</button></div>';return}
  if(b.classList.contains("v-know")){var x=S.w[cur[0]]||{b:0,d:0,c:0},ok=b.dataset.k==="1";x.b=ok?Math.min(6,x.b+1):1;x.d=day()+(ok?GAP[x.b]:0);S.w[cur[0]]=x;if(S.days.indexOf(day())<0)S.days.push(day());save();if(ok)right++;buzz(ok);next();return}
  if(b.dataset.ok!==undefined&&!b.disabled){root.querySelectorAll(".v-o button").forEach(function(z){z.disabled=true;if(z.dataset.ok==="1")z.classList.add("ok")});if(b.dataset.ok!=="1")b.classList.add("no");grade(b.dataset.ok==="1");return}
  if(b.classList.contains("v-check")){var inp=root.querySelector("input"),v=inp.value;if(!v.trim()){inp.focus();return}inp.disabled=true;b.disabled=true;
   var targets=cur[0].split(/[\/;,]| oder /).map(norm),ok2=targets.indexOf(norm(v))>=0,near=!ok2&&targets.map(function(t){return t.normalize("NFD").replace(/[̀-ͯ]/g,"")}).indexOf(bare(v))>=0;
   grade(ok2||near,near?"Fast: Achte auf die Akzente.":(ok2?"":"Du hast geschrieben: "+v));return}
  if(b.classList.contains("v-next")){next();return} if(b.classList.contains("v-back")){menu();return}
 });
 root.addEventListener("keydown",function(e){if(e.key==="Enter"&&e.target.tagName==="INPUT"){var c=root.querySelector(".v-check");c&&!c.disabled&&c.click()}});
 root.innerHTML='<p class="v-msg">Wortschatz wird geladen …</p>';
 fetch(src).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){items=d.items;menu()}).catch(function(){root.innerHTML='<p class="v-msg">Der Wortschatz konnte nicht geladen werden. Prüfe die Verbindung und lade die Seite neu.</p>'});
 root.SK={items:function(){return items}};
}
/* ---------------- Wortschatztest: Schätzung der Wortschatzgrösse ---------------- */
function SizeTest(root){var lang=root.dataset.lang,src=root.dataset.src,items=[];
 root.innerHTML='<button type="button" class="v-start">Wortschatztest starten (40 Wörter, 4 Minuten)</button><p class="v-hint">Du siehst Wörter aus allen Stufen und wählst die Bedeutung. «Weiss ich nicht» ist besser als Raten: So wird die Schätzung genau.</p>';
 root.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
  if(b.classList.contains("v-start")){fetch(src).then(function(r){return r.json()}).then(function(d){items=d.items;run()});return}});
 function run(){var Qs=[];LEV.forEach(function(l){var p=shuf(items.filter(function(i){return i[2]===l}));Qs=Qs.concat(p.slice(0,8).map(function(it){return{it:it,l:l}}))});var i=0,res={};LEV.forEach(function(l){res[l]={r:0,n:0}});
  function q(){if(i>=Qs.length)return done();var x=Qs[i],pool=shuf(items.filter(function(z){return z[2]===x.l&&z[0]!==x.it[0]})).slice(0,3),o=shuf([x.it].concat(pool));
   root.innerHTML='<div class="v-pg"><span style="width:'+Math.round(100*i/Qs.length)+'%"></span></div><div class="v-card"><p class="v-n">'+(i+1)+' / '+Qs.length+'</p><p class="v-w">'+esc(x.it[0])+'</p><div class="v-o">'+o.map(function(z){return '<button type="button" data-ok="'+(z===x.it?1:0)+'">'+esc(z[1])+'</button>'}).join("")+'<button type="button" data-ok="x" class="v-idk">Weiss ich nicht</button></div></div>'}
  root.onclick=function(e){var b=e.target.closest("button[data-ok]");if(!b)return;var x=Qs[i];if(x.l&&res[x.l]){res[x.l].n++;if(b.dataset.ok==="1")res[x.l].r++}i++;q()};
  function done(){root.onclick=null;var by={},est=0,tot=0;LEV.forEach(function(l){var n=items.filter(function(z){return z[2]===l}).length,r=res[l];var p=r.n?Math.max(0,(r.r-(r.n-r.r)/3)/r.n):0;by[l]=Math.round(p*100);est+=p*n;tot+=n});
   var lev="unter A1";LEV.forEach(function(l,ix){var ok=LEV.slice(0,ix+1).every(function(z){return by[z]>=70});if(ok&&items.some(function(z){return z[2]===l}))lev=l});
   var S=ld(SKEY);S[lang]=S[lang]||{};S[lang].vocab={est:Math.round(est),by:by,lev:lev,date:new Date().toISOString().slice(0,10)};sv(SKEY,S);
   root.innerHTML='<div class="v-end"><p class="v-big">Geschätzter Wortschatz: rund '+Math.round(est/50)*50+' Wörter</p><p>Dein Wortschatz reicht sicher bis <b>'+lev+'</b>.</p><ul class="v-bars">'+LEV.filter(function(l){return items.some(function(z){return z[2]===l})}).map(function(l){return '<li><b>'+l+'</b><span><i style="width:'+by[l]+'%"></i></span>'+by[l]+' %</li>'}).join("")+'</ul><p class="v-hint">Für eine sichere Stufe brauchst du rund 70 % der Wörter dieser Stufe und aller tieferen. Das Ergebnis fliesst in den Niveau-Check ein.</p><button type="button" class="v-start">Nochmals testen</button></div>';
   document.dispatchEvent(new CustomEvent("sk239-stand"))}
  q()}
}
/* ---------------- Einstufung (Grammatik und Lesen) ---------------- */
function LevelCheck(root){var lang=root.dataset.lang,data=JSON.parse(root.querySelector("script").textContent),Q=data.items,i=0,res={};
 root.innerHTML='<button type="button" class="v-start">Einstufungstest starten ('+Q.length+' Fragen, etwa 10 Minuten)</button><p class="v-hint">Die Fragen werden schwieriger: von A2 bis C1. Wähle «Weiss ich nicht», wenn du die Antwort nicht kennst.</p>';
 root.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
  if(b.classList.contains("v-start")){i=0;res={};q();return}
  if(b.dataset.ok!==undefined&&!b.disabled){var x=Q[i];res[x.l]=res[x.l]||{r:0,n:0};res[x.l].n++;var ok=b.dataset.ok==="1";if(ok)res[x.l].r++;
   root.querySelectorAll(".v-o button").forEach(function(z){z.disabled=true;if(z.dataset.ok==="1")z.classList.add("ok")});if(!ok&&b.dataset.ok==="0")b.classList.add("no");buzz(ok);
   root.querySelector(".v-card").insertAdjacentHTML("beforeend",'<div class="v-fb '+(ok?"ok":"no")+'">'+(x.e?esc(x.e):"")+'<button type="button" class="v-next">Weiter →</button></div>');return}
  if(b.classList.contains("v-next")){i++;i<Q.length?q():done();return}});
 function q(){var x=Q[i];root.innerHTML='<div class="v-pg"><span style="width:'+Math.round(100*i/Q.length)+'%"></span></div><div class="v-card"><p class="v-n">'+(i+1)+' / '+Q.length+' · Stufe '+x.l+'</p><p class="v-q">'+esc(x.q).replace(/___/g,'<span class="v-gap">___</span>')+'</p><div class="v-o">'+x.o.map(function(o,k){return '<button type="button" data-ok="'+(k===x.a?1:0)+'" lang="'+lang+'">'+esc(o)+'</button>'}).join("")+'<button type="button" data-ok="x" class="v-idk">Weiss ich nicht</button></div></div>'}
 function done(){var lev="unter A2",by={};["A2","B1","B2","C1"].forEach(function(l){var r=res[l]||{r:0,n:0};by[l]=r.n?Math.round(100*r.r/r.n):0});
  ["A2","B1","B2","C1"].forEach(function(l,ix){if(["A2","B1","B2","C1"].slice(0,ix+1).every(function(z){return by[z]>=70}))lev=l});
  var S=ld(SKEY);S[lang]=S[lang]||{};S[lang].check={by:by,lev:lev,date:new Date().toISOString().slice(0,10)};sv(SKEY,S);
  root.innerHTML='<div class="v-end"><p class="v-big">Dein Niveau in Grammatik und Lesen: '+lev+'</p><ul class="v-bars">'+Object.keys(by).map(function(l){return '<li><b>'+l+'</b><span><i style="width:'+by[l]+'%"></i></span>'+by[l]+' %</li>'}).join("")+'</ul><p class="v-hint">Eine Stufe gilt als erreicht, wenn du dort und in allen tieferen Stufen mindestens 70 % richtig hast.</p><button type="button" class="v-start">Nochmals</button></div>';
  document.dispatchEvent(new CustomEvent("sk239-stand"))}
}
/* ---------------- Prüfungsbereitschaft ---------------- */
function Ready(root){var lang=root.dataset.lang,target=root.dataset.target,exam=root.dataset.exam,tasks=JSON.parse(root.dataset.tasks||"[]");var R=["A1","A2","B1","B2","C1"];
 function rk(l){var i=R.indexOf(l);return i<0?-1:i}
 function draw(){var S=(ld(SKEY)[lang])||{},v=S.vocab,c=S.check,ck=(ld(SKEY).checks||{})[exam]||{};var t=rk(target);
  var vOk=v&&rk(v.lev)>=t,cOk=c&&rk(c.lev)>=t,done=tasks.filter(function(k){return ck[k]}).length,pOk=done>=tasks.length;
  var verdict=(vOk&&cOk&&pOk)?["ja","Deine Übungen zeigen Stufe "+target+".","Wortschatz, Grammatik und alle Prüfungsteile sitzen. Übe zur Sicherheit ein ganzes Übungsset mit Uhr."]:
   ((v&&c)&&(rk(v.lev)>=t-1&&rk(c.lev)>=t-1))?["fast","Fast auf Stufe "+target+".","Es fehlt noch wenig. Arbeite die roten Punkte unten ab."]:
   (!v||!c)?["offen","Noch keine Einschätzung.","Mach zuerst den Wortschatztest und den Einstufungstest. Beides dauert zusammen rund 15 Minuten."]:["nein","Noch nicht auf Stufe "+target+".","Mit den Schritten unten holst du auf. Plane mehrere Wochen ein und teste dich danach neu."];
  root.innerHTML='<p class="v-hint">Selbsteinschätzung aus deinen Übungen bei Stoffknacker, keine Vorhersage eines Prüfungsresultats.</p><div class="v-ready '+verdict[0]+'"><p class="v-big">'+verdict[1]+'</p><p>'+verdict[2]+'</p><ul>'+
   '<li class="'+(vOk?"ok":"no")+'">Wortschatz: '+(v?"reicht bis "+v.lev+" (rund "+Math.round(v.est/50)*50+" Wörter)":"noch nicht getestet")+' · Ziel '+target+'</li>'+
   '<li class="'+(cOk?"ok":"no")+'">Grammatik und Lesen: '+(c?"Niveau "+c.lev:"noch nicht getestet")+' · Ziel '+target+'</li>'+
   '<li class="'+(pOk?"ok":"no")+'">Prüfungsteile geübt: '+done+' von '+tasks.length+'</li></ul>'+steps(v,c,vOk,cOk,pOk,t)+'</div>'}
 function steps(v,c,vOk,cOk,pOk,t){var F={en:"englisch",fr:"franzoesisch",it:"italienisch",es:"spanisch"},out=[];
  if(!vOk){var nx=v?R[Math.min(t,rk(v.lev)+1)]||R[0]:R[0];out.push('<li>Wortschatz: Übe im <a href="/sprachen/'+lang+'/wortschatz/">Trainer</a> die Stufe '+(v?nx:"A1")+', jeden Tag 10 Wörter. Danach den Wortschatztest wiederholen.</li>')}
  if(!cOk)out.push('<li>Grammatik: Arbeite die Kapitel in <a href="/lernen/'+F[lang]+'/">'+({en:"Englisch",fr:"Französisch",it:"Italienisch",es:"Spanisch"})[lang]+'</a> durch und mach dann den Einstufungstest nochmals.</li>');
  if(!pOk)out.push('<li>Prüfungsteile: Bearbeite unten alle fünf Übungen und hake sie ab.</li>');
  return out.length?'<p><b>So geht es weiter:</b></p><ol>'+out.join("")+'</ol>':""}
 document.addEventListener("sk239-stand",draw);document.addEventListener("change",function(e){var x=e.target;if(x.matches&&x.matches("input[data-task]")){var S=ld(SKEY);S.checks=S.checks||{};S.checks[exam]=S.checks[exam]||{};S.checks[exam][x.dataset.task]=x.checked;sv(SKEY,S);draw()}});
 var S=ld(SKEY),ck=((S.checks||{})[exam])||{};document.querySelectorAll("input[data-task]").forEach(function(x){x.checked=!!ck[x.dataset.task]});draw()}
/* ---------------- Übungsbausteine: Auswahl, Hören, Schreiben, Sprechen ---------------- */
function MC(root){root.addEventListener("click",function(e){var b=e.target.closest(".mc-o button");if(!b||b.disabled)return;var box=b.closest(".mc-q");box.querySelectorAll("button").forEach(function(z){z.disabled=true;if(z.dataset.ok==="1")z.classList.add("ok")});var ok=b.dataset.ok==="1";if(!ok)b.classList.add("no");buzz(ok);var ex=box.querySelector(".mc-e");if(ex)ex.hidden=false;
  var all=root.querySelectorAll(".mc-q"),fin=root.querySelectorAll(".mc-q button.ok").length;if(Array.prototype.every.call(all,function(q){return q.querySelector("button:disabled")})){var r=root.querySelectorAll(".mc-q button.no").length;var s=root.querySelector(".mc-s");if(s){s.hidden=false;s.textContent=(all.length-r)+" von "+all.length+" richtig."}}})}
function Listen(root){var lang=root.dataset.lang,t=root.querySelector(".ls-t").textContent,n=0;root.querySelector(".ls-play").addEventListener("click",function(){n++;var b=this;b.textContent="🔊 Läuft …";var ok=say(t,lang,.92,function(){b.textContent=n>=2?"🔊 Nochmals anhören":"🔊 Zum zweiten Mal anhören"});if(!ok){b.textContent="Keine Gerätestimme verfügbar";root.querySelector(".ls-tx").open=true}})}
function Write(root){var ta=root.querySelector("textarea"),c=root.querySelector(".wr-c"),min=+root.dataset.min,max=+root.dataset.max;function upd(){var n=(ta.value.trim().match(/\S+/g)||[]).length;c.textContent=n+" Wörter (verlangt: "+min+"–"+max+")";c.className="wr-c "+(n>=min&&n<=max?"ok":n>max?"no":"")}ta.addEventListener("input",upd);upd()}
function Timer(root){var b=root.querySelector(".tm-b"),out=root.querySelector(".tm-o"),sec=+root.dataset.sec,h=null;b.addEventListener("click",function(){if(h){clearInterval(h);h=null;b.textContent="▶ Uhr starten";return}var s=sec;b.textContent="■ Stopp";out.textContent=fmt(s);h=setInterval(function(){s--;out.textContent=fmt(Math.max(0,s));if(s<=0){clearInterval(h);h=null;b.textContent="▶ Uhr starten";buzz(true)}},1000)});function fmt(s){return Math.floor(s/60)+":"+("0"+s%60).slice(-2)}}
function init(){document.querySelectorAll(".sk239-voc").forEach(Trainer);document.querySelectorAll(".sk239-size").forEach(SizeTest);document.querySelectorAll(".sk239-check").forEach(LevelCheck);
 document.querySelectorAll(".sk239-mc").forEach(MC);document.querySelectorAll(".sk239-listen").forEach(Listen);document.querySelectorAll(".sk239-write").forEach(Write);document.querySelectorAll(".sk239-timer").forEach(Timer);document.querySelectorAll(".sk239-ready").forEach(Ready)}
document.readyState==="loading"?document.addEventListener("DOMContentLoaded",init):init();
})();
