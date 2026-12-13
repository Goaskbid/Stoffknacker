/*! © 2026 Stoffknacker. Test bald? Fach, Thema, Datum: Lernplan in einer Minute. */
(function(){"use strict";var R=document.getElementById("prep8");if(!R||R.__p)return;R.__p=1;
var L="/assets/film/lehrer/",K="sk-prep-v1",D=null,S={f:"",c:[],d:"",prog:"",q:""};
var NAMES={"lena":"Lena","sophie":"Sophie","alex":"Alex","marco":"Marco","maya":"Maya","dr-kofi":"Dr. Kofi","frau-keller":"Frau Keller"};
var POSE={"lena":"erklaert","sophie":"zeigt-links","alex":"fragt","marco":"zeigt-rechts","maya":"zeigt-rechts","dr-kofi":"neutral","frau-keller":"tablet"};
var WHEN=[["1","Morgen","Crash-Plan für heute Abend"],["3","In 2 bis 3 Tagen","Drei kurze Einheiten"],["7","In einer Woche","Sieben Tage, 20 bis 40 Minuten"],["14","In zwei Wochen oder später","Mit Wiederholung am Schluss"]];
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1)}
function load(){try{return JSON.parse(localStorage.getItem(K)||"null")}catch(e){return null}}
function save(p){try{localStorage.setItem(K,JSON.stringify(p))}catch(e){}}
function subj(s){for(var i=0;i<D.length;i++)if(D[i].s===s)return D[i];return null}
function chap(id){for(var i=0;i<D.length;i++)for(var j=0;j<D[i].c.length;j++)if(D[i].c[j][0]===id)return{s:D[i],c:D[i].c[j]};return null}
function fig(w,cls){return'<img class="'+(cls||"")+'" src="'+L+w+"/"+(POSE[w]||"neutral")+'.webp?v=255" alt="" width="432" height="432" loading="lazy" decoding="async">'}
function steps(n){return'<ol class="p8-steps" aria-label="Fortschritt">'+["Fach","Thema","Wann","Plan"].map(function(t,i){var k=i+1;return'<li class="'+(k<n?"done":k===n?"on":"")+'"><i>'+(k<n?"✓":k)+"</i>"+t+"</li>"}).join("")+"</ol>"}
function top(){window.scrollTo({top:Math.max(0,R.getBoundingClientRect().top+scrollY-80),behavior:"smooth"})}
/* 1: subject */
function s1(){var p=load(),h=steps(1);
 if(p&&p.c&&p.c.length){var a=chap(p.c[0]);if(a)h+='<button type="button" class="p8-resume" data-a="resume">'+fig(a.s.w)+'<span><b>Weiter mit deinem Plan</b><span>'+esc(cap(a.c[1]))+(p.c.length>1?" und "+(p.c.length-1)+" weitere":"")+" · "+done(p)+" erledigt</span></span></button>"}
 h+='<h2 class="p8-h">In welchem Fach ist der Test?</h2><div class="p8-subj">'+D.map(function(s){return'<button type="button" class="p8-s" data-s="'+s.s+'">'+fig(s.w)+"<b>"+esc(s.n)+"</b><span>"+s.c.length+" Themen · "+NAMES[s.w]+"</span></button>"}).join("")+"</div>";
 R.innerHTML=h}
