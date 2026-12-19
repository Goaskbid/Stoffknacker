/*! © 2026 Stoffknacker. Lernstand-Speicher: bleibt so lange wie möglich auf deinem Gerät.
   Drei Schichten: localStorage (schnell), IndexedDB (gross, als «dauerhaft» angefragt) und kleine
   Erstanbieter-Cookies für das Wichtigste. Fehlt eine Schicht (gelöscht, privates Fenster), wird sie
   aus den anderen wiederhergestellt. Nichts davon verlässt das Gerät, ausser die Cookies, die der
   Browser wie jedes Cookie an stoffknacker.com mitschickt; dort werden sie nicht gelesen. */
(function(){"use strict";if(window.SKLearn)return;
var ESS=["mnemika-intro-gesehen","sk-guide-v2","sk-erstbesuch-v1","sk-pro","sk-prep-v1"],LEARN="sk-learn-v1",DB="stoffknacker",OS="kv",MAXAGE=94608000; // 3 Jahre; Browser kürzen auf ihr Maximum, darum bei jedem Besuch erneuert
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}return null}
function b64e(s){try{return btoa(unescape(encodeURIComponent(s))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}catch(e){return""}}
function b64d(s){try{s=s.replace(/-/g,"+").replace(/_/g,"/");return decodeURIComponent(escape(atob(s)))}catch(e){return null}}
function getC(n){var m=document.cookie.match(new RegExp("(?:^|; )"+n+"=([^;]*)"));return m?m[1]:null}
function setC(n,v){var sec=location.protocol==="https:"?";Secure":"";document.cookie=n+"="+v+";Max-Age="+MAXAGE+";Path=/;SameSite=Lax"+sec}
var idb=null;function openDB(){if(idb)return idb;idb=new Promise(function(res){try{var r=indexedDB.open(DB,1);r.onupgradeneeded=function(){r.result.createObjectStore(OS)};r.onsuccess=function(){res(r.result)};r.onerror=function(){res(null)}}catch(e){res(null)}});return idb}
function idbSet(k,v){return openDB().then(function(db){if(!db)return;return new Promise(function(res){try{var t=db.transaction(OS,"readwrite");t.objectStore(OS).put(v,k);t.oncomplete=res;t.onerror=res}catch(e){res()}})})}
function idbGet(k){return openDB().then(function(db){if(!db)return null;return new Promise(function(res){try{var r=db.transaction(OS).objectStore(OS).get(k);r.onsuccess=function(){res(r.result==null?null:r.result)};r.onerror=function(){res(null)}}catch(e){res(null)}})})}
// essentials -> cookie (small, rolling 3-year expiry)
function backupEss(){var o={},c=getC("sk_e"),prev=null;try{prev=c?JSON.parse(b64d(c)||"null"):null}catch(e){}ESS.forEach(function(k){var v=ls(k);if(v==null&&prev&&prev[k]!=null)v=prev[k];if(v!=null&&v.length<1500)o[k]=v});var s=b64e(JSON.stringify(o));if(s.length<3500)setC("sk_e",s)}
function restoreEss(){var c=getC("sk_e");if(!c)return;var o=null;try{o=JSON.parse(b64d(c)||"null")}catch(e){}if(!o)return;Object.keys(o).forEach(function(k){if(ESS.indexOf(k)>=0&&ls(k)==null)ls(k,o[k])})}
// learning data: compact profile summary in a second cookie, full data in localStorage + IndexedDB
function summary(d){var s={};if(d&&d.sk)Object.keys(d.sk).forEach(function(k){if(/^(s|L):/.test(k)){var x=d.sk[k];s[k]=[Math.round(x[0]*100)/100,x[1],x[2]]}});return s}
function backupLearn(d){var s=b64e(JSON.stringify({t:d.t||0,s:summary(d)}));if(s.length<3800)setC("sk_p",s)}
var learn=null,dirty=0,timer=0;
function empty(){return{v:1,t:0,it:{},sk:{},dy:{},ss:[]}}
function load(){if(learn)return learn;var raw=ls(LEARN);try{learn=raw?JSON.parse(raw):null}catch(e){learn=null}
 if(!learn||learn.v!==1){learn=empty();var c=getC("sk_p");if(c){try{var o=JSON.parse(b64d(c)||"null");if(o&&o.s){Object.keys(o.s).forEach(function(k){learn.sk[k]=o.s[k].concat([0])});learn.t=o.t||0;learn.fromCookie=1}}catch(e){}}}
 return learn}
function save(){if(!learn)return;learn.t=Date.now();var s=JSON.stringify(learn);ls(LEARN,s);idbSet(LEARN,s);backupLearn(learn)}
function touch(){dirty=1;clearTimeout(timer);timer=setTimeout(function(){dirty=0;save()},400)}
var persisted=null;
function persist(){try{if(navigator.storage&&navigator.storage.persist){return navigator.storage.persisted().then(function(p){if(p){persisted=true;return true}return navigator.storage.persist().then(function(g){persisted=!!g;return persisted})})}}catch(e){}return Promise.resolve(false)}
// start: restore what is missing, then refresh the cookies (keeps the rolling expiry alive)
restoreEss();
var ready=idbGet(LEARN).then(function(v){var cur=ls(LEARN);if(v&&(!cur||(function(){try{return JSON.parse(v).t>JSON.parse(cur).t}catch(e){return false}})())){ls(LEARN,v);learn=null}
 if(!v&&cur)idbSet(LEARN,cur);var d=load();if(d.it&&Object.keys(d.it).length)backupLearn(d);backupEss();return d});
addEventListener("pagehide",function(){if(dirty)save();backupEss()});
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden"){if(dirty)save();backupEss()}});
window.SKLearn={ready:ready,learn:load,touch:touch,save:save,persist:persist,isPersisted:function(){return persisted},
 exportFile:function(){var o={app:"stoffknacker",v:1,at:new Date().toISOString(),learn:load(),ess:{}};ESS.forEach(function(k){var v=ls(k);if(v!=null)o.ess[k]=v});return JSON.stringify(o)},
 importFile:function(txt){var o=JSON.parse(txt);if(!o||o.app!=="stoffknacker"||!o.learn||o.learn.v!==1)throw Error("Keine Stoffknacker-Sicherung");learn=o.learn;save();Object.keys(o.ess||{}).forEach(function(k){if(ESS.indexOf(k)>=0)ls(k,o.ess[k])});backupEss();return true},
 reset:function(){learn=empty();save()},
 backupNow:function(){backupEss();if(learn)backupLearn(learn)}};
})();
