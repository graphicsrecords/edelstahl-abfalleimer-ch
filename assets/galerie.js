(function(){
  var tiles=document.querySelectorAll('[data-gal]');
  tiles.forEach(function(t){
    var slides=[].slice.call(t.querySelectorAll('.mslide')),
        thumbs=[].slice.call(t.querySelectorAll('.mthumbs button')),
        count=t.querySelector('.mcount'),box=t.querySelector('.mph'),i=0,n=slides.length;
    if(n<2)return;
    function load(k){var im=slides[k].querySelector('img[data-src]');if(im){im.src=im.getAttribute('data-src');im.removeAttribute('data-src');}}
    function go(k){
      i=(k+n)%n;load(i);load((i+1)%n);
      slides.forEach(function(s,j){s.classList.toggle('is-on',j===i)});
      thumbs.forEach(function(b,j){if(j===i)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});
      if(count)count.textContent=(i+1)+' / '+n;
    }
    t.querySelector('.prev').addEventListener('click',function(){go(i-1)});
    t.querySelector('.next').addEventListener('click',function(){go(i+1)});
    thumbs.forEach(function(b,j){b.addEventListener('click',function(){go(j)})});
    box.setAttribute('tabindex','0');
    box.addEventListener('keydown',function(e){if(e.key==='ArrowLeft'){go(i-1);e.preventDefault()}else if(e.key==='ArrowRight'){go(i+1);e.preventDefault()}});
    var x0=null;
    box.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});
    box.addEventListener('touchend',function(e){if(x0===null)return;var dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>40)go(dx<0?i+1:i-1)},{passive:true});
    /* Automatischer Wechsel in zufälliger Reihenfolge */
    var reduceM=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(!reduceM){
      var DELAY=4200,HOLD=9000,idx=tiles.length?[].indexOf.call(tiles,t):0,bag=[],hover=false,vis=true,userAt=0,timer=null;
      function nextRandom(){
        if(!bag.length){for(var q=0;q<n;q++)if(q!==i)bag.push(q);for(var a=bag.length-1;a>0;a--){var r=Math.floor(Math.random()*(a+1)),tmp=bag[a];bag[a]=bag[r];bag[r]=tmp}}
        var k=bag.pop();return k===i?(i+1)%n:k;
      }
      function tick(){
        timer=setTimeout(tick,DELAY);
        if(hover||!vis||document.hidden||Date.now()-userAt<HOLD)return;
        go(nextRandom());
      }
      ['click','keydown','touchstart'].forEach(function(ev){t.addEventListener(ev,function(){userAt=Date.now();bag=[]},{passive:true})});
      t.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')hover=true});
      t.addEventListener('pointerleave',function(){hover=false});
      if('IntersectionObserver' in window){new IntersectionObserver(function(en){vis=en[0].isIntersecting}).observe(t)}
      timer=setTimeout(tick,DELAY+idx*1800);
    }
    var warm=function(){load(1);t.removeEventListener('pointerenter',warm)};
    t.addEventListener('pointerenter',warm);
    if('IntersectionObserver' in window){new IntersectionObserver(function(en,o){if(en[0].isIntersecting){load(1);o.disconnect()}},{rootMargin:'300px'}).observe(t)}
  });
})();

(function(){
  var els=[].slice.call(document.querySelectorAll('.models .mhead,.models .mtile,.models .mband'));
  if(!els.length)return;
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function count(el){
    [].slice.call(el.querySelectorAll('.mstats dd')).forEach(function(dd){
      var tn=dd.firstChild;if(!tn||tn.nodeType!==3)return;
      var end=parseInt(tn.nodeValue,10);if(isNaN(end))return;
      if(reduce){return}
      var t0=null,dur=1100;
      function step(ts){if(t0===null)t0=ts;var k=Math.min((ts-t0)/dur,1),e=1-Math.pow(1-k,3);tn.nodeValue=String(Math.round(end*e));if(k<1)requestAnimationFrame(step);else tn.nodeValue=String(end)}
      tn.nodeValue='0';requestAnimationFrame(step);
    });
  }
  function show(el){if(el.classList.contains('in'))return;el.classList.add('in');if(el.classList.contains('mtile'))count(el)}
  if('IntersectionObserver' in window&&!reduce){
    var io=new IntersectionObserver(function(en){en.forEach(function(e){if(e.isIntersecting){show(e.target);io.unobserve(e.target)}})},{threshold:.15,rootMargin:'0px 0px -6% 0px'});
    els.forEach(function(el){io.observe(el)});
  }else{els.forEach(function(el){el.classList.add('in')})}
  setTimeout(function(){els.forEach(function(el){el.classList.add('in')})},4000);
})();

/* Sprung zu «Modelle»: die beiden Galerien erscheinen mittig im sichtbaren Bereich */
(function(){
  var grid=document.querySelector('.models .mgrid');
  if(!grid)return;
  function topOffset(){var h=document.querySelector('header.top');return h?h.getBoundingClientRect().height:0}
  function targetY(){
    var r=grid.getBoundingClientRect(),vh=window.innerHeight,hh=topOffset(),free=vh-hh;
    var y=r.top+window.pageYOffset;
    if(r.height>=free-24)return Math.max(0,y-hh-12);
    return Math.max(0,y-hh-(free-r.height)/2);
  }
  function goCenter(smooth){window.scrollTo({top:targetY(),left:0,behavior:smooth?'smooth':'instant'})}
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href$="#modelle"]');
    if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;
    var u=new URL(a.href,location.href);
    if(u.pathname.replace(/\/$/,'')!==location.pathname.replace(/\/$/,'')&&!(u.pathname.indexOf('abfalleimer')>-1&&location.pathname.indexOf('abfalleimer')>-1))return;
    e.preventDefault();goCenter(true);
    try{history.replaceState(null,'','#modelle')}catch(_){}
  });
  function initial(){if(location.hash==='#modelle'){goCenter(false);setTimeout(function(){goCenter(false)},350)}}
  if(document.readyState==='complete')initial();else window.addEventListener('load',initial);
  window.addEventListener('hashchange',function(){if(location.hash==='#modelle')goCenter(true)});
})();