/* 2: topics */
function s2(){var s=subj(S.f);if(!s)return s1();var progs=[];s.c.forEach(function(c){if(progs.indexOf(c[2])<0)progs.push(c[2])});
 var h=steps(2)+'<div class="p8-who">'+fig(s.w)+'<p class="p8-say"><b>'+esc(s.n)+"</b>Welche Themen kommen im Test? Wähle bis zu vier. "+NAMES[s.w]+" baut dir daraus den Plan.</p></div>"+
 '<label class="p8-q"><span>Thema suchen</span><input type="search" id="p8q" placeholder="z. B. Brüche, Zelle, Kommasetzung" value="'+esc(S.q)+'" autocomplete="off"></label>'+
 (progs.length>1?'<div class="p8-prog" role="group" aria-label="Abschluss">'+['<button type="button" data-p=""'+(S.prog===""?' aria-pressed="true"':"")+">Alle</button>"].concat(progs.map(function(p){return'<button type="button" data-p="'+p+'"'+(S.prog===p?' aria-pressed="true"':"")+">"+p+"</button>"})).join("")+"</div>":"")+
 '<ul class="p8-list" id="p8l"></ul><div class="p8-bar p8-stk"><button type="button" class="p8-back" data-a="b1">Zurück</button><button type="button" class="p8-next" data-a="n2" disabled>Weiter</button></div>';
 R.innerHTML=h;list();var q=R.querySelector("#p8q");q.addEventListener("input",function(){S.q=q.value;list()})}
function norm(x){return String(x).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"")}
function list(){var s=subj(S.f),q=norm(S.q.trim()),ul=R.querySelector("#p8l");if(!ul)return;
 var items=s.c.filter(function(c){return(!S.prog||c[2]===S.prog)&&(!q||norm(c[1]).indexOf(q)>=0)});
 ul.innerHTML=items.length?items.map(function(c){var on=S.c.indexOf(c[0])>=0;return'<li><button type="button" class="p8-c'+(on?" on":"")+'" data-c="'+c[0]+'" aria-pressed="'+on+'"><i aria-hidden="true">'+(on?"✓":"+")+"</i><b>"+esc(cap(c[1]))+"</b><span>"+c[2]+"</span></button></li>"}).join(""):'<li class="p8-none">Nichts gefunden. Versuch ein anderes Wort oder wähle «Alle».</li>';
 var n=R.querySelector(".p8-next");n.disabled=!S.c.length;n.textContent=S.c.length?"Weiter mit "+S.c.length+(S.c.length>1?" Themen":" Thema"):"Weiter"}
/* 3: when */
function s3(){var h=steps(3)+'<h2 class="p8-h">Wann ist der Test?</h2><div class="p8-when">'+WHEN.map(function(w){return'<button type="button" class="p8-w" data-d="'+w[0]+'"><b>'+w[1]+"</b><span>"+w[2]+"</span></button>"}).join("")+'</div><div class="p8-bar"><button type="button" class="p8-back" data-a="b2">Zurück</button></div>';R.innerHTML=h}
/* plan */
function U(id){var a=chap(id);return"/lernen/"+a.s.s+"/"+id+"/"}
var ST={kern:["Den Kern verstehen",5,function(i){return U(i)+"#sk-kern"}],film:["Erklärfilm ansehen",3,function(i){return U(i)+"#film"}],
 bsp:["Beispiele durchrechnen",10,function(i){return U(i)+"#sk-beispiele"}],u5:["5 Aufgaben üben",10,function(i){return"/#uebung/"+encodeURIComponent(i)+"/5"}],
 fehler:["Typische Fehler anschauen",3,function(i){return U(i)+"#sk-fehler"}],quiz:["Mini-Quiz machen",5,function(i){return U(i)+"#sk-quiz"}],
 test:["Kapiteltest wie in der Prüfung",15,function(i){return"/#chaptertest/"+encodeURIComponent(i)}],profi:["Profi-Runde: schwerere Fragen",10,function(i){return U(i)+"#skp-h"}],
 wichtig:["Spickzettel lesen: das Wichtigste",5,function(i){return U(i)+"#sk-wichtig"}],merk:["Merkhilfe einprägen",2,function(i){return U(i)+"#sk-merk"}],mix:["Gemischt trainieren: 10 Aufgaben",8,function(i){return"/trainieren/?k="+encodeURIComponent(i)}]};
