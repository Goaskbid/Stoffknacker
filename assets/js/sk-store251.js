/*! © 2026 Stoffknacker. Lernstand dauerhaft auf dem Gerät halten: Sicherungskopie in IndexedDB und dauerhafter Speicher, wo der Browser ihn gewährt. Dazu die Jahres-Sicherung: Auf Servern, die sie anbieten, wird der Lernstand komprimiert als Erstanbieter-Cookie für 12 Monate gehalten; der Server speichert nichts. */
(function(w){"use strict";if(w.SKStore)return;
var DB="stoffknacker-store",ST="snap",ANCHOR="sk-store-anchor",PREFIX=/^(mnemika-|stoffknacker-|sk-)/,
 /* never mirror or restore consent, age, privacy or AI-endpoint records: they must always be given anew */
 SKIP=/consent|privacy|(^|-)age($|-)|ai-endpoint|ki-local|__probe|install-hint|pre-import-backup|^sk-store-/;
var LS=null;try{LS=w.localStorage;LS.setItem("__probe","1");LS.removeItem("__probe")}catch(e){LS=null}
function open(){return new Promise(function(res,rej){if(!w.indexedDB)return rej(0);var r=indexedDB.open(DB,1);r.onupgradeneeded=function(){r.result.createObjectStore(ST)};r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}})}
function idb(mode,fn){return open().then(function(db){return new Promise(function(res,rej){var t=db.transaction(ST,mode),s=t.objectStore(ST),out=fn(s);t.oncomplete=function(){db.close();res(out&&typeof IDBRequest!=="undefined"&&out instanceof IDBRequest?out.result:out)};t.onerror=function(){db.close();rej(t.error)}})})}
function collect(){var o={},n=0,b=0;if(!LS)return{o:o,n:0,b:0};for(var i=0;i<LS.length;i++){var k=LS.key(i);if(!k||!PREFIX.test(k)||SKIP.test(k))continue;var v=LS.getItem(k);if(v==null)continue;o[k]=v;n++;b+=k.length+v.length}return{o:o,n:n,b:b}}
function sig(o){var s=0,k=Object.keys(o).sort();for(var i=0;i<k.length;i++){var v=k[i]+o[k[i]];for(var j=0;j<v.length;j+=7)s=(s*31+v.charCodeAt(j))|0;s=(s+v.length)|0}return s+":"+k.length}
var last="";
function snapshot(){if(!LS)return Promise.resolve(false);var c=collect();if(!c.n){if(last==="0")return Promise.resolve(false);last="0";return idb("readwrite",function(s){return s.delete("latest")}).then(function(){return false}).catch(function(){return false})}var g=sig(c.o);if(g===last)return Promise.resolve(true);
 return idb("readwrite",function(s){return s.put({t:Date.now(),items:c.o,n:c.n,b:c.b},"latest")}).then(function(){last=g;try{LS.setItem(ANCHOR,String(Date.now()))}catch(e){}return true}).catch(function(){return false})}
/* The anchor is never touched by the app. If it is gone while the device copy exists, the browser has cleared local storage: put the learning data back. */
function restore(){if(!LS)return Promise.resolve(0);var hasAnchor=false;try{hasAnchor=!!LS.getItem(ANCHOR)}catch(e){}
 if(hasAnchor){yReady=true;return Promise.resolve(0)}
 return idb("readonly",function(s){return s.get("latest")}).then(function(r){if(!r||!r.items)return yearRestore();yReady=true;var n=0;Object.keys(r.items).forEach(function(k){if(SKIP.test(k))return;try{if(LS.getItem(k)==null){LS.setItem(k,r.items[k]);n++}}catch(e){}});try{LS.setItem(ANCHOR,String(Date.now()))}catch(e){}if(n){try{w.dispatchEvent(new CustomEvent("sk-store-restored",{detail:{n:n,t:r.t}}))}catch(e){}}return n}).catch(function(){return yearRestore()})}

/* ---- Jahres-Sicherung: snapshot -> /sk-sicherung/ -> HttpOnly first-party cookies (365 days), nothing stored on the server ---- */
var YP="/sk-sicherung/",YK="sk-store-year",BUDGET=24000,yReady=false;
function ys(){try{return JSON.parse(LS.getItem(YK)||"{}")}catch(e){return{}}}
function yw(o){try{LS.setItem(YK,JSON.stringify(o))}catch(e){}}
var CAN=!!(w.CompressionStream&&w.DecompressionStream&&w.fetch&&w.TextEncoder&&w.Response);
function b64u(buf){var b=new Uint8Array(buf),s="";for(var i=0;i<b.length;i+=8192)s+=String.fromCharCode.apply(null,b.subarray(i,i+8192));return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
function unb64u(s){s=s.replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";var r=atob(s),b=new Uint8Array(r.length);for(var i=0;i<r.length;i++)b[i]=r.charCodeAt(i);return b}
function pack(o){return new Response(new Blob([JSON.stringify(o)]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer().then(b64u)}
function unpack(s){return new Response(new Blob([unb64u(s)]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text().then(JSON.parse)}
function fit(items){var keys=Object.keys(items).sort(function(a,b){return items[a].length-items[b].length}),o={};keys.forEach(function(k){o[k]=items[k]});
 function go(){return pack({v:1,t:Date.now(),items:o}).then(function(s){var ks=Object.keys(o);if(s.length<=BUDGET||!ks.length)return{s:s,n:ks.length,all:keys.length};delete o[ks[ks.length-1]];return go()})}return go()}
function yearSave(force,beacon){if(!LS||!CAN||!yReady)return Promise.resolve(false);var st=ys();
 if(st.off||(st.none&&Date.now()-st.none<6048e5))return Promise.resolve(false);
 var c=collect();if(!c.n)return Promise.resolve(false);var g=sig(c.o);
 if(!force&&st.sig===g&&st.t&&Date.now()-st.t<864e5)return Promise.resolve(true);
 if(!force&&!beacon&&st.t&&Date.now()-st.t<6e5)return Promise.resolve(true);
 return fit(c.o).then(function(f){return fetch(YP,{method:"POST",body:f.s,credentials:"same-origin",keepalive:!!beacon&&f.s.length<6e4,headers:{"Content-Type":"text/plain"}}).then(function(r){var s2=ys();
  if(r.ok){s2.t=Date.now();s2.sig=g;s2.n=f.n;s2.all=f.all;delete s2.none;yw(s2);return true}
  if(r.status===404||r.status===405){s2.none=Date.now();yw(s2)}return false})}).catch(function(){return false})}
function yearGet(){if(!CAN)return Promise.resolve(null);return fetch(YP,{credentials:"same-origin",cache:"no-store"}).then(function(r){if(r.status===200||r.status===204||r.status===404||r.status===405)yReady=true;
  if(r.status===404||r.status===405){var s=ys();s.none=Date.now();yw(s);return null}
  if(r.status!==200)return null;return r.text().then(function(s){return s?unpack(s):null})}).catch(function(){return null})}
function yearRestore(){var st=ys();if(st.off||(st.none&&Date.now()-st.none<6048e5)){yReady=true;return Promise.resolve(0)}
 return yearGet().then(function(r){if(!r||!r.items)return 0;var n=0;Object.keys(r.items).forEach(function(k){if(SKIP.test(k)||!PREFIX.test(k))return;try{if(LS.getItem(k)==null){LS.setItem(k,r.items[k]);n++}}catch(e){}});
  if(n){try{LS.setItem(ANCHOR,String(Date.now()))}catch(e){}try{w.dispatchEvent(new CustomEvent("sk-store-restored",{detail:{n:n,t:r.t,src:"year"}}))}catch(e){}}return n})}
function yearOff(){var s=ys();s.off=1;delete s.t;delete s.sig;yw(s);return CAN?fetch(YP,{method:"DELETE",credentials:"same-origin"}).then(function(r){return r.ok}).catch(function(){return false}):Promise.resolve(false)}
function yearOn(){var s=ys();delete s.off;delete s.none;yw(s);yReady=true;return yearSave(true)}
function yearInfo(){var s=ys();if(!CAN)return Promise.resolve({available:false});if(s.off)return Promise.resolve({available:true,off:true});
 if(s.none&&Date.now()-s.none<6048e5)return Promise.resolve({available:false});
 return fetch(YP,{method:"HEAD",credentials:"same-origin",cache:"no-store"}).then(function(r){if(r.status===404||r.status===405){var x=ys();x.none=Date.now();yw(x);return{available:false}}
  return{available:true,active:r.status===200,t:s.t||0,n:s.n||0,all:s.all||0}}).catch(function(){return{available:false}})}
function persisted(){return(navigator.storage&&navigator.storage.persisted)?navigator.storage.persisted():Promise.resolve(false)}
/* Firefox asks the visitor before granting; there it only happens through the button on the learning-status page. */
function persist(ask){if(!(navigator.storage&&navigator.storage.persist))return Promise.resolve(false);var ff=/Firefox\//.test(navigator.userAgent);if(ff&&!ask)return persisted();return navigator.storage.persist().catch(function(){return false})}
function info(){var c=collect();return Promise.all([persisted(),navigator.storage&&navigator.storage.estimate?navigator.storage.estimate():Promise.resolve({}),idb("readonly",function(s){return s.get("latest")}).catch(function(){return null})]).then(function(a){return{persisted:!!a[0],usage:a[1].usage||0,quota:a[1].quota||0,keys:c.n,bytes:c.b,backup:a[2]?{t:a[2].t,n:a[2].n}:null,available:!!(LS&&w.indexedDB)}})}
w.SKStore={snapshot:snapshot,restore:restore,persist:persist,persisted:persisted,info:info,year:{save:yearSave,info:yearInfo,off:yearOff,on:yearOn}};
if(!LS||!w.indexedDB)return;
restore().then(function(){
 setTimeout(function(){snapshot().then(function(ok){if(ok)persist(false);yearSave(false)})},2500);
 setInterval(function(){snapshot().then(function(){yearSave(false)})},60000);
 document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden"){snapshot();yearSave(false,true)}});
 w.addEventListener("pagehide",function(){snapshot();yearSave(false,true)})});
})(window);
