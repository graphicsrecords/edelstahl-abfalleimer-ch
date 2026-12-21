/* Popup "HALFMOON im Einsatz": erscheint nach 5 s, einmal pro Sitzung, mit Zustimmungs-Banner unabhängig */
(function(){
  var lang=(document.documentElement.lang||'de').slice(0,2);
  var T={
    de:{t:'HALFMOON im Einsatz',s:'Robust im Alltag, elegant im Auftritt.',b:'Modelle ansehen & bestellen',c:'Schliessen'},
    fr:{t:'HALFMOON en situation',s:'Robuste au quotidien, élégante en façade.',b:'Voir les modèles & commander',c:'Fermer'},
    it:{t:'HALFMOON in uso',s:'Robusto ogni giorno, elegante nell\u2019aspetto.',b:'Vedi i modelli & ordina',c:'Chiudi'},
    en:{t:'HALFMOON in use',s:'Robust every day, elegant in appearance.',b:'View models & order',c:'Close'}
  }[lang]||{};
  if(!T.t) T={t:'HALFMOON im Einsatz',s:'Robust im Alltag, elegant im Auftritt.',b:'Modelle ansehen & bestellen',c:'Schliessen'};
  var root='';
  var base='/';
  var test=/[?&]test=1/.test(location.search);
  var KEY='popup_halfmoon_v1';
  try{ if(!test && sessionStorage.getItem(KEY)) return; }catch(e){}
  var css='.hp-o{position:fixed;inset:0;z-index:9998;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(6,10,20,.62);opacity:0;transition:opacity .45s}'+
  '.hp-o.on{opacity:1}'+
  '.hp-c{position:relative;width:min(440px,100%);max-height:calc(100dvh - 28px);overflow:auto;background:#0b121f;color:#fff;border-radius:6px;box-shadow:0 24px 70px rgba(0,0,0,.6);transform:translateY(26px) scale(.97);transition:transform .5s cubic-bezier(.2,.8,.2,1)}'+
  '.hp-o.on .hp-c{transform:none}'+
  '.hp-f{margin:12px 12px 0;padding:12px;background:#fff;border-radius:3px}'+
  '.hp-s{position:relative;height:min(46vh,400px);background:#fff;overflow:hidden}'+
  '.hp-s img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0;transform:scale(1.04);transition:opacity .9s ease,transform 4.5s ease}'+
  '.hp-s img.a{opacity:1;transform:scale(1)}'+
  '.hp-d{display:flex;justify-content:center;gap:7px;padding:10px 0 0}'+
  '.hp-d i{width:7px;height:7px;border-radius:50%;background:#c3cbe0;opacity:.4;transition:all .3s}'+
  '.hp-d i.a{background:#c8102e;opacity:1;width:20px;border-radius:4px}'+
  '.hp-t{padding:1rem 1.3rem 1.3rem}'+
  '.hp-h{margin:0;font:400 2rem/1 "Bebas Neue","Arial Narrow",Impact,sans-serif;letter-spacing:.03em;text-transform:uppercase}'+
  '.hp-p{margin:.4rem 0 1rem;color:#cfd9ee;line-height:1.45;font-size:.98rem}'+
  '.hp-b{display:inline-block;padding:.85rem 1.5rem;background:#c8102e;color:#fff;border-radius:3px;font-weight:600;font-size:1rem;text-decoration:none;box-shadow:0 10px 28px rgba(0,0,0,.45)}'+
  '.hp-b:hover{background:#e0183b}'+
  '.hp-x{position:absolute;top:20px;right:20px;z-index:2;width:44px;height:44px;border:0;border-radius:50%;background:rgba(11,18,31,.88);color:#fff;font-size:28px;line-height:1;cursor:pointer}'+
  '@media (prefers-reduced-motion:reduce){.hp-s img,.hp-c,.hp-o{transition:none}}';
  function show(){
    var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
    var o=document.createElement('div');o.className='hp-o';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',T.t);
    o.innerHTML='<div class="hp-c"><button class="hp-x" type="button" aria-label="'+T.c+'">\u00d7</button>'+
    '<div class="hp-f"><div class="hp-s"><img src="'+base+'assets/popup/halfmoon-im-einsatz-2.jpg" alt="" class="a"><img src="'+base+'assets/popup/halfmoon-im-einsatz-1.jpg" alt=""></div></div>'+
    '<div class="hp-d"><i class="a"></i><i></i></div>'+
    '<div class="hp-t"><p class="hp-h">'+T.t+'</p><p class="hp-p">'+T.s+'</p><a class="hp-b" href="'+root+'bestellung.html" data-track="popup_halfmoon_bestellen">'+T.b+'</a></div></div>';
    document.body.appendChild(o);
    var imgs=o.querySelectorAll('.hp-s img'),dots=o.querySelectorAll('.hp-d i'),n=0,tm;
    function go(){imgs[n].classList.remove('a');dots[n].classList.remove('a');n=(n+1)%imgs.length;imgs[n].classList.add('a');dots[n].classList.add('a');}
    tm=setInterval(go,3800);
    requestAnimationFrame(function(){o.classList.add('on');});
    function close(){clearInterval(tm);o.classList.remove('on');setTimeout(function(){o.remove();},450);document.removeEventListener('keydown',k);try{sessionStorage.setItem(KEY,'1');}catch(e){}}
    function k(e){if(e.key==='Escape')close();}
    o.querySelector('.hp-x').addEventListener('click',close);
    o.addEventListener('click',function(e){if(e.target===o)close();});
    document.addEventListener('keydown',k);
    try{sessionStorage.setItem(KEY,'1');}catch(e){}
  }
  function wait(){ if(document.getElementById('ea-cb')){setTimeout(wait,600);} else {setTimeout(show,500);} }
  function start(){setTimeout(wait,15000);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