var PL={"1":[["Heute",["film","kern","mix","fehler","test"]],["Am Testtag, vor dem Frühstück",["wichtig","merk"]]],
 "3":[["Tag 1: verstehen",["film","kern","bsp"]],["Tag 2: üben",["u5","mix","fehler"]],["Tag 3: prüfen",["test","wichtig","merk"]]],
 "7":[["Tag 1: verstehen",["film","kern"]],["Tag 2: Beispiele",["bsp","u5"]],["Tag 3: kurz testen",["quiz"]],["Tag 4: Fehler ausmerzen",["fehler","mix"]],["Tag 5: Generalprobe",["test"]],["Tag 6: vertiefen",["profi"]],["Tag 7: auffrischen",["wichtig","merk"]]],
 "14":[["Woche 1, Tag 1: verstehen",["film","kern"]],["Woche 1, Tag 3: Beispiele",["bsp","u5"]],["Woche 1, Tag 5: kurz testen",["quiz","fehler"]],["Woche 2, Tag 1: üben",["u5","profi"]],["Woche 2, Tag 3: Generalprobe",["test"]],["Woche 2, Tag 5: wiederholen",["quiz","mix"]],["Am Tag vor dem Test",["wichtig","merk"]]]};
var DAYOFF={"1":[0,1],"3":[0,1,2],"7":[0,1,2,3,4,5,6],"14":[0,2,4,7,9,11,13]};
function dlabel(off){var d=new Date();d.setDate(d.getDate()+off);return["So","Mo","Di","Mi","Do","Fr","Sa"][d.getDay()]+" "+d.getDate()+"."+(d.getMonth()+1)+"."}
function build(p){var out=[];PL[p.d].forEach(function(day,di){var st=[];p.c.forEach(function(id){if(chap(id))day[1].forEach(function(k){st.push([k,id])})});out.push({t:day[0],o:DAYOFF[p.d][di],s:st})});return out}
function key(k,id){return k+"|"+id}
function done(p){var b=build(p),n=0,m=0;b.forEach(function(d){d.s.forEach(function(x){m++;if(p.x&&p.x[key(x[0],x[1])])n++})});return n+" von "+m}
function s4(){var p=load();if(!p)return s1();var b=build(p),tot=0,dn=0,mins=0;b.forEach(function(d){d.s.forEach(function(x){tot++;mins+=ST[x[0]][1];if(p.x&&p.x[key(x[0],x[1])])dn++})});
 var a=chap(p.c[0]),w=a?a.s.w:"frau-keller",pct=tot?Math.round(dn/tot*100):0;var start=p.t?Math.max(0,Math.floor((Date.now()-p.t)/864e5)):0;
 var h=steps(4)+'<div class="p8-plan-h"><div class="p8-ring" style="--p:'+pct+'"><span>'+pct+'%</span></div><div><h2>Dein Lernplan</h2><p>'+p.c.map(function(id){var c=chap(id);return c?esc(cap(c.c[1])):""}).join(" · ")+'</p><p class="p8-meta">'+WHEN.filter(function(x){return x[0]===p.d})[0][1]+" · rund "+Math.round(mins/5)*5+" Minuten insgesamt</p></div></div>"+
 '<div class="p8-who">'+fig(w)+'<p class="p8-say">'+(pct===100?"<b>Alles erledigt!</b>Du bist bereit. Viel Erfolg beim Test!":dn?"<b>Weiter so.</b>Hake ab, was du erledigt hast. Ich merke mir alles auf diesem Gerät.":"<b>Los geht’s.</b>Tippe auf einen Schritt, er öffnet sich direkt an der richtigen Stelle. Danach hier abhaken.")+"</p></div>";
 b.forEach(function(d,di){var today=d.o-start===0;h+='<section class="p8-day'+(today?" today":"")+'"><h3>'+esc(d.t)+'<span>'+(d.o-start>=0?dlabel(d.o-start):"")+(today?" · heute":"")+"</span></h3><ul>"+d.s.map(function(x,xi){var st=ST[x[0]],c=chap(x[1]),on=!!(p.x&&p.x[key(x[0],x[1])]),sub=(p.c.length>1&&(xi===0||d.s[xi-1][1]!==x[1]))?'<li class="p8-topic">'+esc(cap(c.c[1]))+"</li>":"";
  return sub+'<li class="'+(on?"on":"")+'"><button type="button" class="p8-chk" data-k="'+key(x[0],x[1])+'" aria-pressed="'+on+'" aria-label="'+esc(st[0])+' erledigt">'+(on?"✓":"")+'</button><a href="'+st[2](x[1])+'"><b>'+esc(st[0])+"</b><span>"+st[1]+" Min.</span></a></li>"}).join("")+"</ul></section>"});
 h+='<div class="p8-bar"><button type="button" class="p8-back" data-a="edit">Plan ändern</button><button type="button" class="p8-back" data-a="new">Neuer Plan</button></div>';
 R.innerHTML=h}
