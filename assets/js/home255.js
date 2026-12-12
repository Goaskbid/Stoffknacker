/* r255: the teachers greet you on the home page (kept in place when the app re-renders the home) */
(function(){
var T=[["lena","Lena"],["sophie","Sophie"],["alex","Alex"],["marco","Marco"],["maya","Maya"],["dr-kofi","Dr. Kofi"],["frau-keller","Frau Keller"]];
var SAY=["Wähl unten dein Ziel. Wir zeigen dir, was in deiner Prüfung drankommt.","Zwei Minuten Film, ein paar Übungen, und das Thema sitzt. Probier es aus.","Kein Konto, keine Kosten. Dein Lernstand bleibt auf deinem Gerät.","Such dir ein Thema aus, das dich gerade nervt. Genau da fangen wir an."];
var d=new Date(),i=(d.getFullYear()*372+d.getMonth()*31+d.getDate())%T.length,me=T[i],h=d.getHours();
var hi=h<11?"Guten Morgen":h<18?"Hoi":"Guten Abend";
function css(){if(document.getElementById("h255c"))return;var s=document.createElement("style");s.id="h255c";s.textContent=
".h255{margin:18px 0 6px;display:grid;grid-template-columns:72px minmax(0,1fr);gap:12px 14px;align-items:center}"+
".h255 .h255-f{width:72px;height:72px;border-radius:50%;object-fit:cover;object-position:50% 12%;background:#fff;border:3px solid #7c5cff;box-shadow:0 8px 18px -10px rgba(0,0,0,.4)}"+
".h255 .h255-b{position:relative;margin:0;background:#fff;border-radius:18px;padding:11px 14px;font-size:15.5px;line-height:1.45;color:#1f2338;box-shadow:0 1px 0 rgba(20,24,51,.06),0 10px 24px -16px rgba(20,24,51,.45)}"+
".h255 .h255-b:before{content:'';position:absolute;left:-8px;top:20px;border:8px solid transparent;border-left:0;border-right-color:#fff}"+
".h255 .h255-b b{color:#5b3df5}"+
".h255 .h255-t{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;gap:8px 6px;text-decoration:none;color:#141833;font-weight:700;font-size:14px}"+
".h255 .h255-t img{width:38px;height:38px;border-radius:50%;object-fit:cover;object-position:50% 12%;background:#eef0ff;border:2px solid #fff;box-shadow:0 0 0 2px #b8ff4a}"+
".h255 .h255-t span{margin-left:6px;text-decoration:underline;text-underline-offset:3px}";
document.head.appendChild(s)}
function put(){var lead=document.querySelector(".sk-home-hero .sk-home-lead");if(!lead||lead.parentNode.querySelector(".h255"))return;css();
var w=document.createElement("div");w.className="h255";
w.innerHTML='<img class="h255-f" src="assets/film/lehrer/'+me[0]+'-greeting.webp" alt="'+me[1]+'" width="216" height="216">'+
'<p class="h255-b">'+hi+', ich bin <b>'+me[1]+'</b>. '+SAY[d.getDate()%SAY.length]+'</p>'+
'<a class="h255-t" href="filme/">'+T.map(function(t){return '<img src="assets/film/lehrer/'+t[0]+'-portrait.webp" alt="" width="216" height="216" loading="lazy">'}).join("")+'<span>Dein Lernteam im Film</span></a>';
lead.parentNode.insertBefore(w,lead.nextSibling)}
function go(){put();new MutationObserver(function(){put()}).observe(document.body,{childList:true,subtree:true})}
document.readyState=="loading"?document.addEventListener("DOMContentLoaded",go):go();
})();
