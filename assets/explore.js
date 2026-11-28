(function(){
  var sec=document.getElementById('details'); if(!sec) return;
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var tabs=[].slice.call(sec.querySelectorAll('.ex-tabs button')), panels=[].slice.call(sec.querySelectorAll('.ex-panel'));
  var STEP=6500, timer=null, touched=false, visible=false;
  function cur(){return panels.filter(function(p){return !p.hidden})[0]}
  function show(p,i){
    var its=[].slice.call(p.querySelectorAll('.ex-it')), imgs=[].slice.call(p.querySelectorAll('.ex-img'));
    its.forEach(function(b,j){var on=j===i;b.classList.toggle('is-on',on);b.setAttribute('aria-pressed',on?'true':'false');var bar=b.querySelector('.bar');if(bar){bar.style.animation='none';void bar.offsetWidth;bar.style.animation=''}});
    imgs.forEach(function(im,j){im.classList.toggle('is-on',j===i)});
    p.setAttribute('data-i',i);
  }
  function next(){var p=cur(),n=p.querySelectorAll('.ex-it').length,i=(+p.getAttribute('data-i')||0)+1;show(p,i%n)}
  function stop(){clearInterval(timer);timer=null;sec.classList.remove('auto')}
  function start(){if(reduce||touched||!visible||timer)return;sec.classList.add('auto');timer=setInterval(next,STEP)}
  panels.forEach(function(p){p.setAttribute('data-i','0');[].slice.call(p.querySelectorAll('.ex-it')).forEach(function(b,j){
    b.addEventListener('click',function(){touched=true;stop();show(p,j)});
  })});
  tabs.forEach(function(t){t.addEventListener('click',function(){
    tabs.forEach(function(x){x.setAttribute('aria-selected',x===t?'true':'false')});
    panels.forEach(function(p){p.hidden=p.id!=='ex-'+t.getAttribute('data-k')});
    var p=cur();show(p,0);stop();start();
  })});
  if('IntersectionObserver' in window){new IntersectionObserver(function(en){visible=en[0].isIntersecting;if(visible)start();else stop()},{threshold:.4}).observe(sec)}
  document.addEventListener('visibilitychange',function(){if(document.hidden)stop();else start()});
  sec.classList.add('auto-ok'); if(reduce)sec.classList.add('no-auto');
})();
