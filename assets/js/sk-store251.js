/*! © 2026 Stoffknacker. Lernstand dauerhaft auf dem Gerät halten: Sicherungskopie in IndexedDB und dauerhafter Speicher, wo der Browser ihn gewährt. Keine Cookies, keine Übertragung. */
(function(w){"use strict";if(w.SKStore)return;
var DB="stoffknacker-store",ST="snap",ANCHOR="sk-store-anchor",PREFIX=/^(mnemika-|stoffknacker-|sk-)/,
 /* never mirror or restore consent, age, privacy or AI-endpoint records: they must always be given anew */
 SKIP=/consent|privacy|(^|-)age($|-)|ai-endpoint|ki-local|__probe|install-hint|pre-import-backup|^sk-store-/;
var LS=null;try{LS=w.localStorage;LS.setItem("__probe","1");LS.removeItem("__probe")}catch(e){LS=null}
function open(){return new Promise(function(res,rej){if(!w.indexedDB)return rej(0);var r=indexedDB.open(DB,1);r.onupgradeneeded=function(){r.result.createObjectStore(ST)};r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}})}
function idb(mode,fn){return open().then(function(db){return new Promise(function(res,rej){var t=db.transaction(ST,mode),s=t.objectStore(ST),out=fn(s);t.oncomplete=function(){db.close();res(out&&out.result!==undefined?out.result:out)};t.onerror=function(){db.close();rej(t.error)}})})}
function collect(){var o={},n=0,b=0;if(!LS)return{o:o,n:0,b:0};for(var i=0;i<LS.length;i++){var k=LS.key(i);if(!k||!PREFIX.test(k)||SKIP.test(k))continue;var v=LS.getItem(k);if(v==null)continue;o[k]=v;n++;b+=k.length+v.length}return{o:o,n:n,b:b}}
function sig(o){var s=0,k=Object.keys(o).sort();for(var i=0;i<k.length;i++){var v=k[i]+o[k[i]];for(var j=0;j<v.length;j+=7)s=(s*31+v.charCodeAt(j))|0;s=(s+v.length)|0}return s+":"+k.length}
var last="";
function snapshot(){if(!LS)return Promise.resolve(false);var c=collect();if(!c.n){if(last==="0")return Promise.resolve(false);last="0";return idb("readwrite",function(s){return s.delete("latest")}).then(function(){return false}).catch(function(){return false})}var g=sig(c.o);if(g===last)return Promise.resolve(true);
 return idb("readwrite",function(s){return s.put({t:Date.now(),items:c.o,n:c.n,b:c.b},"latest")}).then(function(){last=g;try{LS.setItem(ANCHOR,String(Date.now()))}catch(e){}return true}).catch(function(){return false})}
/* The anchor is never touched by the app. If it is gone while the device copy exists, the browser has cleared local storage: put the learning data back. */
function restore(){if(!LS)return Promise.resolve(0);var hasAnchor=false;try{hasAnchor=!!LS.getItem(ANCHOR)}catch(e){}
 if(hasAnchor)return Promise.resolve(0);
 return idb("readonly",function(s){return s.get("latest")}).then(function(r){if(!r||!r.items)return 0;var n=0;Object.keys(r.items).forEach(function(k){if(SKIP.test(k))return;try{if(LS.getItem(k)==null){LS.setItem(k,r.items[k]);n++}}catch(e){}});try{LS.setItem(ANCHOR,String(Date.now()))}catch(e){}if(n){try{w.dispatchEvent(new CustomEvent("sk-store-restored",{detail:{n:n,t:r.t}}))}catch(e){}}return n}).catch(function(){return 0})}
function persisted(){return(navigator.storage&&navigator.storage.persisted)?navigator.storage.persisted():Promise.resolve(false)}
/* Firefox asks the visitor before granting; there it only happens through the button on the learning-status page. */
function persist(ask){if(!(navigator.storage&&navigator.storage.persist))return Promise.resolve(false);var ff=/Firefox\//.test(navigator.userAgent);if(ff&&!ask)return persisted();return navigator.storage.persist().catch(function(){return false})}
function info(){var c=collect();return Promise.all([persisted(),navigator.storage&&navigator.storage.estimate?navigator.storage.estimate():Promise.resolve({}),idb("readonly",function(s){return s.get("latest")}).catch(function(){return null})]).then(function(a){return{persisted:!!a[0],usage:a[1].usage||0,quota:a[1].quota||0,keys:c.n,bytes:c.b,backup:a[2]?{t:a[2].t,n:a[2].n}:null,available:!!(LS&&w.indexedDB)}})}
w.SKStore={snapshot:snapshot,restore:restore,persist:persist,persisted:persisted,info:info};
if(!LS||!w.indexedDB)return;
restore().then(function(){
 setTimeout(function(){snapshot().then(function(ok){if(ok)persist(false)})},2500);
 setInterval(snapshot,60000);
 document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden")snapshot()});
 w.addEventListener("pagehide",snapshot)});
})(window);
