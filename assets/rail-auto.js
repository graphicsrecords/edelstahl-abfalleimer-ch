/* Startseite: ruhiger Auto-Lauf der Bildleiste.
   Ein Bild pro Schritt, lange Standzeit, weiche Beschleunigung, Endlosschleife ohne Sprung.
   Stoppt bei Maus, Fokus, Berührung, Scrollen, ausgeblendetem Tab; Pause-Taste vorhanden;
   bei "weniger Bewegung" läuft nichts automatisch. */
(function(){
  var g=document.querySelector('.hero-rail'); if(!g) return;
  var r=g.querySelector('.rail'); if(!r) return;
  var mq=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)');
  if(mq&&mq.matches) return;
  var cards=[].slice.call(r.querySelectorAll('.card')); if(cards.length<3) return;

  var START_DELAY=1200, AFTER_USER=3500, AFTER_HOVER=900;
  var SPEED=(window.matchMedia&&matchMedia('(max-width:820px)').matches)?38:52; /* Pixel pro Sekunde */

  /* Kopien für die nahtlose Schleife */
  cards.forEach(function(c){
    var k=c.cloneNode(true);
    k.setAttribute('aria-hidden','true'); k.setAttribute('data-clone','1');
    [].forEach.call(k.querySelectorAll('img'),function(i){i.setAttribute('alt','');});
    r.appendChild(k);
  });
  var n=cards.length;
  function loopW(){return r.children[n].offsetLeft-r.children[0].offsetLeft;}
  function snapOff(fn){r.style.scrollSnapType='none';fn();requestAnimationFrame(function(){r.style.scrollSnapType='';});}

  var userPaused=false,hover=false,focus=false,hidden=document.hidden,inView=false,until=0,raf=0,last=0,x=0,driving=false;

  function canRun(){return !userPaused&&!hover&&!focus&&!hidden&&inView&&Date.now()>=until;}
  function frame(t){
    raf=requestAnimationFrame(frame);
    var dt=last?Math.min(64,t-last):16; last=t;
    if(!canRun()){driving=false;return;}
    if(!driving){driving=true;x=r.scrollLeft;r.style.scrollSnapType='none';}   /* sanft von der aktuellen Position weiter */
    x+=SPEED*dt/1000;
    var o=loopW(); if(x>=o) x-=o;                                               /* Endlosschleife ohne Sprung */
    r.scrollLeft=x;
  }
  function userAct(ms){driving=false;r.style.scrollSnapType='';until=Date.now()+(ms||AFTER_USER);}

  /* Eingaben des Besuchers haben immer Vorrang */
  ['pointerdown','touchstart','wheel','keydown'].forEach(function(ev){r.addEventListener(ev,function(){userAct();},{passive:true});});
  r.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'){hover=true;driving=false;r.style.scrollSnapType='';}});
  r.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'){hover=false;until=Date.now()+AFTER_HOVER;}});
  r.addEventListener('focusin',function(){focus=true;driving=false;});
  r.addEventListener('focusout',function(){focus=false;until=Date.now()+AFTER_HOVER;});
  document.addEventListener('visibilitychange',function(){hidden=document.hidden;if(hidden)driving=false;});
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(es){inView=es[0].isIntersecting;if(!inView)driving=false;},{threshold:.2}).observe(r);
  }else{inView=true;}
  /* Wird die Leiste von Hand über die Kopien hinaus geschoben, nahtlos zurücksetzen */
  var st=0;
  r.addEventListener('scroll',function(){clearTimeout(st);st=setTimeout(function(){if(!driving){var o=loopW();if(r.scrollLeft>=o-1)snapOff(function(){r.scrollLeft-=o;});}},160);},{passive:true});

  /* Pfeile: Rückwärts am Anfang nahtlos; Klick pausiert den Auto-Lauf kurz */
  [].forEach.call(g.querySelectorAll('.bar button[data-dir]'),function(b){
    b.addEventListener('click',function(){
      userAct(AFTER_USER+3000);
      if(+b.getAttribute('data-dir')<0&&r.scrollLeft<r.clientWidth){snapOff(function(){r.scrollLeft+=loopW();});}
    },true);
  });

  /* Pause-/Start-Taste */
  var bar=g.querySelector('.bar');
  if(bar){
    var pb=document.createElement('button');
    pb.type='button'; pb.className='rail-pp';
    var ICON_PAUSE='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg>';
    var ICON_PLAY='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
    function paint(){
      pb.innerHTML=userPaused?ICON_PLAY:ICON_PAUSE;
      pb.setAttribute('aria-pressed',userPaused?'true':'false');
      var t=userPaused?'Automatische Wiedergabe starten':'Automatische Wiedergabe anhalten';
      pb.setAttribute('aria-label',t); pb.title=t;
    }
    pb.addEventListener('click',function(){userPaused=!userPaused;if(userPaused){driving=false;r.style.scrollSnapType='';}else until=Date.now()+500;paint();});
    paint(); bar.insertBefore(pb,bar.firstChild);
  }

  function boot(){until=Date.now()+START_DELAY;raf=requestAnimationFrame(frame);}
  if(document.readyState==='complete'){boot();}else{window.addEventListener('load',boot);}
})();
