/*! © 2026 Stoffknacker. Passt die Höhe eingebetteter Stoffknacker-Widgets automatisch an. */
(function(){"use strict";if(window.__skAuto)return;window.__skAuto=1;
window.addEventListener("message",function(e){var d=e.data;if(!d||d.skw!==1||!(d.h>0))return;var fs=document.querySelectorAll("iframe[data-sk-auto]");
for(var i=0;i<fs.length;i++){var f=fs[i];try{if(f.contentWindow===e.source&&new URL(f.src,location.href).origin===e.origin){f.style.height=Math.min(2400,Math.round(d.h))+"px"}}catch(x){}}});})();