R.addEventListener("click",function(e){var t=e.target.closest("button");if(!t||!R.contains(t))return;var a=t.dataset;
 if(a.s){S.f=a.s;S.c=[];S.q="";S.prog="";s2();top();return}
 if(a.c){var i=S.c.indexOf(a.c);if(i>=0)S.c.splice(i,1);else if(S.c.length<4)S.c.push(a.c);list();return}
 if(a.p!==undefined){S.prog=a.p;[].forEach.call(R.querySelectorAll(".p8-prog button"),function(b){b.setAttribute("aria-pressed",String(b===t))});list();return}
 if(a.d){var old=load()||{};var p={f:S.f,c:S.c.slice(),d:a.d,t:Date.now(),x:(old.c&&old.c.join()===S.c.join())?old.x||{}:{}};save(p);s4();top();return}
 if(a.k){var p2=load();p2.x=p2.x||{};p2.x[a.k]=!p2.x[a.k];save(p2);var y=scrollY;s4();window.scrollTo(0,y);var nb=R.querySelector('[data-k="'+a.k+'"]');if(nb)try{nb.focus({preventScroll:true})}catch(e){}return}
 if(a.a==="n2"&&S.c.length){s3();top()}else if(a.a==="b1"){s1();top()}else if(a.a==="b2"){s2();top()}
 else if(a.a==="resume"){s4();top()}else if(a.a==="edit"){var p3=load();if(p3){S.f=p3.f;S.c=p3.c.slice()}s2();top()}else if(a.a==="new"){S={f:"",c:[],d:"",prog:"",q:""};s1();top()}});
