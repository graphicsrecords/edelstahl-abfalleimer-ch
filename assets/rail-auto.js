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

  var START_DELAY=4200, DWELL=5200, GLIDE=1500, AFTER_USER=11000, AFTER_HOVER=1400;

  /* Kopien für die nahtlose Schleife */
  cards.forEach(function(c){
    var k=c.cloneNode(true);
    k.setAttribute('aria-hidden','true'); k.setAttribute('data-clone','1');
    [].forEach.call(k.querySelectorAll('img'),function(i){i.setAttribute('alt','');});
    r.appendChild(k);
  });
  var n=cards.length;
  function sp(){return parseFloat(getComputedStyle(r).scrollPaddingLeft)||0;}
  function pos(i){return r.children[i].offsetLeft-r.children[0].offsetLeft+(r.children[0].offsetLeft-sp());}
  function loopW(){return r.children[n].offsetLeft-r.children[0].offsetLeft;}
  function snapOff(fn){r.style.scrollSnapType='none';fn();requestAnimationFrame(function(){r.style.scrollSnapType='';});}
  function wrap(){var o=loopW();if(r.scrollLeft>=o-1){snapOff(function(){r.scrollLeft-=o;});}}
  function current(){
    var best=0,d=1e9,x=r.scrollLeft;
    for(var i=0;i<r.children.length;i++){var e=Math.abs(pos(i)-x);if(e<d){d=e;best=i;}}
    return best;
  }

  var anim=0,timer=0,userPaused=false,hover=false,focus=false,hidden=document.hidden,inView=false,until=0,running=false;

  function cancelGlide(){if(anim){cancelAnimationFrame(anim);anim=0;r.style.scrollSnapType='';}}
  function glide(to,dur){
    cancelGlide(); r.style.scrollSnapType='none';
    var from=r.scrollLeft,d=to-from,t0=null;
    function f(t){
      if(t0===null)t0=t;
      var p=Math.min(1,(t-t0)/dur);
      var e=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;      /* sanft an- und auslaufend */
      r.scrollLeft=from+d*e;
      if(p<1){anim=requestAnimationFrame(f);}else{anim=0;r.style.scrollSnapType='';wrap();}
    }
    anim=requestAnimationFrame(f);
  }
  function canRun(){return !userPaused&&!hover&&!focus&&!hidden&&inView&&Date.now()>=until;}
  function schedule(ms){clearTimeout(timer);timer=setTimeout(tick,ms);}
  function tick(){
    if(!running) return;
    if(!canRun()){schedule(700);return;}
    var i=current(); glide(pos(i+1),GLIDE); schedule(GLIDE+DWELL);
  }
  function start(delay){running=true;schedule(delay);}
  function userAct(ms){cancelGlide();until=Date.now()+(ms||AFTER_USER);}

  /* Eingaben des Besuchers haben immer Vorrang */
  ['pointerdown','touchstart','wheel','keydown'].forEach(function(ev){r.addEventListener(ev,function(){userAct();},{passive:true});});
  r.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'){hover=true;cancelGlide();}});
  r.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'){hover=false;until=Date.now()+AFTER_HOVER;}});
  r.addEventListener('focusin',function(){focus=true;cancelGlide();});
  r.addEventListener('focusout',function(){focus=false;until=Date.now()+AFTER_HOVER;});
  var st=0;
  r.addEventListener('scroll',function(){clearTimeout(st);st=setTimeout(function(){if(!anim)wrap();},140);},{passive:true});
  document.addEventListener('visibilitychange',function(){hidden=document.hidden;if(hidden)cancelGlide();});
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(es){inView=es[0].isIntersecting;if(!inView)cancelGlide();},{threshold:.35}).observe(r);
  }else{inView=true;}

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
    pb.addEventListener('click',function(){userPaused=!userPaused;if(userPaused)cancelGlide();else until=Date.now()+800;paint();});
    paint(); bar.insertBefore(pb,bar.firstChild);
  }

  function boot(){start(START_DELAY);}
  if(document.readyState==='complete'){boot();}else{window.addEventListener('load',boot);}
})();
