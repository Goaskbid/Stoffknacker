/*! © 2026 Stoffknacker. Aufnahmen abspielen: dieselbe aufgenommene Stimme auf jedem Gerät, ohne abgeschnittenen Anfang, auf Wunsch langsam. */
(function(){"use strict";
if(window.SKAudio)return;
var IDX={},BUF={},AC=null,EL=null,URLS=[],gen=0,unlocked=false,LEAD=0.28,TAIL=0.12;
/* iPhone: play recordings even with the ring switch on silent */
try{if(navigator.audioSession&&navigator.audioSession.type!=="playback")navigator.audioSession.type="playback"}catch(e){}
function ctx(){if(!AC){var C=window.AudioContext||window.webkitAudioContext;if(C){try{AC=new C()}catch(e){}}}return AC}
function el(){if(!EL){EL=new Audio();EL.preload="auto";EL.setAttribute("playsinline","");try{EL.preservesPitch=true;EL.mozPreservesPitch=true;EL.webkitPreservesPitch=true}catch(e){}}return EL}
/* a tiny silent WAV, played inside the first tap so that later programmatic playback is allowed */
function silent(){return wavURL(new Float32Array(2400),24000)}
function unlock(){if(unlocked)return;unlocked=true;var a=el();try{a.src=silent();a.muted=true;var p=a.play();if(p&&p.then)p.then(function(){a.pause();a.muted=false},function(){a.muted=false;unlocked=false})}catch(e){unlocked=false}
 try{var c=ctx();if(c&&c.state==="suspended")c.resume()}catch(e){}}
["pointerdown","keydown","touchstart"].forEach(function(t){document.addEventListener(t,unlock,{capture:true,passive:true})});
function norm(t){return String(t||"").replace(/\s+/g," ").trim()}
function sha16(t){if(!(window.crypto&&crypto.subtle&&window.TextEncoder))return Promise.resolve(null);
 return crypto.subtle.digest("SHA-1",new TextEncoder().encode(t)).then(function(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return("0"+x.toString(16)).slice(-2)}).join("").slice(0,16)})}
function index(lang){if(!IDX[lang])IDX[lang]=fetch("/assets/audio266/"+lang+".json",{cache:"no-cache"}).then(function(r){return r.ok?r.json():{f:[],k:{}}}).catch(function(){return{f:[],k:{}}});return IDX[lang]}
function decode(ab){var c=ctx();if(!c)return Promise.reject(new Error("noaudio"));
 return new Promise(function(res,rej){try{var p=c.decodeAudioData(ab,res,rej);if(p&&p.then)p.then(res,rej)}catch(e){rej(e)}})}
function buffer(url){if(!BUF[url])BUF[url]=fetch(url,{cache:"force-cache"}).then(function(r){if(!r.ok)throw new Error("http "+r.status);return r.arrayBuffer()}).then(decode);
 BUF[url].catch(function(){delete BUF[url]});return BUF[url]}
function wavURL(pcm,sr){var n=pcm.length,b=new ArrayBuffer(44+n*2),v=new DataView(b);
 function s(o,t){for(var i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i))}
 s(0,"RIFF");v.setUint32(4,36+n*2,true);s(8,"WAVE");s(12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);s(36,"data");v.setUint32(40,n*2,true);
 for(var i=0,o=44;i<n;i++,o+=2){var x=Math.max(-1,Math.min(1,pcm[i]));v.setInt16(o,x<0?x*32768:x*32767,true)}
 var u=URL.createObjectURL(new Blob([b],{type:"audio/wav"}));URLS.push(u);while(URLS.length>6){try{URL.revokeObjectURL(URLS.shift())}catch(e){}}return u}
/* cut [from,from+dur] out of a decoded buffer, with a quiet lead-in so that no device swallows the first syllable */
function clip(buf,from,dur){var sr=buf.sampleRate,ch=buf.getChannelData(0),a=Math.max(0,Math.floor(from*sr)),e=Math.min(ch.length,Math.ceil((from+dur)*sr)),
 lead=Math.round(LEAD*sr),tail=Math.round(TAIL*sr),out=new Float32Array(lead+(e-a)+tail);out.set(ch.subarray(a,e),lead);
 var f=Math.min(240,e-a);for(var i=0;i<f;i++){out[lead+i]*=i/f;out[lead+(e-a)-1-i]*=i/f}return wavURL(out,sr)}
