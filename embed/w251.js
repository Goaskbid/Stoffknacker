/*! © 2026 Stoffknacker. Widgets für Schulen, Lehrpersonen und Bildungspartner. Eigene Inhalte, alle Rechte vorbehalten. */
(function(){"use strict";
var H="https://stoffknacker.com",P=new URLSearchParams(location.search),de=document.documentElement,W=document.body.getAttribute("data-w"),root=document.getElementById("w");
function p(k,d){var v=P.get(k);return v==null||v===""?d:v}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function L(i){return"ABCDE".charAt(i)}
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function today(){var d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()}
function dateLabel(){try{return new Date().toLocaleDateString("de-CH",{weekday:"short",day:"numeric",month:"short"})}catch(e){return""}}
function abs(u){return H+u}
var IC={q:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.2 9a3 3 0 1 1 4.3 2.7c-.9.4-1.5 1.2-1.5 2.2v.6M12 18h.01" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
 book:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5C6.5 4 9.5 4 12 6c2.5-2 5.5-2 8-.5V19c-2.5-1.5-5.5-1.5-8 .5-2.5-2-5.5-2-8-.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 6v13.5" stroke="currentColor" stroke-width="1.8"/></svg>',
 cap:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 9 12 4.5 21.5 9 12 13.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M6.5 11v4.5c3 2.2 8 2.2 11 0V11M21.5 9v5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
 talk:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v10H9l-5 4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 9h8M8 12h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
 clock:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
 list:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="4.5" cy="6" r="1.3" fill="currentColor"/><circle cx="4.5" cy="12" r="1.3" fill="currentColor"/><circle cx="4.5" cy="18" r="1.3" fill="currentColor"/></svg>',
 say:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'};
/* ---------- look ---------- */
var th=p("thema","hell");if(th==="auto")th=(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches)?"dark":"light";de.setAttribute("data-theme",th==="dunkel"||th==="dark"?"dark":"light");
var sz=p("groesse","standard");de.setAttribute("data-size",/^(kompakt|standard|gross)$/.test(sz)?sz:"standard");
var col=p("farbe","");if(/^[0-9a-fA-F]{6}$/.test(col)){de.style.setProperty("--acc","#"+col);de.style.setProperty("--acc2","#"+shade(col,-.18));var dk=de.getAttribute("data-theme")==="dark";de.style.setProperty("--tint",dk?"#"+shade(col,-.6):"#"+mix(col,.9));de.style.setProperty("--acct",dk?"#"+mix(col,.5):"#"+col)}
if(P.get("auto")==="1")de.classList.add("auto");
function shade(h,f){var n=parseInt(h,16),r=n>>16,g=n>>8&255,b=n&255;function c(x){return Math.max(0,Math.min(255,Math.round(x*(1+f))))}return((1<<24)+(c(r)<<16)+(c(g)<<8)+c(b)).toString(16).slice(1)}
function mix(h,t){var n=parseInt(h,16),r=n>>16,g=n>>8&255,b=n&255;function c(x){return Math.round(x+(255-x)*t)}return((1<<24)+(c(r)<<16)+(c(g)<<8)+c(b)).toString(16).slice(1)}
/* ---------- frame ---------- */
function frame(o){return'<div class="w" role="region" aria-label="'+esc(o.kick+": "+o.title)+'"><div class="w-head"><span class="w-ic">'+o.icon+'</span><div class="w-ht"><p class="w-k">'+esc(o.kick)+'</p><p class="w-t">'+esc(o.title)+'</p>'+(o.sub?'<p class="w-s">'+esc(o.sub)+'</p>':'')+'</div>'+(o.chip?'<span class="w-chip">'+esc(o.chip)+'</span>':'')+'</div><div class="w-body" id="wb">'+o.body+'</div><div class="w-foot"><a class="w-brand" href="'+esc(o.brandUrl||H+"/")+'" target="_blank" rel="noopener">'+esc(o.brandText||"Lernmaterial von")+' <b>Stoffknacker</b></a><a href="'+esc(o.link)+'" target="_blank" rel="noopener">'+esc(o.linkText)+' ›</a></div></div>'}
function postH(){try{var h=Math.ceil(document.querySelector(".w").getBoundingClientRect().height)+2;parent.postMessage({skw:1,h:h,id:P.get("id")||""},"*")}catch(e){}}
function done(){postH();setTimeout(postH,300);if(window.ResizeObserver){try{new ResizeObserver(postH).observe(document.querySelector(".w"))}catch(e){}}}
function get(u){return fetch(u,{cache:"force-cache"}).then(function(r){if(!r.ok)throw 0;return r.json()})}
var DATA=null;function meta(){return DATA?Promise.resolve(DATA):get("../data/widgets.json").then(function(d){DATA=d;return d})}
function fail(){var b=document.getElementById("wb");if(b&&!b.querySelector(".l-empty"))b.insertAdjacentHTML("beforeend",'<p class="l-empty">Die aktuellen Inhalte konnten nicht geladen werden. Alles findest du direkt auf <a href="'+H+'/" target="_blank" rel="noopener">stoffknacker.com</a>.</p>');done()}
/* ---------- Tagesaufgabe ---------- */
function aufgabe(){meta().then(function(M){var f=p("fach","mathematik");if(!M.subj[f])f="mathematik";var S=M.subj[f];
 return get("../data/aufgaben-"+f+".json").then(function(pool){var n=Math.max(1,Math.min(10,+p("anzahl",5)||5)),base=hash(today()+f),idx=[],seen={};for(var i=0;idx.length<Math.min(n,pool.length)&&i<200;i++){var k=(base+i*7919)%pool.length;if(!seen[k]){seen[k]=1;idx.push(k)}}
  var cur=0,res=[];function show(){var q=pool[idx[cur]],c=M.ch[q.c]||{};
   var body='<p class="q-p">'+esc(q.p)+'</p><div class="q-o" role="group" aria-label="Antworten">'+q.o.map(function(o,i){return'<button type="button" class="q-b" data-i="'+i+'"><span class="q-l">'+L(i)+'</span><span>'+esc(o)+'</span></button>'}).join("")+'</div><div class="q-fb" id="fb" hidden aria-live="polite"></div><div class="q-nav"><span class="q-dots" aria-hidden="true">'+idx.map(function(x,j){return'<i class="'+(j===cur?"on":res[j]===1?"ok":res[j]===0?"no":"")+'"></i>'}).join("")+'</span>'+(idx.length>1?'<button type="button" class="w-btn ghost" id="nx">'+(cur<idx.length-1?"Nächste Aufgabe ›":"Von vorn ›")+'</button>':'')+'</div>';
   root.innerHTML=frame({icon:IC.q,kick:"Aufgabe des Tages · "+S.t,title:p("titel",c.t||S.t),chip:dateLabel(),body:body,link:abs(c.u||S.u),linkText:"Ganzes Kapitel üben",brandUrl:abs(S.u)});
   [].forEach.call(root.querySelectorAll(".q-b"),function(b){b.onclick=function(){var i=+b.getAttribute("data-i"),ok=i===q.a;res[cur]=ok?1:0;[].forEach.call(root.querySelectorAll(".q-b"),function(x,j){x.disabled=true;if(j===q.a)x.classList.add("good");else if(j===i)x.classList.add("bad")});
    var fb=document.getElementById("fb");fb.hidden=false;fb.innerHTML=(ok?'<b class="y">Richtig.</b> ':'<b class="n">Nicht ganz.</b> Richtig ist '+L(q.a)+'. ')+esc(q.e||"")+(q.w&&q.w.length?'<ol class="hide-k">'+q.w.map(function(s){return"<li>"+esc(s)+"</li>"}).join("")+"</ol>":"");
    var d=root.querySelectorAll(".q-dots i")[cur];if(d)d.className=ok?"ok":"no";postH()}});
   var nx=document.getElementById("nx");if(nx)nx.onclick=function(){cur=(cur+1)%idx.length;show();var b=root.querySelector(".q-b");if(b)b.focus()};done()}
  show()})}).catch(fail)}
/* ---------- Fachkarte ---------- */
function fach(){meta().then(function(M){var f=p("fach","mathematik");if(!M.subj[f])f="mathematik";var S=M.subj[f],ab=p("abschluss",""),Q=M.quals[ab];
 var groups=S.g.map(function(g){return{h:g.h,ids:g.ids.filter(function(id){var c=M.ch[id];return c&&(!Q||c.q.indexOf(ab)>=0)})}}).filter(function(g){return g.ids.length});
 var all=[];groups.forEach(function(g){all=all.concat(g.ids)});var nq=all.reduce(function(a,id){return a+(M.ch[id].n||0)},0);
 var body='<div class="stats hide-k"><div class="stat"><b>'+all.length+'</b><span>Kapitel</span></div><div class="stat"><b>'+nq.toLocaleString("de-CH")+'</b><span>Aufgaben mit Lösung</span></div><div class="stat"><b>0 CHF</b><span>ohne Konto</span></div></div>'
  +'<input class="l-search hide-k" type="search" id="sq" placeholder="Kapitel suchen, z. B. '+esc((M.ch[all[0]]||{}).t||"")+'" aria-label="Kapitel suchen"><div id="ll"></div>';
 root.innerHTML=frame({icon:IC.book,kick:(Q?Q.t+" · ":"")+"Kapitel zum Lernen",title:p("titel",S.t),sub:Q?"Nur Kapitel, die für "+Q.t+" zählen":"Mit Erklärung, Übungen und Lösungswegen",body:body,link:abs(Q?Q.u+"#module":S.u),linkText:"Alle Kapitel",brandUrl:abs(S.u)});
 var lim=de.getAttribute("data-size")==="kompakt"?6:400;
 function draw(qs){qs=(qs||"").toLowerCase();var h="",k=0;groups.forEach(function(g){var ids=g.ids.filter(function(id){return!qs||M.ch[id].t.toLowerCase().indexOf(qs)>=0});if(!ids.length||k>=lim)return;h+=(g.h&&lim>6?'<p class="l-g">'+esc(g.h)+'</p>':'')+'<ul class="l-list">'+ids.slice(0,lim-k).map(function(id){var c=M.ch[id];k++;return'<li><a class="l-a" href="'+abs(c.u)+'" target="_blank" rel="noopener"><span class="l-n">'+k+'</span><span class="l-x"><b>'+esc(c.t)+'</b><span>'+(c.n?c.n+" Aufgaben":"Lektion")+(c.m?" · "+c.m+" Min.":"")+'</span></span><span class="l-go" aria-hidden="true">›</span></a></li>'}).join("")+'</ul>'});document.getElementById("ll").innerHTML=h||'<p class="l-empty">Kein Kapitel passt zur Suche.</p>';postH()}
 draw("");var sq=document.getElementById("sq");sq.oninput=function(){draw(sq.value)};done()}).catch(fail)}
/* ---------- Prüfungsweg ---------- */
function abschluss(){meta().then(function(M){var a=p("abschluss","passerelle");if(!M.quals[a])a="passerelle";var Q=M.quals[a],per={};
 Object.keys(M.ch).forEach(function(id){var c=M.ch[id];if(c.q.indexOf(a)>=0){(per[c.f]=per[c.f]||[]).push(id)}});
 var subs=Object.keys(per).sort(function(x,y){return per[y].length-per[x].length}),total=subs.reduce(function(s,k){return s+per[k].length},0),nq=0;subs.forEach(function(k){per[k].forEach(function(id){nq+=M.ch[id].n||0})});
 var body='<p class="w-s hide-k" style="margin:0 0 12px">'+esc(Q.lead)+'</p><div class="stats"><div class="stat"><b>'+subs.length+'</b><span>Fächer</span></div><div class="stat"><b>'+total+'</b><span>Kapitel</span></div><div class="stat"><b>'+nq.toLocaleString("de-CH")+'</b><span>Aufgaben</span></div></div><div class="tiles">'
  +subs.slice(0,de.getAttribute("data-size")==="kompakt"?4:40).map(function(k){var S=M.subj[k]||{t:k,u:"/lernen/"};return'<a class="tile" href="'+abs(S.u)+'" target="_blank" rel="noopener"><b>'+esc(S.t)+'</b><span>'+per[k].length+' Kapitel</span></a>'}).join("")+'</div>'
  +'<div class="acts hide-k">'+(Q.sim?'<a class="w-btn" href="'+abs(Q.sim)+'" target="_blank" rel="noopener">Prüfung mit Uhr schreiben</a>':'')+'<a class="w-btn ghost" href="'+abs(Q.u)+'" target="_blank" rel="noopener">Übersicht '+esc(Q.t)+'</a></div>';
 root.innerHTML=frame({icon:IC.cap,kick:"Prüfungsvorbereitung",title:p("titel",Q.t+": alles zum Lernen"),body:body,link:abs(Q.u),linkText:"Zur Übersicht",brandUrl:abs(Q.u)});done()}).catch(fail)}
/* ---------- Wort des Tages ---------- */
var LN={en:"Englisch",fr:"Französisch",es:"Spanisch",it:"Italienisch"};
function wortschatz(){var l=p("sprache","en");if(!LN[l])l="en";var lv=p("niveau","B1");
 get("../data/wort-"+l+".json").then(function(V){var items=V.items.filter(function(x){return x[2]===lv});if(items.length<20){items=V.items;lv=""}
  var n=5,base=hash(today()+l+lv),idx=[];for(var i=0;idx.length<n&&i<100;i++){var k=(base+i*104729)%items.length;if(idx.indexOf(k)<0)idx.push(k)}var cur=0;
  function show(){var w=items[idx[cur]],opts=[w[1]],tries=0;while(opts.length<3&&tries<50){var o=items[(hash(w[0]+tries)%items.length)][1];tries++;if(opts.indexOf(o)<0)opts.push(o)}var order=opts.map(function(o,i){return[hash(o+w[0]),o]}).sort(function(a,b){return a[0]-b[0]}).map(function(x){return x[1]}),ai=order.indexOf(w[1]);
   var body='<div class="v-card" lang="'+l+'"><span class="v-lv">'+esc((w[2]||lv)+" · "+LN[l])+'</span><div class="v-top"><p class="v-w">'+esc(w[0])+'</p><button type="button" class="v-say" id="say" aria-label="Aussprache anhören">'+IC.say+'</button></div><p class="v-tr" id="tr" hidden lang="de">'+esc(w[1])+'</p></div>'
    +(w[3]?'<p class="v-ex hide-k"><span lang="'+l+'">'+esc(w[3])+'</span><i id="exde" hidden>'+esc(w[4]||"")+'</i></p>':'')
    +'<p class="v-q">Was bedeutet «'+esc(w[0])+'»?</p><div class="q-o">'+order.map(function(o,i){return'<button type="button" class="q-b" data-i="'+i+'"><span class="q-l">'+L(i)+'</span><span>'+esc(o)+'</span></button>'}).join("")+'</div><div class="q-nav"><span class="q-dots" aria-hidden="true">'+idx.map(function(x,j){return'<i class="'+(j===cur?"on":"")+'"></i>'}).join("")+'</span><button type="button" class="w-btn ghost" id="nx">Nächstes Wort ›</button></div>';
   root.innerHTML=frame({icon:IC.talk,kick:"Wort des Tages · "+LN[l],title:p("titel","Wortschatz "+(lv||"A2 bis B2")),chip:dateLabel(),body:body,link:abs(V.u),linkText:"Wortschatz trainieren",brandUrl:abs(V.u),brandText:"Wortschatz von"});
   [].forEach.call(root.querySelectorAll(".q-b"),function(b){b.onclick=function(){var i=+b.getAttribute("data-i");[].forEach.call(root.querySelectorAll(".q-b"),function(x,j){x.disabled=true;if(j===ai)x.classList.add("good");else if(j===i)x.classList.add("bad")});document.getElementById("tr").hidden=false;var e=document.getElementById("exde");if(e)e.hidden=false;postH()}});
   document.getElementById("nx").onclick=function(){cur=(cur+1)%idx.length;show()};
   var sb=document.getElementById("say");if(window.SKAudio)sb.onclick=function(){SKAudio.say(l,w[0]).then(function(ok){if(ok&&w[3])setTimeout(function(){SKAudio.say(l,w[3])},350);if(!ok&&"speechSynthesis" in window){try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(w[0]+(w[3]?". "+w[3]:""));u.lang={en:"en-GB",fr:"fr-FR",es:"es-ES",it:"it-IT"}[l];speechSynthesis.speak(u)}catch(e){}}})};else if(!("speechSynthesis" in window))sb.hidden=true;else sb.onclick=function(){try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(w[0]+(w[3]?". "+w[3]:""));u.lang={en:"en-GB",fr:"fr-FR",es:"es-ES",it:"it-IT"}[l];u.rate=.92;var vs=speechSynthesis.getVoices().filter(function(v){return(v.lang||"").toLowerCase().indexOf(l)===0});if(vs.length)u.voice=vs[0];speechSynthesis.speak(u)}catch(e){}};done()}
  show()}).catch(fail)}
/* ---------- Probeprüfung ---------- */
function probepruefung(){meta().then(function(M){var x=M.mocks,s=p("sprache",""),one=p("pruefung",s?"":"cambridge-b2-first"),list=one&&x[one]?[one]:Object.keys(x).filter(function(k){return!s||x[k].l===s});if(!list.length)list=["cambridge-b2-first"];
 function card(k){var m=x[k];return'<div class="x-card"><div class="x-top"><p>'+esc(LN[m.l]||"")+' · komplette Probeprüfung</p><h3>'+esc(m.t)+'</h3><div class="x-meta"><span>'+m.parts.length+' Teile</span><span>'+esc(m.dur)+'</span><span>'+m.n+' Aufgaben mit Auswertung</span></div></div>'+'<div class="x-go"><a class="w-btn" href="'+abs(m.u)+'" target="_blank" rel="noopener">Übungsset öffnen ›</a></div>'+(list.length===1?'<ul class="x-parts hide-k">'+m.parts.map(function(q){return'<li><b>'+esc(q[0])+'</b><span>'+(q[1]?q[1]+" Min.":"")+'</span></li>'}).join("")+'</ul>':'')+'</div>'}
 var body=list.length===1?card(list[0]):'<div class="x-list">'+list.map(card).join("")+'</div>';
 root.innerHTML=frame({icon:IC.clock,kick:"Sprachstand testen",title:p("titel",list.length===1?"Sprachstands-Test "+x[list[0]].t:"Sprachstands-Tests "+(LN[s]||"")),sub:"Eigene Übung von Stoffknacker, keine offizielle Prüfung",body:body,link:abs("/sprachen/pruefungen/"),linkText:"Alle Übungssets",brandUrl:abs(list.length===1?x[list[0]].u:"/sprachen/pruefungen/")});done()}).catch(fail)}
/* ---------- Lernsammlung ---------- */
function sammlung(){meta().then(function(M){var ids=(p("k",M.defaultSet.join(","))).split(",").map(function(s){return s.trim()}).filter(function(id){return M.ch[id]}).slice(0,30);if(!ids.length)ids=M.defaultSet;
 var mins=ids.reduce(function(a,id){return a+(M.ch[id].m||0)},0),nq=ids.reduce(function(a,id){return a+(M.ch[id].n||0)},0);
 var body='<ul class="l-list">'+ids.map(function(id,i){var c=M.ch[id],S=M.subj[c.f]||{t:""};return'<li><a class="l-a" href="'+abs(c.u)+'" target="_blank" rel="noopener"><span class="l-n">'+(i+1)+'</span><span class="l-x"><b>'+esc(c.t)+'</b><span>'+esc(S.t)+(c.n?" · "+c.n+" Aufgaben":"")+(c.m?" · "+c.m+" Min.":"")+'</span></span><span class="l-go" aria-hidden="true">›</span></a></li>'}).join("")+'</ul>';
 root.innerHTML=frame({icon:IC.list,kick:"Lernsammlung",title:p("titel","Unsere Lernsammlung"),sub:ids.length+" Kapitel · "+nq.toLocaleString("de-CH")+" Aufgaben"+(mins?" · rund "+Math.round(mins/60*10)/10+" h":""),body:body,link:abs("/lernen/"),linkText:"Alle Kapitel",brandUrl:abs("/einbinden/")});done()}).catch(fail)}
var R={aufgabe:aufgabe,fach:fach,abschluss:abschluss,wortschatz:wortschatz,probepruefung:probepruefung,sammlung:sammlung};
if(R[W])R[W]();else done();
})();
