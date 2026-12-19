/*! © 2026 Stoffknacker. Sprachstands-Tests. Eigene Texte und Aufgaben. */
(function(){"use strict";
var root=document.getElementById("sk-mock");if(!root)return;
var D;try{D=JSON.parse(document.getElementById("sk-mock-data").textContent)}catch(e){return}
var LANG=D.lang||"en",KEY="sk-mock:"+D.slug,SECS=D.sections;
/* ---------- helpers ---------- */
function el(t,c,h){var n=document.createElement(t);if(c)n.className=c;if(h!=null)n.innerHTML=h;return n}
function btn(c,h,f){var b=el("button",c,h);b.type="button";if(f)b.onclick=f;return b}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function norm(s){return String(s||"").toLowerCase().replace(/[’`´]/g,"'").replace(/[.!?,;:]+$/,"").replace(/\s+/g," ").trim()}
function okAns(v,acc){v=norm(v);if(!v)return false;return(acc||[]).some(function(a){return norm(a)===v})}
function L(n){return"ABCDEFGHIJ".charAt(n)}
function mmss(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+":"+("0"+s%60).slice(-2)}
function para(t){return"<p>"+esc(t).replace(/\n\n+/g,"</p><p>").replace(/\n/g,"<br>")+"</p>"}
var ICON={play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',stop:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="1.5" fill="currentColor"/></svg>',
 read:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5C6.5 4 9.5 4 12 6c2.5-2 5.5-2 8-.5V19c-2.5-1.5-5.5-1.5-8 .5-2.5-2-5.5-2-8-.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 6v13.5" stroke="currentColor" stroke-width="1.8"/></svg>',
 listen:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 14v-2a8 8 0 0 1 16 0v2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="3" y="13" width="4.5" height="7" rx="1.5" fill="currentColor"/><rect x="16.5" y="13" width="4.5" height="7" rx="1.5" fill="currentColor"/></svg>',
 write:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M13 7l4 4" stroke="currentColor" stroke-width="1.8"/></svg>',
 speak:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
 clock:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
 check:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'};
function secIcon(sec){var t=sec.title.toLowerCase();if(/listen|écoute|oral|auditiva|ascolto/.test(t)&&!/production|expresi|produzione|speaking|parlato/.test(t))return ICON.listen;if(/writ|écrite|escrit|scritta/.test(t))return ICON.write;if(/speak|production orale|orales|orale/.test(t))return ICON.speak;return ICON.read}
/* ---------- state ---------- */
var S;try{S=JSON.parse(localStorage.getItem(KEY)||"null")}catch(e){S=null}
if(!S||S.v!==2)S={v:2,mode:"exam",sec:{}};
function sv(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function ss(si){return S.sec[si]||(S.sec[si]={a:{},done:false,left:(SECS[si].minutes||0)*60,plays:{},w:{},chk:{},chk2:{},seen:{}})}
function scored(si){return SECS[si].parts.some(function(p){return p.items&&p.items.length})}
function pts(p,it){return it.pts||p.pts||1}
function nItems(si){var n=0;SECS[si].parts.forEach(function(p){n+=(p.items||[]).length});return n}
function answered(si,pi){var st=ss(si),n=0;(SECS[si].parts[pi].items||[]).forEach(function(it,ii){var v=st.a[pi+"."+ii];if(v!=null&&v!==""&&!(Array.isArray(v)&&!v.length))n++});return n}
function answeredSec(si){var n=0;SECS[si].parts.forEach(function(p,pi){n+=answered(si,pi)});return n}
function correct(p,it,v){var k=p.kind;if(v==null)return false;if(k==="mc"||k==="pick")return v===it.a;if(k==="order")return okAns(v.map(function(i){return it.w[i]}).join(" "),[it.ans]);if(k==="letters")return okAns(it.shown+v,it.acc);return okAns(v,it.acc)}
function score(si){var st=ss(si),got=0,max=0,parts=[];SECS[si].parts.forEach(function(p,pi){if(!p.items||!p.items.length)return;var g=0,m=0;p.items.forEach(function(it,ii){var w=pts(p,it);m+=w;if(correct(p,it,st.a[pi+"."+ii]))g+=w});got+=g;max+=m;parts.push({pi:pi,t:p.title,got:g,max:m})});return{got:got,max:max,pct:max?Math.round(got/max*100):0,parts:parts}}
function band(pct,sec){var b=((sec&&sec.bands)||D.bands||[]).filter(function(x){return pct>=x[0]})[0];return b?b[1]:""}
function totalMin(){return SECS.reduce(function(a,s){return a+(s.minutes||0)},0)}
function totalItems(){return SECS.reduce(function(a,s,si){return a+nItems(si)},0)}
function level(){var m=/\b([ABC][12])\b/.exec(D.name+" "+D.slug.toUpperCase());return m?m[1]:""}
/* ---------- speech ---------- */
var SS=("speechSynthesis" in window)?window.speechSynthesis:null;
function voice(g){if(!SS)return null;var vs=[];try{vs=SS.getVoices()||[]}catch(e){}
 var re=new RegExp("^"+LANG,"i"),bad=/eloquence|espeak|compact|novelty|grandma|grandpa|rocko|shelley|sandy|\bflo\b|\breed\b|\beddy\b|bahh|bells|boing|bubbles|cellos|wobble|zarvox|trinoids|whisper|organ|jester|superstar|albert/i;
 var c=vs.filter(function(v){return re.test((v.lang||"").replace("_","-"))&&!bad.test(v.name||"")});
 c.sort(function(a,b){var s=function(v){return /premium|enhanced|neural|natural|online|google/i.test(v.name)?10:0};return s(b)-s(a)});
 if(g){var F=/anna|amelie|audrey|aurelie|marie|julie|helena|monica|paulina|alice|federica|elsa|samantha|karen|kate|serena|moira|tessa|fiona|victoria|susan|libby|sonia|female/i,M=/daniel|thomas|nicolas|jorge|diego|luca|giorgio|alex|fred|oliver|arthur|george|ryan|male/i;var h=c.filter(function(v){return(g==="m"?M:F).test(v.name)});if(h.length)return h[0]}
 return c[0]||null}
var gen=0,SLOW=false;
function skDevNote(){if(skDevNote.d)return;skDevNote.d=1;try{var n=document.createElement("p");n.className="ska-note";n.setAttribute("role","status");n.setAttribute("style","position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147483000;max-width:min(92vw,420px);margin:0;padding:10px 14px;border-radius:12px;background:#141833;color:#fff;font:600 14px/1.35 system-ui,sans-serif;text-align:center");n.textContent="Für diesen Text gibt es keine Aufnahme. Dein Gerät liest ihn vor.";document.body.appendChild(n);setTimeout(function(){n.remove()},4500)}catch(e){}}
function speak(lines,done){var my=++gen,i=0;try{SS&&SS.cancel()}catch(e){}
 (function next(){if(my!==gen)return;if(i>=lines.length){done&&done(true);return}var x=lines[i++];
  if(window.SKAudio&&!x.dev){SKAudio.say(LANG,x.t,{slow:SLOW}).then(function(ok){if(my!==gen)return;if(ok){setTimeout(next,450);return}skDevNote();i--;lines[i]={t:x.t,g:x.g,dev:1};next()});return}
  if(!SS){setTimeout(next,450);return}var u=new SpeechSynthesisUtterance(x.t),v=voice(x.g);if(v){u.voice=v;u.lang=v.lang}else u.lang=LANG;u.rate=SLOW?.7:.95;var fin=false,wd=setTimeout(f,6000+x.t.length*140);function f(){if(fin)return;fin=true;clearTimeout(wd);setTimeout(next,450)}u.onend=f;u.onerror=f;try{SS.speak(u)}catch(e){f()}})()}
function stopSpeak(){gen++;try{SS&&SS.cancel()}catch(e){}try{window.SKAudio&&SKAudio.stop()}catch(e){}}
if(SS){try{SS.getVoices();SS.addEventListener&&SS.addEventListener("voiceschanged",function(){})}catch(e){}}
/* ---------- timer ---------- */
var tick=null,timerEl=null,curSi=-1,paused=false;
function startClock(si){stopClock();curSi=si;paused=false;tick=setInterval(function(){if(paused||curSi<0)return;var st=ss(curSi);st.left--;if(st.left%5===0)sv();drawClock()},1000)}
function stopClock(){if(tick)clearInterval(tick);tick=null;curSi=-1;sv()}
function drawClock(){if(!timerEl||curSi<0)return;var st=ss(curSi),l=st.left;timerEl.querySelector(".mt-t").textContent=l<0?"+"+mmss(-l):mmss(l);timerEl.classList.toggle("low",l>=0&&l<=300);timerEl.classList.toggle("over",l<0);timerEl.setAttribute("aria-label",l<0?"Zeit abgelaufen":"Verbleibende Zeit "+mmss(l))}
/* ---------- screen plumbing ---------- */
function clear(){stopSpeak();root.innerHTML="";root.className="mk2"}
function toTop(){var hd=document.querySelector("header"),off=hd&&/fixed|sticky/.test(getComputedStyle(hd).position)?hd.getBoundingClientRect().height:0;window.scrollTo({top:root.getBoundingClientRect().top+window.scrollY-off-12,behavior:"smooth"})}
function headOff(){var hd=document.querySelector("header");if(!hd)return 0;var p=getComputedStyle(hd).position;return /fixed|sticky/.test(p)?Math.max(0,hd.getBoundingClientRect().bottom):0}
/* ---------- lobby ---------- */
function lobby(){stopClock();clear();var lv=level();
 var hero=el("section","mk-hero");
 hero.innerHTML='<p class="mk-kick">Sprachstands-Test von Stoffknacker'+(lv?' <span class="mk-lv">'+lv+'</span>':'')+'</p><h2 class="mk-ht">'+esc(D.name)+'</h2>'
  +'<ul class="mk-stats"><li>'+ICON.clock+'<b>'+Math.floor(totalMin()/60)+' h '+("0"+totalMin()%60).slice(-2)+'</b><span>Übungszeit</span></li><li>'+ICON.read+'<b>'+SECS.length+'</b><span>Teile</span></li><li>'+ICON.check+'<b>'+totalItems()+'</b><span>Aufgaben mit Auswertung</span></li></ul>'
  +'<p class="mk-hl">Eigene Texte und Aufgaben auf einer Stufe des Referenzrahmens, keine offizielle Prüfung. Du kannst jeden Teil einzeln machen, pausieren und später weitermachen. Dein Stand bleibt auf diesem Gerät gespeichert.</p>';
 root.appendChild(hero);
 // mode
 var md=el("div","mk-mode");md.setAttribute("role","radiogroup");md.setAttribute("aria-label","Modus");
 [["exam","Mit Uhr","Uhr läuft, Lösungen erst nach der Abgabe"],["practice","Übungsmodus","Lösung sofort nach jeder Aufgabe"]].forEach(function(m){var b=btn("mk-md"+(S.mode===m[0]?" on":""),'<b>'+m[1]+'</b><span>'+m[2]+'</span>',function(){S.mode=m[0];sv();lobby()});b.setAttribute("role","radio");b.setAttribute("aria-checked",S.mode===m[0]);md.appendChild(b)});
 root.appendChild(md);
 // sections
 var list=el("ol","mk-secs");
 SECS.forEach(function(sec,si){var st=S.sec[si],li=el("li","mk-sc"+(st&&st.done?" done":"")),n=nItems(si),sc=scored(si);
  var status="Offen",act="Starten";
  if(st&&st.done){status=sc?"Fertig · "+score(si).pct+" %":"Fertig";act="Ergebnis ansehen"}else if(st&&(answeredSec(si)||st.started)){status=sc?"Läuft · "+answeredSec(si)+" von "+n+" beantwortet":"Begonnen";act="Fortsetzen"}
  if(nextSec(-1)===si&&!(st&&st.done))li.classList.add("next");li.innerHTML='<span class="mk-si">'+secIcon(sec)+'</span><div class="mk-sb"><h3>'+esc(sec.title)+'</h3><p>'+(sec.minutes?sec.minutes+' Min. · ':'')+(n?n+' Aufgaben':'Bewertung mit Kriterien und Mustertext')+'</p><p class="mk-st">'+esc(status)+'</p></div>';
  var rec=nextSec(-1)===si,b=btn("mk-go"+(st&&st.done||!rec?" ghost":""),act,function(){if(st&&st.done)result(si);else run(si,st&&st.part||0);toTop()});li.appendChild(b);list.appendChild(li)});
 root.appendChild(list);
 // overall
 var doneS=SECS.map(function(s,si){return si}).filter(function(si){return scored(si)&&S.sec[si]&&S.sec[si].done});
 if(doneS.length){var ov=el("section","mk-card mk-ovr");var g=0,m=0;doneS.forEach(function(si){var r=score(si);g+=r.got;m+=r.max});var pct=m?Math.round(g/m*100):0;
  ov.innerHTML='<h3>Gesamtauswertung bisher</h3><p><b>'+pct+' %</b> in '+doneS.length+' von '+SECS.filter(function(s,si){return scored(si)}).length+' automatisch bewerteten Teilen. '+esc(band(pct))+'</p>';ov.appendChild(btn("mk-go","Ganze Auswertung ansehen",final));root.appendChild(ov)}
 // how it works
 var how=el("section","mk-how");how.innerHTML='<h3>So läuft es ab</h3><ol><li><b>Teil wählen.</b> Du kannst mit deinem schwächsten Teil beginnen.</li><li><b>Aufgaben lösen.</b> Seite für Seite, mit Uhr. Hörtexte sind aufgenommen; du hörst sie zweimal, auf Wunsch auch langsam.</li><li><b>Auswerten.</b> Punkte, grobe Einstufung, alle Lösungen mit Erklärung und der Tipp, wo du am meisten Punkte holst.</li></ol>';
 root.appendChild(how);
 if(Object.keys(S.sec).length){root.appendChild(btn("mk-link","Alles zurücksetzen und neu beginnen",function(){if(confirmBox(this,"Wirklich alle Antworten löschen?",function(){S={v:2,mode:S.mode,sec:{}};sv();lobby()}))return}))}
 var ab=el("details","mk-about");ab.innerHTML='<summary>Über dieses Übungsset</summary><p>'+esc(D.intro||"")+'</p>';root.appendChild(ab)}
function confirmBox(anchor,msg,yes){var c=el("div","mk-confirm");c.innerHTML="<p>"+esc(msg)+"</p>";c.appendChild(btn("mk-go","Ja",yes));c.appendChild(btn("mk-link","Abbrechen",function(){c.remove()}));anchor.insertAdjacentElement("afterend",c);return true}
/* ---------- run ---------- */
function run(si,pi,review){clear();var sec=SECS[si],st=ss(si),P=sec.parts;pi=Math.max(0,Math.min(pi,P.length-1));
 if(!review){st.part=pi;st.started=true;sv()}
 var bar=el("div","mk-bar");bar.style.top=headOff()+"px";
 var back=btn("mk-back",'<span aria-hidden="true">‹</span><span class="mk-bk"> Übersicht</span>',function(){lobby();toTop()});back.setAttribute("aria-label","Zur Übersicht");
 var tt=el("div","mk-bt",'<b>'+esc(sec.title)+'</b><span>'+(review?'Lösungen · ':'')+'Seite '+(pi+1)+' von '+P.length+'</span>');
 bar.appendChild(back);bar.appendChild(tt);
 timerEl=null;
 if(!review&&sec.minutes){timerEl=el("div","mk-timer",ICON.clock+'<span class="mt-t"></span>');var pz=btn("mk-pz",paused?"Weiter":"Pause",function(){paused=!paused;pz.textContent=paused?"Weiter":"Pause";timerEl.classList.toggle("paused",paused)});timerEl.appendChild(pz);bar.appendChild(timerEl);if(curSi!==si)startClock(si);drawClock()}else stopClock();
 var prog=el("div","mk-prog");var n=nItems(si);prog.innerHTML='<span style="width:'+(n?Math.round(answeredSec(si)/n*100):(pi+1)/P.length*100)+'%"></span>';bar.appendChild(prog);
 root.appendChild(bar);requestAnimationFrame(function(){root.style.setProperty("--mk-top",(headOff()+bar.offsetHeight+12)+"px")});
 // page dots
 var dots=el("nav","mk-dots");dots.setAttribute("aria-label","Seiten dieses Teils");P.forEach(function(p,k){var ni=(p.items||[]).length,a=answered(si,k),d=btn("mk-dot"+(k===pi?" on":"")+(ni&&a===ni?" full":"")+(!ni&&(st.seen[k])?" full":""),String(k+1),function(){run(si,k,review);toTop()});d.title=p.title;d.setAttribute("aria-label","Seite "+(k+1)+": "+p.title);if(k===pi)d.setAttribute("aria-current","page");dots.appendChild(d)});root.appendChild(dots);
 var p=P[pi];st.seen[pi]=1;
 var pg=el("section","mk-page");pg.appendChild(el("h3","mk-pt",esc(p.title)));if(p.task)pg.appendChild(el("p","mk-task",'<span lang="'+LANG+'">'+esc(p.task)+'</span>'));
 if(p.listen)pg.appendChild(player(p.listen,si,"p"+pi,review));
 var hasText=!!p.text,grid=el("div",hasText&&p.items&&p.items.length?"mk-grid":"mk-one");
 if(hasText){var tx=el("div","mk-text");tx.setAttribute("lang",LANG);tx.setAttribute("tabindex","0");tx.setAttribute("aria-label","Text");tx.innerHTML=para(p.text).replace(/\[(\d+)\]/g,'<span class="mk-gapno">($1)</span>');grid.appendChild(tx)}
 var qs=el("div","mk-qs");
 if(p.kind==="pick"&&p.options){var ol=el("ol","mk-opts");ol.setAttribute("lang",LANG);p.options.forEach(function(o,k){ol.appendChild(el("li","",'<b>'+L(k)+'</b><span>'+esc(o)+'</span>'))});qs.appendChild(ol)}
 (p.items||[]).forEach(function(it,ii){qs.appendChild(item(si,pi,p,it,ii,review))});
 if(p.write)qs.appendChild(writeBox(si,pi,p.write));
 if(p.speak)qs.appendChild(speakBox(si,pi,p.speak));
 grid.appendChild(qs);pg.appendChild(grid);root.appendChild(pg);
 // footer nav
 var nav=el("div","mk-nav");
 if(pi>0)nav.appendChild(btn("mk-prev","‹ Zurück",function(){run(si,pi-1,review);toTop()}));else nav.appendChild(el("span"));
 if(pi<P.length-1)nav.appendChild(btn("mk-go mk-next","Weiter ›",function(){run(si,pi+1,review);toTop()}));
 else if(review)nav.appendChild(btn("mk-go","Zum Ergebnis",function(){result(si);toTop()}));
 else{var sub=btn("mk-go mk-submit",scored(si)?"Teil abgeben":"Teil abschliessen",function(){var open=nItems(si)-answeredSec(si);if(open>0){var c=el("div","mk-confirm");c.innerHTML="<p>Noch "+open+" Aufgabe"+(open>1?"n":"")+" ohne Antwort. Trotzdem abgeben?</p>";c.appendChild(btn("mk-go","Abgeben",finish));c.appendChild(btn("mk-link","Weiter bearbeiten",function(){c.remove()}));nav.insertAdjacentElement("afterend",c);c.scrollIntoView({block:"nearest"})}else finish()});nav.appendChild(sub)}
 root.appendChild(nav);
 function finish(){st.done=true;st.part=0;sv();stopClock();result(si);toTop()}
}
/* ---------- listening player ---------- */
function player(lines,si,key,review){var st=ss(si),max=2,box=el("div","mk-pl"),has=!!window.SKAudio||!!voice();
 var pb=btn("mk-play",ICON.play),info=el("div","mk-pi"),wave=el("div","mk-wave","<i></i><i></i><i></i><i></i><i></i>"),tr=el("details","mk-tr");
 tr.innerHTML="<summary>Transkript</summary>"+lines.map(function(l){return'<p lang="'+LANG+'">'+(l.who?"<b>"+esc(l.who)+":</b> ":"")+esc(l.t)+"</p>"}).join("");
 function used(){return st.plays[key]||0}
 function draw(playing){var u=used();box.classList.toggle("on",!!playing);pb.innerHTML=playing?ICON.stop:ICON.play;pb.setAttribute("aria-label",playing?"Stopp":"Hörtext abspielen");
  if(!has){info.innerHTML="<b>Hörtext</b><span>Auf diesem Gerät ist keine "+({en:"englische",fr:"französische",es:"spanische",it:"italienische"}[LANG]||"passende")+" Stimme installiert. Lies das Transkript, als würdest du zuhören.</span>";pb.disabled=true;tr.open=true;tr.hidden=false;return}
  info.innerHTML=playing?"<b>Hörtext läuft</b><span>Durchgang "+u+" von "+max+"</span>":(u>=max&&!review&&S.mode==="exam"?"<b>Beide Durchgänge gehört</b><span>Zweimal gehört.</span>":"<b>Hörtext abspielen</b><span>"+(review||S.mode==="practice"?"Beliebig oft, Transkript unten.":"Noch "+(max-u)+" von "+max+" Durchgängen")+"</span>");
  pb.disabled=!playing&&!review&&S.mode==="exam"&&u>=max;tr.hidden=!(review||S.mode==="practice"||u>=max)}
 var playing=false;
 pb.onclick=function(){if(playing){stopSpeak();playing=false;draw(false);return}if(!review&&S.mode==="exam"&&used()>=max)return;if(!review){st.plays[key]=used()+1;sv()}playing=true;draw(true);speak(lines,function(){playing=false;draw(false)})};
 box.appendChild(pb);var sb=el("button","mk-btn mk-slow");sb.type="button";sb.setAttribute("aria-pressed",SLOW?"true":"false");sb.textContent="🐢 Langsam";sb.onclick=function(){SLOW=!SLOW;sb.setAttribute("aria-pressed",SLOW?"true":"false");sb.classList.toggle("on",SLOW)};box.appendChild(sb);box.appendChild(info);box.appendChild(wave);draw(false);var w=el("div","mk-plw");w.appendChild(box);w.appendChild(tr);return w}
/* ---------- items ---------- */
function item(si,pi,p,it,ii,review){var st=ss(si),k=p.kind,key=pi+"."+ii,num=it.n||ii+1,q=el("div","mk-q");q.dataset.k=key;
 var live=review||S.mode==="practice",gq=/^\((\d+)\)$/.exec(it.q||""),qt=it.q;if(gq){num=gq[1];qt=""}
 var inl=!qt&&!it.listen&&(k==="gap"||k==="letters"||k==="mc"||k==="pick");if(inl)q.classList.add("inl");
 q.appendChild(el("p","mk-qp",'<span class="mk-num">'+num+'</span>'+(qt?'<span lang="'+LANG+'">'+esc(qt)+'</span>':"")));
 if(it.listen)q.appendChild(player(it.listen,si,"i"+key,review));
 var fb=el("div","mk-fb");fb.setAttribute("aria-live","polite");
 function feedback(){var v=st.a[key],r=correct(p,it,v);q.classList.toggle("ok",r);q.classList.toggle("no",!r);
  var sol=k==="mc"?L(it.a)+" · "+it.o[it.a]:k==="pick"?L(it.a)+" · "+(p.options[it.a]||""):k==="order"?it.ans:(it.acc||[])[0];
  sol=String(sol).replace(/[.]$/,"");fb.innerHTML=(r?'<b class="y">Richtig.</b> ':'<b class="n">'+(v==null||v===""?"Keine Antwort.":"Nicht ganz.")+'</b> Lösung: <b lang="'+LANG+'">'+esc(sol)+'</b>. ')+esc(it.e||"");fb.hidden=false}
 fb.hidden=true;
 if(k==="mc"||k==="pick"){var n=k==="pick"?p.options.length:it.o.length,short=k==="mc"&&it.o.every(function(o){return o.length<=16}),box=el("div","mk-o"+(k==="pick"?" mk-pickrow":short?" mk-short":""));box.setAttribute("role","radiogroup");
  for(var oi=0;oi<n;oi++)(function(oi){var b=btn("mk-ob",'<span class="mk-l">'+L(oi)+'</span>'+(k==="mc"?'<span lang="'+LANG+'">'+esc(it.o[oi])+'</span>':""));b.dataset.o=oi;b.setAttribute("role","radio");if(k==="pick")b.setAttribute("aria-label",L(oi)+": "+p.options[oi]);
   function mark(){[].forEach.call(box.children,function(x,xi){var s=st.a[key]===xi;x.classList.toggle("sel",s);x.setAttribute("aria-checked",s);if(review||(live&&st.a[key]!=null)){x.classList.toggle("good",xi===it.a);x.classList.toggle("bad",s&&xi!==it.a)}})}
   b.onclick=function(){if(review)return;if(live&&st.a[key]!=null&&S.mode==="practice")return;st.a[key]=oi;sv();mark();if(live)feedback();updProg(si)};box.appendChild(b);b._m=mark})(oi);
  q.appendChild(box);[].forEach.call(box.children,function(x){x._m()})}
 else if(k==="order"){var chosen=(st.a[key]||[]).slice(),line=el("div","mk-line"),bank=el("div","mk-bank");line.setAttribute("aria-label","Dein Satz");
  q.appendChild(el("p","mk-kw",'<span lang="'+LANG+'">'+esc(it.lead||"")+'</span>'));
  function drawO(){line.innerHTML="";bank.innerHTML="";chosen.forEach(function(wi,ci){var c=btn("mk-chip on",esc(it.w[wi]),function(){if(review)return;chosen.splice(ci,1);save()});c.setAttribute("lang",LANG);line.appendChild(c)});if(!chosen.length)line.appendChild(el("span","mk-ph","Tippe die Wörter in der richtigen Reihenfolge an."));
   it.w.forEach(function(w,wi){var b=btn("mk-chip",esc(w),function(){if(review)return;chosen.push(wi);save()});b.dataset.w=wi;b.setAttribute("lang",LANG);b.disabled=chosen.indexOf(wi)>=0;bank.appendChild(b)})}
  function save(){st.a[key]=chosen.slice();sv();drawO();updProg(si);if(S.mode==="practice"&&chosen.length===it.w.length)feedback()}
  drawO();q.appendChild(line);q.appendChild(bank)}
 else{if(k==="transform")q.appendChild(el("p","mk-kw",'<span lang="'+LANG+'">'+esc(it.first)+'</span><span class="mk-key">'+esc(it.key)+'</span><span lang="'+LANG+'">'+esc(it.before)+' <u>&nbsp;…&nbsp;</u> '+esc(it.after)+'</span>'));
  if(k==="word")q.appendChild(el("p","mk-kw",'Stammwort <span class="mk-key" lang="'+LANG+'">'+esc(it.stem)+'</span>'));
  var row=el("div","mk-inrow");if(k==="letters")row.appendChild(el("span","mk-pre",'<span lang="'+LANG+'">'+esc(it.shown)+'</span>'));
  var inp=el("input","mk-in");inp.type="text";inp.autocomplete="off";inp.spellcheck=false;inp.setAttribute("autocapitalize","off");inp.setAttribute("lang",LANG);inp.setAttribute("aria-label","Antwort "+num);inp.value=st.a[key]||"";inp.readOnly=!!review;
  inp.oninput=function(){st.a[key]=inp.value;sv();updProg(si);q.classList.remove("ok","no");if(S.mode==="practice")fb.hidden=true};row.appendChild(inp);
  if(S.mode==="practice"&&!review)row.appendChild(btn("mk-ck","Prüfen",feedback));q.appendChild(row)}
 q.appendChild(fb);if(review)feedback();else if(live&&(k==="mc"||k==="pick")&&st.a[key]!=null)feedback();
 return q}
function updProg(si){var pr=root.querySelector(".mk-prog span"),n=nItems(si);if(pr&&n)pr.style.width=Math.round(answeredSec(si)/n*100)+"%";var on=root.querySelector(".mk-dot.on");if(on){var k=+on.textContent-1,ni=(SECS[si].parts[k].items||[]).length;on.classList.toggle("full",ni>0&&answered(si,k)===ni)}}
/* ---------- writing ---------- */
function writeBox(si,pi,w){var st=ss(si),key="w"+pi,b=el("div","mk-write"),ta=el("textarea","mk-ta"),meter=el("div","mk-meter","<span></span>"),cnt=el("p","mk-cnt");ta.setAttribute("lang",LANG);ta.rows=12;ta.setAttribute("aria-label","Dein Text");ta.value=st.w[key]||"";
 function upd(){var n=(ta.value.trim().match(/\S+/g)||[]).length,tgt=w.max||Math.round(w.min*1.25)||150;meter.firstChild.style.width=Math.min(100,n/tgt*100)+"%";var ok=w.min?(n>=w.min&&(!w.max||n<=w.max)):n>0;meter.className="mk-meter"+(ok?" ok":n>(w.max||1e9)?" over":"");cnt.innerHTML="<b>"+n+" Wörter</b> · verlangt: "+(w.min?w.min+(w.max?" bis "+w.max:" oder mehr"):"frei")}
 ta.oninput=function(){st.w[key]=ta.value;sv();upd()};upd();
 b.appendChild(ta);b.appendChild(meter);b.appendChild(cnt);
 var rev=el("div","mk-rev"),show=btn("mk-go ghost","Fertig: Kriterien und Mustertext zeigen",function(){st.w[key+"r"]=1;sv();drawR()});
 function drawR(){rev.innerHTML="";if(!st.w[key+"r"]){rev.appendChild(show);return}
  var c=el("div","mk-card"),h=el("h4","","Selbstcheck mit den Kriterien von Stoffknacker");c.appendChild(h);
  w.criteria.forEach(function(cr,ci){var id="c"+si+"-"+pi+"-"+ci,l=el("label","mk-cb"),x=el("input");x.type="checkbox";x.id=id;x.checked=!!st.chk[key+ci];x.onchange=function(){st.chk[key+ci]=x.checked;sv()};l.appendChild(x);l.appendChild(el("span","",esc(cr)));c.appendChild(l)});
  c.appendChild(el("p","mk-note","Hake ab, was dein Text erfüllt. Eine automatische Note gibt es beim Schreiben nicht."));
  var m=el("details","mk-model");m.open=true;m.innerHTML='<summary>Mustertext</summary><div lang="'+LANG+'">'+para(w.model)+'</div>';c.appendChild(m);rev.appendChild(c)}
 drawR();b.appendChild(rev);return b}
/* ---------- speaking ---------- */
var REC=window.MediaRecorder&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia;
function speakBox(si,pi,s){var b=el("div","mk-speak");(s.prompts||[]).forEach(function(pr,i){var c=el("div","mk-card mk-sp");
  c.appendChild(el("p","mk-qp",'<span class="mk-num">'+(i+1)+'</span><span lang="'+LANG+'">'+esc(pr.q)+'</span>'));
  var ring=el("div","mk-ring",'<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19" class="bg"/><circle cx="22" cy="22" r="19" class="fg"/></svg><b></b><span></span>');var fg=ring.querySelector(".fg"),C=2*Math.PI*19;fg.style.strokeDasharray=C;fg.style.strokeDashoffset=0;
  var tm=null,rec=null,chunks=[],audio=el("div","mk-audio");
  var go=btn("mk-go",(pr.prep?"Vorbereiten ("+pr.prep+" s), dann sprechen ("+pr.sec+" s)":"Sprechen starten ("+pr.sec+" s)"),start),stop=btn("mk-link","Abbrechen",end);stop.hidden=true;
  var rc=null;if(REC){var lab=el("label","mk-cb");rc=el("input");rc.type="checkbox";lab.appendChild(rc);lab.appendChild(el("span","","Mich aufnehmen und danach anhören (bleibt auf deinem Gerät)"));c.appendChild(lab)}
  function phase(name,sec,next){var left=sec;ring.querySelector("b").textContent=sec;ring.querySelector("span").textContent=name;ring.classList.add("on");fg.style.strokeDashoffset=0;
   tm=setInterval(function(){left--;ring.querySelector("b").textContent=Math.max(0,left);fg.style.strokeDashoffset=C*(1-left/sec);if(left<=0){clearInterval(tm);tm=null;next()}},1000)}
  function start(){go.disabled=true;stop.hidden=false;audio.innerHTML="";if(pr.say)speak([{t:pr.q}],function(){});
   var talk=function(){if(rc&&rc.checked){navigator.mediaDevices.getUserMedia({audio:true}).then(function(m){chunks=[];rec=new MediaRecorder(m);rec.ondataavailable=function(e){chunks.push(e.data)};rec.onstop=function(){m.getTracks().forEach(function(t){t.stop()});var a=el("audio");a.controls=true;a.src=URL.createObjectURL(new Blob(chunks,{type:rec.mimeType||"audio/webm"}));audio.innerHTML="<p>Deine Aufnahme:</p>";audio.appendChild(a)};rec.start()}).catch(function(){})}
    phase("sprechen",pr.sec,end)};
   if(pr.prep)phase("vorbereiten",pr.prep,talk);else talk()}
  function end(){if(tm){clearInterval(tm);tm=null}if(rec&&rec.state!=="inactive")try{rec.stop()}catch(e){}rec=null;ring.classList.remove("on");ring.querySelector("span").textContent="fertig";go.disabled=false;go.textContent="Nochmals";stop.hidden=true;ss(si).seen[pi]=1;sv()}
  var row=el("div","mk-sprow");row.appendChild(ring);var bt=el("div","mk-spb");bt.appendChild(go);bt.appendChild(stop);row.appendChild(bt);c.appendChild(row);c.appendChild(audio);
  if(pr.model){var m=el("details","mk-model");m.innerHTML='<summary>Beispielantwort</summary><p lang="'+LANG+'">'+esc(pr.model)+"</p>";c.appendChild(m)}b.appendChild(c)});
 return b}
/* ---------- section result ---------- */
function ringSvg(pct){var C=2*Math.PI*52;return'<svg viewBox="0 0 120 120" class="mk-big" aria-hidden="true"><circle cx="60" cy="60" r="52" class="bg"/><circle cx="60" cy="60" r="52" class="fg" style="stroke-dasharray:'+C+';stroke-dashoffset:'+C*(1-pct/100)+'"/></svg>'}
function nextSec(si){for(var k=si+1;k<SECS.length;k++)if(!(S.sec[k]&&S.sec[k].done))return k;for(k=0;k<si;k++)if(!(S.sec[k]&&S.sec[k].done))return k;return -1}
function result(si){stopClock();clear();var sec=SECS[si],st=ss(si),sc=scored(si),c=el("section","mk-rs");
 c.appendChild(btn("mk-back","‹ Übersicht",function(){lobby();toTop()}));
 if(sc){var r=score(si);
  var top=el("div","mk-rtop");top.innerHTML='<div class="mk-rw">'+ringSvg(r.pct)+'<b>'+r.pct+' %</b></div><div><p class="mk-kick">'+esc(sec.title)+'</p><h2 class="mk-ht">'+r.got+' von '+r.max+' Punkten</h2><p>'+esc(band(r.pct,sec))+'</p>'+(st.left<0?'<p class="mk-note">Zeit um '+mmss(-st.left)+' überschritten. Übe so lange, bis du in der Zeit fertig wirst.</p>':'')+'</div>';c.appendChild(top);
  var bars=el("div","mk-bars");r.parts.forEach(function(x){var pc=x.max?Math.round(x.got/x.max*100):0,row=btn("mk-brow",'<span class="t">'+esc(x.t)+'</span><span class="b"><i class="'+(pc>=70?'g':pc>=50?'m':'r')+'" style="width:'+pc+'%"></i></span><span class="v">'+x.got+'/'+x.max+'</span>',function(){run(si,x.pi,true);toTop()});row.title="Lösungen zu diesem Teil ansehen";bars.appendChild(row)});c.appendChild(bars);
  var weak=r.parts.slice().sort(function(a,b){return(a.got/a.max)-(b.got/b.max)})[0];
  if(weak&&weak.got<weak.max)c.appendChild(el("p","mk-tip",'<b>Hier holst du am meisten Punkte:</b> '+esc(weak.t)+' ('+weak.got+' von '+weak.max+'). Schau dir die Lösungen mit Erklärung an und mach den Teil später nochmals.'))}
 else{c.appendChild(el("div","mk-rtop",'<div class="mk-rw done">'+ICON.check+'</div><div><p class="mk-kick">'+esc(sec.title)+'</p><h2 class="mk-ht">Teil abgeschlossen</h2><p>Vergleiche deine Texte und Antworten mit den Kriterien und Beispielen. Diesen Teil bewertest du selbst.</p></div>'))}
 var act=el("div","mk-acts");
 if(sc)act.appendChild(btn("mk-go ghost","Alle Lösungen ansehen",function(){run(si,0,true);toTop()}));
 else act.appendChild(btn("mk-go ghost","Nochmals ansehen",function(){run(si,0,true);toTop()}));
 var nx=nextSec(si);if(nx>=0)act.appendChild(btn("mk-go","Weiter mit "+SECS[nx].title+" ›",function(){run(nx,ss(nx).part||0);toTop()}));else act.appendChild(btn("mk-go","Gesamtauswertung ›",function(){final();toTop()}));
 act.appendChild(btn("mk-link","Diesen Teil neu machen",function(){S.sec[si]=null;delete S.sec[si];sv();run(si,0);toTop()}));
 c.appendChild(act);root.appendChild(c);nextSteps(root)}
/* ---------- final ---------- */
function final(){stopClock();clear();var c=el("section","mk-rs"),g=0,m=0,rows=[];c.appendChild(btn("mk-back","‹ Übersicht",function(){lobby();toTop()}));
 SECS.forEach(function(sec,si){var st=S.sec[si];if(scored(si)){if(st&&st.done){var r=score(si);g+=r.got;m+=r.max;rows.push([sec.title,r.pct+" %",r.got+"/"+r.max,si,r.pct])}else rows.push([sec.title,"offen","",si,-1])}else rows.push([sec.title,st&&st.done?"abgeschlossen":"offen","Kriterien",si,-2])});
 var pct=m?Math.round(g/m*100):0;
 c.appendChild(el("div","mk-rtop",'<div class="mk-rw">'+ringSvg(pct)+'<b>'+pct+' %</b></div><div><p class="mk-kick">Gesamtauswertung · '+esc(D.name)+'</p><h2 class="mk-ht">'+(m?g+" von "+m+" Punkten":"Noch kein Teil ausgewertet")+'</h2><p>'+esc(m?band(pct):"")+'</p><p class="mk-note">Übungsstand aus den automatisch bewerteten Teilen, keine Prüfungsnote. Schreiben und Sprechen bewertest du mit den Kriterien selbst.</p></div>'));
 var tb=el("div","mk-bars");rows.forEach(function(r){var b=btn("mk-brow",'<span class="t">'+esc(r[0])+'</span><span class="b"><i class="'+(r[4]>=70||r[4]===-2?'g':r[4]>=50?'m':'r')+'" style="width:'+(r[4]>=0?r[4]:r[4]===-2&&r[1]!=="offen"?100:0)+'%"></i></span><span class="v">'+esc(r[1])+'</span>',function(){var st=S.sec[r[3]];if(st&&st.done)result(r[3]);else run(r[3],st&&st.part||0);toTop()});tb.appendChild(b)});c.appendChild(tb);
 var act=el("div","mk-acts");var nx=nextSec(-1);if(nx>=0)act.appendChild(btn("mk-go","Weiter mit "+SECS[nx].title+" ›",function(){run(nx,ss(nx).part||0);toTop()}));act.appendChild(btn("mk-link","Alles neu beginnen",function(){S={v:2,mode:S.mode,sec:{}};sv();lobby();toTop()}));c.appendChild(act);
 root.appendChild(c);nextSteps(root)}
function nextSteps(par){if(!D.next||!D.next.length)return;var n=el("section","mk-next");n.appendChild(el("h3","","So geht es weiter"));var g=el("div","mk-ng");D.next.forEach(function(x){var a=el("a","mk-nc",'<b>'+esc(x.t)+'</b><span>'+esc(x.d)+'</span>');a.href=x.u;g.appendChild(a)});n.appendChild(g);par.appendChild(n)}
/* ---------- start ---------- */
var h=location.hash.match(/^#teil-(\d+)$/);if(h&&SECS[+h[1]-1]){run(+h[1]-1,0)}else lobby();
window.addEventListener("pagehide",function(){sv();stopSpeak()});
})();
