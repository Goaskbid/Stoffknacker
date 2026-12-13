/*! © 2026 Stoffknacker. r258: Lehrfiguren antippen, Test-Schnellstart, Sprungziele in Kapiteln. */
(function(){"use strict";var H=document.documentElement;if(H.__r258)return;H.__r258=1;
var L="/assets/film/lehrer/";
var T={
 "lena":["Lena","Mathematik und Informatik","Mathe ist kein Zauber. Ein Beispiel, ein Trick, und du rechnest selbst.",[["Mathematik","/lernen/mathematik/"],["Informatik","/lernen/informatik/"],["Technik und Umwelt","/lernen/technik-und-umwelt/"]],"mathematik"],
 "sophie":["Sophie","Biologie, Chemie und Physik","Ich zeige dir, was in der Zelle, im Reagenzglas und im Stromkreis wirklich passiert.",[["Biologie","/lernen/biologie/"],["Chemie","/lernen/chemie/"],["Physik","/lernen/physik/"]],"biologie"],
 "alex":["Alex","Geschichte, Geografie und Gesellschaft","Geschichte ist eine Kette aus Ursachen und Folgen. Wir knüpfen sie zusammen.",[["Geschichte","/lernen/geschichte/"],["Geografie","/lernen/geografie/"],["Sozialwissenschaften","/lernen/sozialwissenschaften/"]],"geschichte"],
 "marco":["Marco","Deutsch, Latein, Kunst und Musik","Texte, Bilder, Musik: Ich helfe dir, sie zu lesen und selbst gut zu schreiben.",[["Deutsch","/lernen/deutsch/"],["Latein","/lernen/latein/"],["Gestaltung, Musik und Theater","/lernen/kunst-und-musik/"]],"deutsch"],
 "maya":["Maya","Fremdsprachen","Englisch, Französisch, Italienisch, Spanisch: Wir sprechen vom ersten Tag an.",[["Englisch","/lernen/englisch/"],["Französisch","/lernen/franzoesisch/"],["Italienisch","/lernen/italienisch/"],["Spanisch","/lernen/spanisch/"],["Einstufungstest","/sprachen/einstufungstest/"]],"englisch"],
 "dr-kofi":["Dr. Kofi","Wirtschaft, Recht und Rechnungswesen","Buchhaltung, Verträge, Märkte: mit echten Zahlen aus dem Alltag erklärt.",[["Wirtschaft und Recht","/lernen/wirtschaft-und-recht/"],["Rechnungswesen","/lernen/rechnungswesen/"],["Schule fürs Leben","/schule-fuers-leben/"]],"wirtschaft-und-recht"],
 "frau-keller":["Frau Keller","Lernplanung und Prüfungsvorbereitung","Sag mir, wann dein Test ist. Ich mache dir einen Plan, der in deinen Alltag passt.",[["Prüfungen","/pruefungsvorbereitung/"],["Probeprüfungen","/pruefungssimulation/"],["Berufswahl-Check","/berufswahl/"]],""]};
var ORDER_D=["frau-keller","dr-kofi","sophie","lena","alex","maya","marco"],ORDER_M=["lena","alex","sophie","maya"];
var CSS=
'.tp8-bg{position:fixed;inset:0;z-index:2147482000;background:rgba(14,10,40,.55);display:flex;align-items:flex-end;justify-content:center;padding:12px;animation:tp8f .2s ease both}'+
'@media(min-width:700px){.tp8-bg{align-items:center}}@keyframes tp8f{from{opacity:0}}'+
'.tp8{position:relative;width:100%;max-width:520px;max-height:calc(100dvh - 24px);overflow:auto;background:#fbfaff;color:#141833;border:2px solid #141833;border-radius:24px 28px 24px 26px;box-shadow:8px 8px 0 #7c5cff;padding:18px;box-sizing:border-box;font-family:"Public Sans",system-ui,sans-serif;animation:tp8u .35s cubic-bezier(.2,1.3,.4,1) both}'+
'@keyframes tp8u{from{transform:translateY(40px);opacity:0}}.tp8 *{box-sizing:border-box}'+
'.tp8-x{position:absolute;top:10px;right:10px;width:40px;height:40px;border:2px solid #141833;border-radius:12px;background:#fff;font:800 20px/1 system-ui;color:#141833;cursor:pointer}'+
'.tp8-top{display:grid;grid-template-columns:132px 1fr;gap:12px;align-items:end;margin:0 40px 12px 0}'+
'.tp8-fig{position:relative;width:132px;height:132px;border-radius:50% 50% 18px 18px;background:var(--c);overflow:hidden;border:2px solid #141833}'+
'.tp8-fig img{position:absolute;left:-6%;bottom:-4%;width:112%;height:auto}.tp8-fig .tp8-o{opacity:0}'+
'.tp8-say{position:relative;background:#fff;border:2px solid #141833;border-radius:18px 20px 18px 6px;padding:10px 12px;font-size:15.5px;line-height:1.45;min-height:84px}'+
'.tp8-say b{display:block;font:800 22px/1.1 "Bricolage Grotesque","Public Sans",system-ui,sans-serif}.tp8-say small{display:block;font-size:13px;color:#4a4f68;font-weight:700;margin:2px 0 6px}'+
'.tp8-go{display:flex;align-items:center;gap:10px;width:100%;margin:6px 0 10px;padding:14px 16px;border:2px solid #141833;border-radius:15px 17px 14px 16px;background:#b8ff4a;box-shadow:4px 4px 0 #141833;color:#141833!important;text-decoration:none!important;font:800 17px/1.25 "Public Sans",system-ui}'+
'.tp8-go:after{content:"\\2192";margin-left:auto;font-size:20px}.tp8-go2{background:#fff;font-size:15.5px;box-shadow:3px 3px 0 #141833;padding:11px 14px}'+
'.tp8-h{margin:12px 0 6px;font-size:13px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#4a4f68}'+
'.tp8-l{display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0;list-style:none}.tp8-l a{display:inline-block;padding:8px 12px;border:2px solid #141833;border-radius:10px 12px 9px 11px;background:#fff;color:#141833!important;text-decoration:none!important;font-weight:700;font-size:14.5px}'+
'.tp8-l a:hover,.tp8-go:hover{transform:translate(-1px,-1px)}.tp8-n{margin:12px 0 0;font-size:12px;color:#6a6f88}'+
'.tp8-hs{position:absolute;inset:0;z-index:2;pointer-events:none}.tp8-hs button{position:absolute;top:0;bottom:0;pointer-events:auto;padding:0;margin:0;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent}'+
'.tp8-hs button span{position:absolute;left:50%;bottom:8px;translate:-50% 0;padding:3px 8px 2px;font:800 12.5px/1.2 "Public Sans",system-ui;color:#141833;background:#fff;border:2px solid #141833;border-radius:7px 9px 6px 8px;white-space:nowrap;transition:background .15s,transform .15s}'+
'.tp8-hs button:hover span,.tp8-hs button:focus-visible span{background:#b8ff4a;transform:translateY(-3px)}.tp8-hs button:focus-visible{outline:3px solid #b8ff4a;outline-offset:-3px;border-radius:14px}'+
'.tp8-ki{grid-column:1/-1;margin:18px 0 -8px;font-size:13.5px;font-weight:700;color:#e6e2ff;text-align:center}'+
'@media(max-width:640px){.tp8-hs button span{font-size:11.5px;bottom:6px}}'+
'.tp8-prep{display:flex;align-items:center;gap:12px;margin:14px 0 0;padding:12px 14px;border:2px solid #141833;border-radius:16px 18px 15px 17px;background:#b8ff4a;box-shadow:4px 4px 0 #141833;color:#141833!important;text-decoration:none!important;max-width:560px}'+
'.tp8-prep img{width:58px;height:58px;object-fit:contain;object-position:50% 100%;flex:none}.tp8-prep b{display:block;font:800 18px/1.2 "Bricolage Grotesque","Public Sans",system-ui}.tp8-prep span{font-size:14px;font-weight:700;color:#2b2f45}'+
'.tp8-prep:after{content:"\\2192";margin-left:auto;font:800 22px/1 system-ui}.tp8-prep:hover{transform:translate(-1px,-2px);box-shadow:6px 6px 0 #7c5cff}'+
'@media(max-width:420px){.tp8-top{grid-template-columns:96px 1fr}.tp8-fig{width:96px;height:96px}.tp8-say b{font-size:19px}}';
function css(){if(document.getElementById("tp8c"))return;var s=document.createElement("style");s.id="tp8c";s.textContent=CSS;document.head.appendChild(s)}
var COL={"frau-keller":"#f6c453","dr-kofi":"#5aa9ff","sophie":"#3dd6c6","lena":"#9b7bff","alex":"#6fdc7f","maya":"#ff7eb0","marco":"#ff9a4d"};
var cur=null,timers=[];
function clear(){timers.forEach(function(x){clearTimeout(x);clearInterval(x)});timers=[]}
function close(){clear();if(cur){cur.remove();cur=null;document.removeEventListener("keydown",esc,true)}}
function esc(e){if(e.key==="Escape"){e.preventDefault();close()}}
function open(id){var t=T[id];if(!t)return;css();close();
 var p=id==="frau-keller"?"tablet":"erklaert",src=function(s){return L+id+"/"+p+s+".webp?v=255"};
 var prep="/test-vorbereiten/"+(t[4]?"?fach="+t[4]:""),film=t[4]?"/lernen/"+t[4]+"/#film":"/filme/";
 var bg=document.createElement("div");bg.className="tp8-bg";bg.innerHTML='<div class="tp8" role="dialog" aria-modal="true" aria-label="'+t[0]+'"><button type="button" class="tp8-x" aria-label="Schliessen">×</button>'+
 '<div class="tp8-top"><div class="tp8-fig" style="--c:'+COL[id]+'"><img class="tp8-i" src="'+src("")+'" alt="" width="432" height="432"><img class="tp8-o" alt="" width="432" height="432"></div>'+
 '<p class="tp8-say"><b>'+t[0]+'</b><small>'+t[1]+'</small><span class="tp8-txt"></span></p></div>'+
 '<a class="tp8-go" href="'+prep+'">Test bald? Mit '+t[0]+' vorbereiten</a>'+
 (t[4]?'<a class="tp8-go tp8-go2" href="'+film+'">Erklärfilm mit '+t[0]+' ansehen</a>':'<a class="tp8-go tp8-go2" href="/pruefungsvorbereitung/">Alle Prüfungen ansehen</a>')+
 '<p class="tp8-h">'+(t[4]?"Fächer":"Weiter")+'</p><ul class="tp8-l">'+t[3].map(function(x){return'<li><a href="'+x[1]+'">'+x[0]+'</a></li>'}).join("")+'</ul>'+
 '<p class="tp8-n">Gezeichnete KI-Lehrfigur, keine echte Lehrperson.</p></div>';
 document.body.appendChild(bg);cur=bg;document.addEventListener("keydown",esc,true);
 bg.addEventListener("click",function(e){if(e.target===bg||e.target.closest(".tp8-x"))close()});
 var x=bg.querySelector(".tp8-x");try{x.focus({preventScroll:true})}catch(e){}
 // talking: mouth frames while the line types itself, then blink now and then
 var o=bg.querySelector(".tp8-o"),out=bg.querySelector(".tp8-txt"),txt=t[2],i=0,M=["-a","-e","-o","-m","","-a","-o",""],m=0;
 var red=false;try{red=matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){}
 if(red){out.textContent=txt;return}
 out.innerHTML='<span class="tp8-t"></span><span style="color:transparent">'+txt+"</span>";var ty=out.firstChild,rest=out.lastChild;timers.push(setInterval(function(){i+=2;ty.textContent=txt.slice(0,i);rest.textContent=txt.slice(i);if(i>=txt.length){clear();o.style.opacity=0;blink()}else{var f=M[m++%M.length];if(f){o.src=src(f);o.style.opacity=1}else o.style.opacity=0}},45));
 function blink(){timers.push(setTimeout(function(){o.src=src("-blink");o.style.opacity=1;timers.push(setTimeout(function(){o.style.opacity=0;blink()},140))},2200+Math.random()*1500))}
}
window.SKTeacher={open:open,close:close};
if(window.__tpq&&!document.getElementById("mn-intro")){var q=window.__tpq;window.__tpq=null;setTimeout(function(){open(q)},50)}
// hotspots on every team banner (home hero and the "Dein Lernteam" row)
function hotspots(){[].forEach.call(document.querySelectorAll('img[src*="team-256"]'),function(img){var a=img.closest("a,div,figure");if(!a||a.closest("#mn-intro")||a.querySelector(".tp8-hs"))return;
 var host=img.closest("picture")||img;host=host.parentNode;if(getComputedStyle(host).position==="static")host.style.position="relative";
 var hs=document.createElement("div");hs.className="tp8-hs";host.appendChild(hs);
 if(host.matches("a")){host.removeAttribute("tabindex");host.removeAttribute("aria-hidden")}
 function draw(){var mob=/team-256-m/.test(img.currentSrc||"");var ord=mob?ORDER_M:ORDER_D,w=mob?24:14,c0=mob?14.4:8,st=mob?23.75:14;
  var r=img.getBoundingClientRect(),hr=host.getBoundingClientRect();if(!r.width)return;
  hs.style.cssText="left:"+(r.left-hr.left)+"px;top:"+(r.top-hr.top)+"px;width:"+r.width+"px;height:"+r.height+"px;right:auto;bottom:auto";
  var sig=ord.join();if(hs.dataset.sig===sig)return;hs.dataset.sig=sig;
  hs.innerHTML=ord.map(function(k,i){return'<button type="button" data-tp="'+k+'" style="left:'+(c0+i*st-w/2)+'%;width:'+w+'%"><span>'+T[k][0]+'</span><b class="sr-only" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">'+T[k][0]+': '+T[k][1]+'</b></button>'}).join("")}
 if(host.matches('a.h256-art')&&!document.querySelector('.tp8-ki')){var ki=document.createElement('p');ki.className='tp8-ki';ki.textContent='Unser Lernteam: gezeichnete KI-Lehrfiguren. Tippe auf eine Figur.';host.parentNode.insertBefore(ki,host)}
 draw();img.addEventListener("load",draw);addEventListener("resize",draw);setTimeout(draw,800)});
 // the name list under the banner opens the card too
 [].forEach.call(document.querySelectorAll(".skt-team li a"),function(a,i){var k=["lena","sophie","alex","marco","maya","dr-kofi","frau-keller"][i];if(k&&!a.dataset.tp){a.dataset.tp=k;a.setAttribute("href","#lernteam-"+k)}})}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-tp]");if(!b||b.closest("#mn-intro"))return;e.preventDefault();e.stopPropagation();open(b.getAttribute("data-tp"))},true);
// home: quick prep first
function prepCta(){var hero=document.querySelector(".sk-home-hero");if(!hero||document.querySelector(".tp8-prep"))return;css();
 var s=hero.querySelector(".sk-home-search");var a=document.createElement("a");a.className="tp8-prep";a.href="/test-vorbereiten/";
 a.innerHTML='<img src="'+L+'frau-keller/tablet.webp?v=255" alt="" width="432" height="432"><span><b>Test bald? Schnell vorbereiten</b><span>Fach, Thema, Datum: dein Lernplan in einer Minute</span></span>';
 if(s&&s.parentNode)s.parentNode.insertBefore(a,s);else hero.appendChild(a)}
// jump targets inside tabs, accordions and folded cards (links from the quick prep plan)
function reveal(){var h=decodeURIComponent((location.hash||"").slice(1));if(!h||/[\/=]/.test(h))return;var el=document.getElementById(h);if(!el)return;
 var n=el;while(n&&n!==document.body){if(n.hidden&&n.id){var tab=document.querySelector('[aria-controls="'+n.id+'"]');if(tab)tab.click();n.hidden=false}
  if(n.tagName==="DETAILS")n.open=true;if(n.classList){n.classList.remove("s257-fold");n.classList.remove("s257-hide");var nb=n.nextElementSibling;if(nb&&nb.classList&&nb.classList.contains("s257-more"))nb.remove()}n=n.parentElement}
 setTimeout(function(){el.scrollIntoView({block:"start"});try{el.setAttribute("tabindex","-1");el.focus({preventScroll:true})}catch(e){}},60)}
// every drawn teacher on a page opens that teacher's card
function figures(){[].forEach.call(document.querySelectorAll('img[src*="/lehrer/"]'),function(img){if(img.dataset.tp||img.closest('a[href],button,[data-tp],#mn-intro,.tp8-bg,.tp8-prep,.s257-goals,.g257,#prep8,#film,[class^="sks"],[class*=" sks"],.skf,.film'))return;var m=/lehrer\/(frau-keller|dr-kofi|lena|sophie|alex|marco|maya)[\/-]/.exec(img.getAttribute('src')||'');if(!m)return;var r=img.getBoundingClientRect();if(r.width&&r.width<40)return;img.dataset.tp=m[1];img.setAttribute('role','button');img.setAttribute('tabindex','0');img.setAttribute('aria-label',T[m[1]][0]+': mehr erfahren');img.style.cursor='pointer'})}
document.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.matches&&e.target.matches('img[data-tp]')){e.preventDefault();open(e.target.dataset.tp)}});
function run(){hotspots();prepCta();figures();setTimeout(reveal,300);var mt=0;try{new MutationObserver(function(){if(mt)return;mt=setTimeout(function(){mt=0;figures();hotspots()},400)}).observe(document.body,{childList:true,subtree:true})}catch(e){}}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",run);else run();
addEventListener("hashchange",reveal);
})();
