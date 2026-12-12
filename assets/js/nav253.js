(function(){"use strict";var m=document.querySelector("details.kh-m");if(!m)return;
var p=location.pathname;[].forEach.call(document.querySelectorAll(".kh-nav a"),function(a){var h=a.getAttribute("href");if(h!=="/"&&p.indexOf(h)===0)a.setAttribute("aria-current","page")});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&m.open){m.open=false;m.querySelector("summary").focus()}});
document.addEventListener("click",function(e){if(m.open&&!m.contains(e.target))m.open=false});
m.addEventListener("click",function(e){if(e.target.closest(".kh-p a"))m.open=false});
m.addEventListener("toggle",function(){var s=m.querySelector("summary");s.setAttribute("aria-expanded",m.open?"true":"false")});
})();
