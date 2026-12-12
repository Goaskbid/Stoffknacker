(function(){"use strict";
function dl(name,txt){var b=new Blob([txt],{type:"text/html;charset=utf-8"}),u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(u);a.remove()},500)}
function wrap(code,title){return "<!-- "+title+" von Stoffknacker.com -->\n<!-- So geht's: Diesen Code in einen HTML-Block Ihrer Website einfügen (WordPress: «Individuelles HTML», Wix: «Code einbetten», TYPO3: «Reines HTML»). Kostenlos, ohne Cookies. Anpassen: https://stoffknacker.com/einbinden/#widgets -->\n"+code+"\n"}
function ok(b,msg){var s=b.parentNode.querySelector(".sc-ok");if(s){s.textContent=msg;setTimeout(function(){s.textContent=""},3500)}}
document.addEventListener("click",function(e){
 var t=e.target.closest("[data-sc-tab]");
 if(t){var sc=t.closest(".sc");var k=t.getAttribute("data-sc-tab");
  [].forEach.call(sc.querySelectorAll("[data-sc-tab]"),function(x){var on=x===t;x.setAttribute("aria-selected",on?"true":"false");x.tabIndex=on?0:-1});
  [].forEach.call(sc.querySelectorAll("[data-sc-scene]"),function(p){var on=p.getAttribute("data-sc-scene")===k;p.hidden=!on;if(on){var f=p.querySelector("iframe[data-src]");if(f){f.src=f.getAttribute("data-src");f.removeAttribute("data-src")}}});return}
 var d=e.target.closest("[data-sc-dl]");
 if(d){e.preventDefault();var code=d.getAttribute("data-sc-dl");if(code==="#bk-code"){var ta=document.getElementById("bk-code");code=ta?ta.value:""}
  var nm=d.getAttribute("data-sc-name")||"stoffknacker-widget.html";dl(nm,wrap(code,d.getAttribute("data-sc-title")||"Widget"));ok(d,"Datei gespeichert: "+nm)}
});
document.addEventListener("keydown",function(e){var t=e.target.closest&&e.target.closest("[data-sc-tab]");if(!t||(e.key!=="ArrowRight"&&e.key!=="ArrowLeft"))return;var l=[].slice.call(t.parentNode.querySelectorAll("[data-sc-tab]")),i=l.indexOf(t)+(e.key==="ArrowRight"?1:-1);i=(i+l.length)%l.length;l[i].focus();l[i].click();e.preventDefault()});
})();
