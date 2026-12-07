/*! © 2026 Stoffknacker. Probeprüfungen für Sprachdiplome. Eigene Texte und Aufgaben. */
(function(){"use strict";
var root=document.getElementById("sk-mock");if(!root)return;
var D;try{D=JSON.parse(document.getElementById("sk-mock-data").textContent)}catch(e){return}
var LANG=D.lang||"en";
function el(t,c,h){var n=document.createElement(t);if(c)n.className=c;if(h!=null)n.innerHTML=h;return n}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function norm(s){return String(s||"").toLowerCase().replace(/[’`´]/g,"'").replace(/[.!?,;:]+$/,"").replace(/\s+/g," ").trim()}
function okAns(v,acc){v=norm(v);if(!v)return false;return(acc||[]).some(function(a){return norm(a)===v})}
/* ---------- speech for listening tasks ---------- */
var SS=("speechSynthesis" in window)?window.speechSynthesis:null;
function voice(lang,g){if(!SS)return null;var vs=[];try{vs=SS.getVoices()||[]}catch(e){}
 var re=new RegExp("^"+lang,"i"),bad=/eloquence|espeak|compact|novelty|grandma|grandpa|rocko|shelley|sandy|\bflo\b|\breed\b|\beddy\b|bahh|bells|boing|bubbles|cellos|wobble|zarvox|trinoids|whisper|organ|jester|superstar|albert/i;
 var c=vs.filter(function(v){return re.test((v.lang||"").replace("_","-"))&&!bad.test(v.name||"")});
 c.sort(function(a,b){var s=function(v){return(/premium|enhanced|neural|natural|online|google/i.test(v.name)?10:0)}; return s(b)-s(a)});
 if(g){var F=/anna|amelie|audrey|aurelie|marie|julie|helena|monica|paulina|alice|federica|elsa|samantha|karen|kate|serena|moira|tessa|fiona|victoria|susan|libby|sonia|female|google uk english female|google us english/i,M=/daniel|thomas|nicolas|jorge|diego|luca|giorgio|alex|fred|oliver|arthur|george|ryan|male|google uk english male/i;var h=c.filter(function(v){return(g==="m"?M:F).test(v.name)});if(h.length)return h[0]}
 return c[0]||null}
function hasVoice(){return !!voice(LANG)}
var gen=0;
function speak(lines,done,rateBox){if(!SS){done&&done(false);return}var my=++gen,i=0;try{SS.cancel()}catch(e){}
 (function next(){if(my!==gen)return;if(i>=lines.length){done&&done(true);return}var L=lines[i++],u=new SpeechSynthesisUtterance(L.t),v=voice(LANG,L.g);if(v){u.voice=v;u.lang=v.lang}else u.lang=LANG;u.rate=rateBox&&rateBox.r||0.95;var fin=false,wd=setTimeout(f,6000+L.t.length*140);function f(){if(fin)return;fin=true;clearTimeout(wd);setTimeout(next,L.pause||350)}u.onend=f;u.onerror=f;try{SS.speak(u)}catch(e){f()}})()}
function stopSpeak(){gen++;try{SS&&SS.cancel()}catch(e){}}
/* ---------- rendering ---------- */
var state={},tabs=el("div","mk-tabs"),body=el("div","mk-body");root.innerHTML="";
var intro=el("p","mk-intro",esc(D.intro||""));root.appendChild(intro);root.appendChild(tabs);root.appendChild(body);
D.sections.forEach(function(sec,si){var b=el("button","mk-tab",esc(sec.title)+(sec.minutes?' <small>'+sec.minutes+' Min.</small>':""));b.type="button";b.onclick=function(){show(si)};tabs.appendChild(b)});
function timer(box,minutes){var t=el("div","mk-timer"),left=minutes*60,run=null,lbl=el("span","mk-time"),bt=el("button","mk-btn","Uhr starten");bt.type="button";
 function draw(){var m=Math.floor(Math.max(left,0)/60),s=Math.max(left,0)%60;lbl.textContent=(left<0?"Zeit um · ":"")+m+":"+("0"+s).slice(-2)}
 bt.onclick=function(){if(run){clearInterval(run);run=null;bt.textContent="Weiter"}else{run=setInterval(function(){left--;draw();if(left===0){t.classList.add("mk-over")}},1000);bt.textContent="Pause"}};
 draw();t.appendChild(lbl);t.appendChild(bt);box.appendChild(t);return t}
function show(si){stopSpeak();[].forEach.call(tabs.children,function(b,i){b.classList.toggle("on",i===si);b.setAttribute("aria-pressed",i===si)});
 var sec=D.sections[si];body.innerHTML="";var h=el("h2","mk-h",esc(sec.title));body.appendChild(h);
 if(sec.info)body.appendChild(el("p","mk-info",esc(sec.info)));
 if(sec.minutes)timer(body,sec.minutes);
 var st=state[si]=state[si]||{items:[]};st.items=[];
 sec.parts.forEach(function(p,pi){body.appendChild(part(p,si,pi,st))});
 if(sec.parts.some(function(p){return p.items&&p.items.length})){var row=el("div","mk-row"),c=el("button","mk-btn go","Auswerten");c.type="button";var res=el("div","mk-res");res.setAttribute("role","status");
  c.onclick=function(){var got=0,max=0;st.items.forEach(function(it){var r=it.check();max+=it.pts;got+=r?it.pts:0});var pct=max?Math.round(got/max*100):0;
   res.innerHTML="<b>"+got+" von "+max+" Punkten ("+pct+" %)</b> "+esc(band(sec,pct));res.className="mk-res show"};
  row.appendChild(c);body.appendChild(row);body.appendChild(res)}
 window.scrollTo({top:root.getBoundingClientRect().top+window.scrollY-70,behavior:"smooth"})}
function band(sec,pct){var b=(sec.bands||D.bands||[]).filter(function(x){return pct>=x[0]})[0];return b?"· "+b[1]:""}
function part(p,si,pi,st){var w=el("section","mk-part");w.appendChild(el("h3","mk-ph",esc(p.title)));
 if(p.task)w.appendChild(el("p","mk-task",esc(p.task)));
 if(p.listen){var lb=el("div","mk-listen"),play=el("button","mk-btn","▶ Aufnahme abspielen"),tr=el("details","mk-tr");play.type="button";var plays=0,max=p.plays||2;
  tr.innerHTML="<summary>Transkript anzeigen</summary>"+p.listen.map(function(l){return"<p lang=\""+LANG+"\">"+(l.who?"<b>"+esc(l.who)+":</b> ":"")+esc(l.t)+"</p>"}).join("");
  var note=el("span","mk-note","Du hörst den Text "+max+"-mal, wie in der Prüfung.");
  play.onclick=function(){if(plays>=max)return;if(!voice(LANG)){tr.open=true;note.textContent="Auf diesem Gerät ist keine Stimme in dieser Sprache installiert. Lies das Transkript mit Zeitlimit.";return}plays++;play.disabled=true;speak(p.listen,function(){play.disabled=plays>=max;play.textContent=plays>=max?"Beide Durchgänge gehört":"▶ Zweiter Durchgang"})};
  if(!SS){play.disabled=true;tr.open=true}lb.appendChild(play);lb.appendChild(note);w.appendChild(lb);w.appendChild(tr)}
 if(p.text){var tx=el("div","mk-text");tx.setAttribute("lang",LANG);var html=esc(p.text).replace(/\n\n+/g,"</p><p>").replace(/\[(\d+)\]/g,function(m,n){return'<span class="mk-gapno">('+n+')</span>'});tx.innerHTML="<p>"+html+"</p>";w.appendChild(tx)}
 if(p.options&&p.kind==="pick"){var ol=el("ol","mk-opts");ol.setAttribute("type","A");ol.setAttribute("lang",LANG);p.options.forEach(function(o){ol.appendChild(el("li","",esc(o)))});w.appendChild(ol)}
 (p.items||[]).forEach(function(it,ii){w.appendChild(item(p,it,ii,st))});
 if(p.write)w.appendChild(writeBox(p.write));
 if(p.speak)w.appendChild(speakBox(p.speak));
 return w}
function letters(n){return"ABCDEFGHIJ".slice(0,n).split("")}
function item(p,it,ii,st){var q=el("div","mk-q"),k=p.kind,num=it.n||ii+1;q.appendChild(el("p","mk-qp",'<b>'+num+'.</b> '+(it.q?'<span lang="'+LANG+'">'+esc(it.q)+'</span>':"")));
 if(it.listen){var ib=el("div","mk-listen"),pb=el("button","mk-btn","▶ Abspielen"),cnt=0;pb.type="button";pb.onclick=function(){if(cnt>=2)return;cnt++;pb.disabled=true;if(!voice(LANG)){tr2.open=true;pb.textContent="Keine Stimme auf diesem Gerät: Transkript lesen";return}speak(it.listen,function(){pb.disabled=cnt>=2;pb.textContent=cnt>=2?"Zweimal gehört":"▶ Zweiter Durchgang"})};var tr2=el("details","mk-tr");tr2.innerHTML="<summary>Transkript</summary>"+it.listen.map(function(l){return'<p lang="'+LANG+'">'+(l.who?"<b>"+esc(l.who)+":</b> ":"")+esc(l.t)+"</p>"}).join("");ib.appendChild(pb);if(!SS)pb.disabled=true;q.appendChild(ib);q.appendChild(tr2)}
 var fb=el("p","mk-fb");fb.hidden=true;var check,pts=it.pts||p.pts||1;
 if(k==="mc"||k==="pick"){var opts=k==="pick"?letters(p.options.length):it.o,sel=null,box=el("div","mk-o");opts.forEach(function(o,oi){var b=el("button","",esc(k==="pick"?o:("ABCD"[oi]+"  "+o)));b.type="button";b.setAttribute("lang",LANG);b.onclick=function(){sel=oi;[].forEach.call(box.children,function(x,xi){x.classList.toggle("sel",xi===oi)})};box.appendChild(b)});q.appendChild(box);
  check=function(){var r=sel===it.a;[].forEach.call(box.children,function(x,xi){x.classList.toggle("ok",xi===it.a);x.classList.toggle("no",xi===sel&&!r)});fb.hidden=false;fb.innerHTML=(r?"✓ Richtig. ":"✗ Richtig ist "+(k==="pick"?letters(p.options.length)[it.a]:"ABCD"[it.a])+". ")+esc(it.e||"");return r}}
 else if(k==="gap"||k==="word"||k==="transform"||k==="letters"){
  if(k==="transform"){q.appendChild(el("p","mk-kw",'<span lang="'+LANG+'">'+esc(it.first)+'</span><br><b class="mk-key">'+esc(it.key)+'</b><br><span lang="'+LANG+'">'+esc(it.before)+' ____ '+esc(it.after)+'</span>'))}
  if(k==="word")q.appendChild(el("p","mk-kw","Stammwort: <b lang=\""+LANG+"\">"+esc(it.stem)+"</b>"));
  if(k==="letters")q.appendChild(el("p","mk-kw",'<span lang="'+LANG+'">'+esc(it.shown)+'…</span>'));
  var inp=el("input","mk-in");inp.type="text";inp.setAttribute("autocomplete","off");inp.setAttribute("spellcheck","false");inp.setAttribute("lang",LANG);inp.setAttribute("aria-label","Antwort "+num);q.appendChild(inp);
  check=function(){var v=inp.value;if(k==="letters")v=it.shown+v;var r=okAns(v,it.acc);inp.classList.toggle("ok",r);inp.classList.toggle("no",!r);fb.hidden=false;fb.innerHTML=(r?"✓ Richtig. ":"✗ Lösung: <b lang=\""+LANG+"\">"+esc(it.acc[0])+"</b>. ")+esc(it.e||"");return r}}
 else if(k==="order"){var pool=it.w.slice(),chosen=[],line=el("div","mk-line"),bank=el("div","mk-bank");pool.forEach(function(w,wi){var b=el("button","",esc(w));b.type="button";b.setAttribute("lang",LANG);b.onclick=function(){if(b.disabled)return;b.disabled=true;chosen.push(wi);var c=el("button","",esc(w));c.type="button";c.onclick=function(){chosen.splice(chosen.indexOf(wi),1);c.remove();b.disabled=false};line.appendChild(c)};bank.appendChild(b)});
  q.appendChild(el("p","mk-kw",'<span lang="'+LANG+'">'+esc(it.lead||"")+'</span>'));q.appendChild(line);q.appendChild(bank);
  check=function(){var s=chosen.map(function(i){return pool[i]}).join(" ");var r=okAns(s,[it.ans]);line.classList.toggle("ok",r);line.classList.toggle("no",!r);fb.hidden=false;fb.innerHTML=(r?"✓ Richtig. ":"✗ Lösung: <b lang=\""+LANG+"\">"+esc(it.ans)+"</b>. ")+esc(it.e||"");return r}}
 q.appendChild(fb);st.items.push({check:check,pts:pts});return q}
function writeBox(w){var b=el("div","mk-write"),ta=el("textarea","mk-ta"),cnt=el("p","mk-cnt","0 Wörter"),crit=el("details","mk-crit"),model=el("details","mk-model");ta.setAttribute("lang",LANG);ta.rows=12;ta.setAttribute("aria-label","Dein Text");
 ta.oninput=function(){var n=(ta.value.trim().match(/\S+/g)||[]).length;cnt.textContent=n+" Wörter"+(w.min?" (verlangt: "+w.min+(w.max?"–"+w.max:"+")+")":"");cnt.className="mk-cnt"+(w.min&&(n<w.min||(w.max&&n>w.max))?" warn":"")};
 crit.innerHTML="<summary>So wird bewertet</summary><ul>"+w.criteria.map(function(c){return"<li>"+esc(c)+"</li>"}).join("")+"</ul><p>Prüfe deinen Text Punkt für Punkt. Eine automatische Note gibt es nicht.</p>";
 model.innerHTML='<summary>Mustertext zum Vergleich</summary><div lang="'+LANG+'"><p>'+esc(w.model).replace(/\n\n+/g,"</p><p>")+"</p></div>";
 b.appendChild(ta);b.appendChild(cnt);b.appendChild(crit);b.appendChild(model);return b}
function speakBox(s){var b=el("div","mk-speak");(s.prompts||[]).forEach(function(pr,i){var r=el("div","mk-sp");r.appendChild(el("p","",'<b>'+(i+1)+'.</b> <span lang="'+LANG+'">'+esc(pr.q)+'</span>'));
  var btn=el("button","mk-btn",(pr.prep?"Vorbereiten "+pr.prep+" s, dann ":"")+"Sprechen "+pr.sec+" s"),info=el("span","mk-note","");btn.type="button";
  btn.onclick=function(){btn.disabled=true;var phase=pr.prep?"prep":"talk",left=pr.prep||pr.sec;if(pr.say)speak([{t:pr.q}],function(){});var iv=setInterval(function(){info.textContent=(phase==="prep"?"Vorbereitung: ":"Sprich jetzt: ")+left+" s";left--;if(left<0){if(phase==="prep"){phase="talk";left=pr.sec}else{clearInterval(iv);info.textContent="Zeit um.";btn.disabled=false}}},1000)};
  r.appendChild(btn);r.appendChild(info);if(pr.model){var m=el("details","mk-model");m.innerHTML='<summary>Beispielantwort</summary><p lang="'+LANG+'">'+esc(pr.model)+"</p>";r.appendChild(m)}b.appendChild(r)});
 if(s.criteria){var c=el("details","mk-crit");c.innerHTML="<summary>So wird bewertet</summary><ul>"+s.criteria.map(function(x){return"<li>"+esc(x)+"</li>"}).join("")+"</ul>";b.appendChild(c)}
 return b}
var start=D.sections.findIndex?0:0;show(start);
if(SS){try{SS.getVoices();SS.onvoiceschanged=function(){}}catch(e){}}
})();
