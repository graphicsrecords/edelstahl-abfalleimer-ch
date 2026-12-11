/* Pfeiltasten: gleichmässiges, durchgehendes Scrollen (auch bei gehaltener Taste);
   Sprungmarken (#...) scrollen weich. Betrifft nur das Dokument, nie Formularfelder. */
(function(){
  var red=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  var dir=0,raf=0,last=0,SPEED=1100;
  function typing(t){return t&&(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||t.isContentEditable)}
  function inScroller(t){
    for(var n=t;n&&n!==document.body&&n!==document.documentElement;n=n.parentElement){
      var s=getComputedStyle(n),oy=s.overflowY;
      if((oy==='auto'||oy==='scroll')&&n.scrollHeight>n.clientHeight+1)return true;
    }
    return false;
  }
  function step(t){
    if(!dir){raf=0;return}
    var dt=Math.min(48,t-last);last=t;
    window.scrollBy(0,dir*SPEED*dt/1000);
    raf=requestAnimationFrame(step);
  }
  addEventListener('keydown',function(e){
    if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
    if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;
    var t=e.target;
    if(typing(t)||inScroller(t)||document.querySelector('[role=dialog]:not([hidden]) :focus'))return;
    e.preventDefault();
    var d=e.key==='ArrowDown'?1:-1;
    if(dir!==d){dir=d;last=performance.now();if(!raf)raf=requestAnimationFrame(step)}
    if(!e.repeat&&!raf){raf=requestAnimationFrame(step)}
  });
  addEventListener('keyup',function(e){if(e.key==='ArrowDown'||e.key==='ArrowUp')dir=0});
  addEventListener('blur',function(){dir=0});
  document.addEventListener('click',function(e){
    if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;
    var a=e.target.closest&&e.target.closest('a[href*="#"]');
    if(!a||/#modelle$/.test(a.getAttribute('href')||''))return;
    var u=new URL(a.href,location.href);
    if(u.pathname!==location.pathname||!u.hash||u.hash==='#')return;
    var el;try{el=document.getElementById(decodeURIComponent(u.hash.slice(1)))}catch(_){return}
    if(!el)return;
    e.preventDefault();
    el.scrollIntoView({behavior:red?'auto':'smooth',block:'start'});
    try{history.replaceState(null,'',u.hash)}catch(_){}
  });
})();