var CSS='#prep8{margin:18px 0 30px;max-width:900px;font-family:"Public Sans",system-ui,sans-serif;color:#141833}#prep8 *{box-sizing:border-box}'+
'.p8-steps{display:flex;flex-wrap:wrap;gap:6px 16px;margin:0 0 16px;padding:0;list-style:none;font-size:14px;font-weight:800}.p8-steps li{display:flex;align-items:center;gap:6px}.p8-steps i{display:inline-flex;width:24px;height:24px;border-radius:50%;border:2px solid #141833;align-items:center;justify-content:center;font-style:normal;font-size:12.5px;background:#fff}.p8-steps .on i{background:#b8ff4a}.p8-steps .done{color:#8a8fa8}.p8-steps .done i{background:#e7e9f3;border-color:#8a8fa8}'+
'.p8-h{font:800 clamp(22px,4vw,30px)/1.15 "Bricolage Grotesque","Public Sans",system-ui;margin:4px 0 14px}'+
'.p8-subj{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px}'+
'.p8-s,.p8-resume{display:grid;grid-template-columns:56px 1fr;gap:2px 10px;align-items:center;text-align:left;padding:8px 12px;border:2px solid #141833;border-radius:15px 17px 14px 16px;background:#fff;box-shadow:3px 3px 0 #141833;cursor:pointer;font:inherit;color:#141833;min-height:70px}'+
'.p8-s img,.p8-resume img{grid-row:1/3;width:56px;height:56px;object-fit:contain;object-position:50% 100%}.p8-s b{font-size:16px;line-height:1.2}.p8-s span{font-size:13px;color:#4a4f68}'+
'.p8-s:hover,.p8-s:focus-visible,.p8-c:hover,.p8-w:hover,.p8-w:focus-visible{transform:translate(-1px,-2px);box-shadow:5px 5px 0 #7c5cff;outline:none}'+
'.p8-resume{width:100%;grid-template-columns:64px 1fr;margin:0 0 18px;background:#b8ff4a;box-shadow:5px 5px 0 #7c5cff}.p8-resume b{display:block;font:800 18px/1.2 "Bricolage Grotesque","Public Sans",system-ui}.p8-resume span span{font-size:14px;font-weight:700}'+
'.p8-who{display:flex;align-items:flex-end;gap:10px;margin:0 0 14px}.p8-who img{width:84px;height:84px;object-fit:contain;object-position:50% 100%;flex:none}'+
'.p8-say{flex:1;margin:0 0 6px;background:#fff;border:2px solid #141833;border-radius:18px 20px 18px 6px;padding:10px 14px;font-size:15.5px;line-height:1.45}.p8-say b{display:block;font:800 19px/1.2 "Bricolage Grotesque","Public Sans",system-ui;margin-bottom:2px}'+
'.p8-q{display:block;margin:0 0 10px}.p8-q span{display:block;font-size:13px;font-weight:800;margin:0 0 4px}.p8-q input{width:100%;min-height:50px;padding:0 14px;border:2px solid #141833;border-radius:14px;font:inherit;font-size:16.5px;background:#fff;color:#141833}.p8-q input:focus{outline:3px solid #b8ff4a;outline-offset:1px}'+
'.p8-prog{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}.p8-prog button{padding:6px 12px;border:2px solid #141833;border-radius:9px 11px 8px 10px;background:#fff;font:800 14px "Public Sans",system-ui;color:#141833;cursor:pointer;transform:rotate(-1deg)}.p8-prog button:nth-child(2n){transform:rotate(1deg)}.p8-prog button[aria-pressed=true]{background:#141833;color:#fff}'+
'.p8-list{list-style:none;margin:0;padding:0;display:grid;gap:8px;max-height:min(60vh,560px);overflow:auto;padding:2px 6px 6px 2px;overscroll-behavior:contain}'+
'.p8-c{display:grid;grid-template-columns:30px 1fr auto;gap:10px;align-items:center;width:100%;text-align:left;padding:10px 12px;border:2px solid #141833;border-radius:12px 14px 11px 13px;background:#fff;box-shadow:2px 2px 0 #141833;cursor:pointer;font:inherit;color:#141833}'+
'.p8-c i{display:inline-flex;width:28px;height:28px;border-radius:8px;border:2px solid #141833;align-items:center;justify-content:center;font-style:normal;font-weight:800}.p8-c.on{background:#f3ffe0}.p8-c.on i{background:#b8ff4a}.p8-c b{font-size:15.5px;line-height:1.3;font-weight:700}.p8-c span{font-size:12px;font-weight:800;color:#5b3df5;border:1.5px solid #c9c0ff;border-radius:6px;padding:2px 6px}.p8-none{padding:14px;color:#4a4f68}'+
'.p8-bar{display:flex;gap:10px;justify-content:space-between;margin:14px 0 0;padding:10px 0;}.p8-bar.p8-stk{position:sticky;bottom:calc(8px + env(safe-area-inset-bottom));z-index:3;background:linear-gradient(transparent,#f7f6fd 30%)}'+
'.p8-next,.p8-back{min-height:50px;padding:0 20px;border:2px solid #141833;border-radius:13px 15px 12px 14px;font:800 16px "Public Sans",system-ui;color:#141833;cursor:pointer}.p8-next{background:#b8ff4a;box-shadow:3px 3px 0 #141833;margin-left:auto}.p8-next:disabled{background:#e7e9f3;color:#8a8fa8;box-shadow:none;cursor:not-allowed}.p8-back{background:#fff}'+
'.p8-when{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px}.p8-w{display:flex;flex-direction:column;gap:4px;text-align:left;padding:16px;border:2px solid #141833;border-radius:16px 18px 15px 17px;background:#fff;box-shadow:4px 4px 0 #141833;cursor:pointer;font:inherit;color:#141833;min-height:96px}.p8-w b{font:800 20px/1.15 "Bricolage Grotesque","Public Sans",system-ui}.p8-w span{font-size:14px;color:#4a4f68}.p8-w:first-child{background:#b8ff4a}'+
'.p8-plan-h{display:flex;gap:14px;align-items:center;margin:0 0 14px}.p8-plan-h h2{margin:0;font:800 clamp(22px,4vw,30px)/1.1 "Bricolage Grotesque","Public Sans",system-ui}.p8-plan-h p{margin:4px 0 0;font-size:15px;line-height:1.4}.p8-meta{color:#4a4f68;font-weight:700;font-size:13.5px!important}'+
'.p8-ring{--p:0;flex:none;width:74px;height:74px;border-radius:50%;background:conic-gradient(#5b3df5 calc(var(--p)*1%),#e7e9f3 0);display:grid;place-items:center;border:2px solid #141833}.p8-ring span{width:54px;height:54px;border-radius:50%;background:#fff;display:grid;place-items:center;font-weight:800;font-size:15px}'+
'.p8-day{margin:0 0 14px;padding:12px 14px;border:2px solid #141833;border-radius:18px 20px 17px 19px;background:#fff}.p8-day.today{box-shadow:5px 5px 0 #b8ff4a}.p8-day h3{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 10px;margin:0 0 8px;font:800 17px/1.2 "Public Sans",system-ui}.p8-day h3 span{font-size:13px;color:#4a4f68}'+
'.p8-day ul{list-style:none;margin:0;padding:0;display:grid;gap:8px}.p8-day li{display:grid;grid-template-columns:44px 1fr;gap:10px;align-items:center}'+
'.p8-chk{width:44px;height:44px;border:2px solid #141833;border-radius:12px;background:#fff;font:800 20px/1 system-ui;color:#141833;cursor:pointer}.p8-day li.on .p8-chk{background:#b8ff4a}'+
'.p8-day li.p8-topic{display:block;margin:6px 0 -2px;font-size:13px;font-weight:800;color:#5b3df5;letter-spacing:.02em}.p8-day li a{display:flex;flex-direction:column;padding:8px 12px;border:2px solid #dde3f2;border-radius:12px;color:#141833!important;text-decoration:none!important;background:#fbfaff}.p8-day li a:hover{border-color:#141833}.p8-day li a b{font-size:15.5px}.p8-day li a span{font-size:13px;color:#4a4f68}.p8-day li.on a b{text-decoration:line-through;color:#6a6f88}'+
'@media(max-width:560px){.p8-subj{grid-template-columns:1fr 1fr}.p8-s{grid-template-columns:1fr;justify-items:center;text-align:center;padding:10px 6px}.p8-s img{grid-row:auto}.p8-who img{width:66px;height:66px}.p8-c{grid-template-columns:30px 1fr}.p8-c span{grid-column:2;justify-self:start}}';
var st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);
var kh=document.querySelector("main .skt-hero");if(kh)kh.remove();R.innerHTML='<p class="p8-load">Einen Moment, die Themen werden geladen …</p>';
fetch("/assets/data/prep258.json").then(function(r){return r.json()}).then(function(d){D=d;var u=new URLSearchParams(location.search),f=u.get("fach");
 if(f&&subj(f)){S.f=f;s2()}else{var p=load();if(p&&p.c&&p.c.length&&!f)s1();else s1()}}).catch(function(){R.innerHTML='<p>Die Themen konnten nicht geladen werden. <a href="/lernen/">Hier findest du alle Fächer.</a></p>'});
})();
