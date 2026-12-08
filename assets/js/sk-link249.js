(function(){"use strict";
function copy(txt,btn){var ok=btn.parentNode.querySelector(".eb-ok")||document.querySelector(".eb-ok1");function done(){btn.classList.add("done");var o=btn.getAttribute("data-l")||btn.textContent;btn.setAttribute("data-l",o);if(ok)ok.textContent="Kopiert. Jetzt auf Ihrer Website einfügen.";setTimeout(function(){btn.classList.remove("done")},2500)}
function legacy(){var t=document.createElement("textarea");t.value=txt;t.setAttribute("readonly","");t.style.position="absolute";t.style.left="-9999px";document.body.appendChild(t);t.select();try{document.execCommand("copy");done()}catch(e){if(ok)ok.textContent="Kopieren nicht möglich. Bitte den Code unten markieren und kopieren."}document.body.removeChild(t)}
if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(done,legacy)}else legacy()}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;")}
document.addEventListener("click",function(e){if(e.__sk249)return;var b=e.target.closest("[data-sk-copy],[data-sk-link],.eb-btn");if(!b)return;e.__sk249=1;
if(b.hasAttribute("data-sk-copy"))return copy(b.getAttribute("data-sk-copy"),b);
if(b.hasAttribute("data-sk-link")){var c=document.querySelector('link[rel="canonical"]'),u=c?c.href:location.href.split(/[?#]/)[0],t=(document.title||"").replace(/\s*\|\s*Stoffknacker\s*$/,"");return copy('<a href="'+esc(u)+'">'+esc(t)+'</a> (Stoffknacker)',b)}
var ta=document.getElementById(b.getAttribute("data-c"));if(ta)copy(ta.value,b)},true)})();