var tapBox=null;
function tap(go,label){hideTap();tapBox=document.createElement("button");tapBox.type="button";tapBox.className="ska-tap";tapBox.textContent=label||"▶ Tippen zum Anhören";
 tapBox.setAttribute("style","position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147483000;min-height:48px;padding:12px 20px;border-radius:999px;border:2px solid #141833;background:#b8ff4a;color:#141833;font:800 16px system-ui,sans-serif;box-shadow:3px 3px 0 #141833;cursor:pointer");
 tapBox.addEventListener("click",function(){hideTap();unlock();go()});document.body.appendChild(tapBox);setTimeout(hideTap,12000)}
function hideTap(){if(tapBox&&tapBox.parentNode)tapBox.parentNode.removeChild(tapBox);tapBox=null}
function playURL(u,o){o=o||{};var a=el(),my=gen;hideTap();try{a.pause()}catch(e){}a.muted=false;a.src=u;a.playbackRate=1;a.defaultPlaybackRate=1;
 return new Promise(function(res){var fin=false;function done(ok){if(fin)return;fin=true;a.onended=a.onerror=null;res(ok)}
  a.onended=function(){done(true)};a.onerror=function(){done(false)};
  var rate=o.slow?0.72:1;
  function go(){if(my!==gen)return done(false);try{a.playbackRate=rate;a.defaultPlaybackRate=rate}catch(e){}
   var p;try{p=a.play()}catch(e){p=null}
   if(p&&p.then)p.then(function(){try{a.playbackRate=rate}catch(e){}},function(err){
    if(my!==gen)return done(false);
    if(err&&err.name==="NotAllowedError")tap(go,o.tapLabel);else done(false)})}
  go()})}
function stop(){gen++;hideTap();try{el().pause()}catch(e){}}
/* SKAudio.say(lang,text,{slow}) -> Promise<true|false>; false = no recording for this text (the caller decides what to show) */
function say(lang,text,o){o=o||{};stop();var my=gen,t=norm(text),t2=norm(String(text||"").replace(/\(.*?\)/g,""));
 return index(lang).then(function(ix){return sha16(lang+"|"+t).then(function(k){var e=k&&ix.k&&ix.k[k];
   if(e)return e;return t2!==t?sha16(lang+"|"+t2).then(function(k2){return k2&&ix.k&&ix.k[k2]}):null}).then(function(e){
   if(!e||my!==gen)return false;var url="/assets/audio266/"+ix.f[e[0]];
   return buffer(url).then(function(b){if(my!==gen)return false;return playURL(clip(b,Math.max(0,e[1]/1000-0.06),e[2]/1000+0.14),o)})})}).catch(function(){return false})}
function has(lang,text){var t=norm(text);return index(lang).then(function(ix){return sha16(lang+"|"+t).then(function(k){return !!(k&&ix.k&&ix.k[k])})}).catch(function(){return false})}
/* SKAudio.url(url,{slow}): a whole recording file (app trainer clips) */
function url(u,o){stop();var my=gen;return buffer(u).then(function(b){if(my!==gen)return false;return playURL(clip(b,0,b.duration),o)}).catch(function(){
  /* decoding not possible: play the file directly */return playURL(u,o)})}
/* warm the files for upcoming items, so that the first tap plays at once */
function prefetch(lang,texts){index(lang).then(function(ix){(texts||[]).slice(0,6).forEach(function(t){sha16(lang+"|"+norm(t)).then(function(k){var e=k&&ix.k&&ix.k[k];if(e)buffer("/assets/audio266/"+ix.f[e[0]])})})})}
window.SKAudio={say:say,url:url,has:has,stop:stop,prefetch:prefetch,unlock:unlock};
})();
