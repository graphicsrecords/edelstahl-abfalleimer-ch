/* Startseite, Bildleiste: Fokus-Effekt.
   Das Bild am linken Rand ist in voller Grösse und Helligkeit, die folgenden sind etwas
   kleiner und ruhiger; das Bild in der Karte wandert leicht mit (Tiefe). Dazu ein Zähler 01 / 04. */
(function(){
  var g=document.querySelector('.hero-rail'); if(!g) return;
  var r=g.querySelector('.rail'); if(!r) return;
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var count=document.createElement('span'); count.className='rail-count'; count.setAttribute('aria-hidden','true');
  var bar=g.querySelector('.bar'); if(bar) bar.insertBefore(count,bar.firstChild);
  var raf=0;
  var stage=g.querySelector('.rail-stage');
  /* Höhe der Bilder so wählen, dass Bilder und Tasten ohne Scrollen auf den Bildschirm passen */
  function fit(){
    if(!stage||window.innerWidth<1100){if(stage)stage.style.removeProperty('--sh');return;}
    var top=stage.getBoundingClientRect().top+window.scrollY;
    var h=Math.round(window.innerHeight-top-130);
    stage.style.setProperty('--sh',Math.max(250,Math.min(540,h))+'px');
  }
  function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
  function update(){
    raf=0; fit();
    var rb=r.getBoundingClientRect(), cs=getComputedStyle(r), pad=parseFloat(cs.paddingLeft)||0, gap=parseFloat(cs.columnGap||cs.gap)||0;
    var vis=[].filter.call(r.children,function(c){return c.offsetParent!==null;});
    var n=vis.filter(function(c){return !c.getAttribute('data-clone');}).length||1, best=0, bd=1e9;
    vis.forEach(function(c,i){
      var b=c.getBoundingClientRect(), d=(b.left-rb.left-pad)/(b.width+gap), ad=Math.min(Math.abs(d),1.4);
      if(Math.abs(d)<bd){bd=Math.abs(d);best=i;}
      if(reduce){return;}
      c.style.setProperty('--s',(1-.03*ad).toFixed(3));
      c.style.setProperty('--o',(1-.06*ad).toFixed(3));
      c.style.setProperty('--px',clamp(-d*4,-6,6).toFixed(2)+'%');
    });
    var k=(best%n)+1; count.textContent=(k<10?'0'+k:k)+' / '+(n<10?'0'+n:n);
  }
  function req(){if(!raf)raf=requestAnimationFrame(update);}
  r.addEventListener('scroll',req,{passive:true});
  window.addEventListener('resize',req);
  window.addEventListener('load',req);
  new MutationObserver(req).observe(r,{childList:true});
  update();
})();
