/*! © 2026 Stoffknacker. Karteikarten, Arbeitsblatt und Lernstand pro Kapitel. */
(function(){"use strict";
var KK="stoffknacker-karten-v1",LK="stoffknacker-lernen-v1",GAP=[0,0,1,3,7,16,35];
function ld(k){try{return JSON.parse(localStorage.getItem(k)||"{}")||{}}catch(e){return{}}}
function sv(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function day(){return Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5)}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function buzz(ok){try{navigator.vibrate&&navigator.vibrate(ok?18:[30,40,30])}catch(e){}}
/* Lernstand eines Kapitels: Neu, Angefangen, Vertraut, Sicher */
function mastery(id){var L=ld(LK),c=(L.ch||{})[id],K=(ld(KK)[id]||{}),qc=(c&&c.qc)||[],best=0,days={};
 qc.forEach(function(q){var p=q[2]?q[1]/q[2]:0;if(p>best)best=p;if(p>=.9)days[Math.floor(q[0]/864e5)]=1});
 var kn=0,kt=0;Object.keys(K).forEach(function(k){kt++;if(K[k].b>=3)kn++});
 if(Object.keys(days).length>=2||(best>=.9&&kt&&kn/kt>=.8))return["sicher","Sicher",4];
 if(best>=.7||(kt&&kn/kt>=.6))return["vertraut","Vertraut",3];
 if(qc.length||kt||(c&&c.t))return["angefangen","Angefangen",2];return["neu","Neu",1]}
function badge(el,id){var m=mastery(id);el.innerHTML='<span class="sk239-mb m-'+m[0]+'" title="Dein Lernstand in diesem Kapitel"><i>'+"●●●●".slice(0,m[2])+'<u>'+"●●●●".slice(m[2])+'</u></i>'+m[1]+'</span>'+(m[2]<4?' <small>'+({1:"Starte mit dem Mini-Quiz.",2:"Schaffe 70 % im Mini-Quiz.",3:"Für «Sicher»: an zwei Tagen 90 % im Mini-Quiz."})[m[2]]+'</small>':"")}
function Deck(root){var id=root.dataset.id,C=JSON.parse(root.querySelector("script").textContent),st=ld(KK),S=st[id]||(st[id]={}),Q=[],qi=0,right=0;
 function save(){st[id]=S;sv(KK,st)}
 function menu(){var d=day(),due=C.filter(function(c,i){var x=S[i];return!x||x.d<=d}).length,kn=C.filter(function(c,i){return S[i]&&S[i].b>=3}).length;
  root.innerHTML='<div class="kk-top"><span><b>'+kn+'</b> von '+C.length+' sicher</span><span><b>'+due+'</b> heute dran</span></div><button type="button" class="kk-go">▶ '+Math.min(10,due||C.length)+' Karten üben</button>'}
 function start(){var d=day(),due=C.map(function(c,i){return i}).filter(function(i){var x=S[i];return!x||x.d<=d});if(!due.length)due=C.map(function(c,i){return i});Q=due.slice(0,10);qi=0;right=0;show()}
 function show(){var i=Q[qi],c=C[i];root.innerHTML='<div class="kk-pg"><span style="width:'+Math.round(100*qi/Q.length)+'%"></span></div><div class="kk-card"><p class="kk-n">'+(qi+1)+' / '+Q.length+'</p><p class="kk-f">'+esc(c[0])+'</p><button type="button" class="kk-flip">Umdrehen</button></div>'}
 root.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
  if(b.classList.contains("kk-go"))return start();
  if(b.classList.contains("kk-flip")){var c=C[Q[qi]];b.parentNode.innerHTML='<p class="kk-n">'+(qi+1)+' / '+Q.length+'</p><p class="kk-f">'+esc(c[0])+'</p><p class="kk-b">'+esc(c[1])+'</p><div class="kk-o"><button type="button" class="kk-k" data-k="1">✓ Gewusst</button><button type="button" class="kk-k" data-k="0">✗ Noch nicht</button></div>';return}
  if(b.classList.contains("kk-k")){var i=Q[qi],x=S[i]||{b:0,d:0},ok=b.dataset.k==="1";x.b=ok?Math.min(6,x.b+1):1;x.d=day()+(ok?GAP[x.b]:0);S[i]=x;save();if(ok)right++;buzz(ok);qi++;
   if(qi<Q.length)show();else{root.innerHTML='<div class="kk-end"><p><b>'+right+' von '+Q.length+' gewusst.</b> '+(right===Q.length?"Stark! Die Karten kommen in ein paar Tagen zur Kontrolle wieder.":"Die offenen Karten kommen heute nochmals dran.")+'</p><button type="button" class="kk-back">Zurück</button></div>';document.querySelectorAll(".sk239-m").forEach(function(m){badge(m,m.dataset.id)})}return}
  if(b.classList.contains("kk-back"))return menu()});
 menu()}
function printWS(btn){var ws=btn.closest("section").querySelector(".sk239-ws");if(!ws)return;var c=ws.cloneNode(true);c.hidden=false;c.classList.add("sk239-ws-print");document.body.appendChild(c);document.documentElement.classList.add("sk239-printing");
 function done(){document.documentElement.classList.remove("sk239-printing");c.remove();window.removeEventListener("afterprint",done)}window.addEventListener("afterprint",done);setTimeout(function(){window.print();setTimeout(done,1500)},50)}
function subjectBadges(){var ids={};document.querySelectorAll('main a[href]').forEach(function(a){var h=a.getAttribute("href");var m=h.match(/^(?:\.\.\/)*(?:lernen\/[a-z0-9-]+\/)?([a-z0-9]+(?:-[a-z0-9]+)+)\/$/);if(!m||a.querySelector(".sk239-mb"))return;var mm=mastery(m[1]);if(mm[2]<2)return;a.insertAdjacentHTML("beforeend",' <span class="sk239-mb m-'+mm[0]+' mini">'+mm[1]+'</span>')})}
function init(){document.querySelectorAll(".sk239-m").forEach(function(m){badge(m,m.dataset.id)});document.querySelectorAll(".sk239-deck").forEach(Deck);
 document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest(".sk239-print");if(b)printWS(b)});if(!document.querySelector(".sk239-m"))subjectBadges()}
document.readyState==="loading"?document.addEventListener("DOMContentLoaded",init):init();
})();
