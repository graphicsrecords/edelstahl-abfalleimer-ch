(function(){
var f=document.getElementById("wfoot");if(!f)return;
var red=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches,fine=window.matchMedia&&matchMedia("(pointer:fine)").matches;
var spots=[].slice.call(f.querySelectorAll("[data-spot]"));
if(fine&&!red){
 f.addEventListener("pointermove",function(e){
  var r=f.getBoundingClientRect();f.style.setProperty("--mx",(e.clientX-r.left)+"px");f.style.setProperty("--my",(e.clientY-r.top)+"px");
  spots.forEach(function(el){var b=el.getBoundingClientRect();el.style.setProperty("--x",(e.clientX-b.left)+"px");el.style.setProperty("--y",(e.clientY-b.top)+"px")});
 },{passive:true});
 var c=f.querySelector(".wf-cta");
 if(c){c.addEventListener("pointermove",function(e){var b=c.getBoundingClientRect();c.style.transform="translate("+((e.clientX-b.left-b.width/2)*.14).toFixed(1)+"px,"+((e.clientY-b.top-b.height/2)*.22).toFixed(1)+"px)"});c.addEventListener("pointerleave",function(){c.style.transform=""})}
}
var els=[].slice.call(f.querySelectorAll(".rv"));
if("IntersectionObserver" in window&&!red){document.documentElement.classList.add("wfjs");var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add("in");io.unobserve(x.target)}})},{threshold:.15});els.forEach(function(e){io.observe(e)})}
var t=document.getElementById("wf-time");
if(t){var fm;try{fm=new Intl.DateTimeFormat("de-CH",{hour:"2-digit",minute:"2-digit",timeZone:"Europe/Zurich"})}catch(e){}
 function tick(){if(fm)t.textContent=fm.format(new Date())+" Uhr"}tick();setInterval(tick,20000)}
var b=f.querySelector(".wf-top"),rg=f.querySelector(".wf-ring");
if(b){var L=125.66,tk=false;
 function upd(){tk=false;var h=document.documentElement,m=h.scrollHeight-h.clientHeight,p=m>0?Math.min(1,h.scrollTop/m):0;b.style.setProperty("--p",p.toFixed(3));b.classList.toggle("on",h.scrollTop>600)}
 addEventListener("scroll",function(){if(!tk){tk=true;requestAnimationFrame(upd)}},{passive:true});upd();
 b.addEventListener("click",function(){scrollTo({top:0,behavior:red?"auto":"smooth"})});
}
})();
