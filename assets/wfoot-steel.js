(function(){var f=document.querySelector("footer.wfoot");if(!f||!matchMedia("(max-width:560px)").matches)return;
if("IntersectionObserver" in window)new IntersectionObserver(function(e){document.documentElement.classList.toggle("wf-foot-in",e[0].isIntersecting)}).observe(f);
})();
(function(){var f=document.querySelector("footer.wfoot");if(!f||!matchMedia("(max-width:560px)").matches||matchMedia("(prefers-reduced-motion:reduce)").matches)return;f.classList.add("steel");
function set(x,y){f.style.setProperty("--lx",x+"%");f.style.setProperty("--ly",y+"%")}
function cl(v){return Math.max(0,Math.min(100,v))}
var tilt=false;
function onO(e){if(e.gamma==null)return;tilt=true;set(cl(50+e.gamma*1.6),cl(35+(e.beta-45)*1.2))}
f.addEventListener("touchmove",function(e){if(tilt)return;var r=f.getBoundingClientRect(),t=e.touches[0];set(cl((t.clientX-r.left)/r.width*100),cl((t.clientY-r.top)/r.height*100))},{passive:true});
addEventListener("scroll",function(){if(tilt)return;var r=f.getBoundingClientRect(),p=1-Math.max(0,Math.min(1,r.top/innerHeight));set(20+p*60,10+p*70)},{passive:true});
if(window.DeviceOrientationEvent){if(typeof DeviceOrientationEvent.requestPermission==="function"){f.addEventListener("click",function once(){f.removeEventListener("click",once);DeviceOrientationEvent.requestPermission().then(function(r){if(r==="granted")addEventListener("deviceorientation",onO)}).catch(function(){})})}else addEventListener("deviceorientation",onO)}
})();
