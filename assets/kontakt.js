(function(){
  var b=document.getElementById('kt-map-btn'),m=document.getElementById('kt-map');
  if(!b||!m)return;
  b.addEventListener('click',function(){
    var f=document.createElement('iframe');
    f.src='https://maps.google.com/maps?q=Elmerstrasse+18,+8852+Altendorf,+Schweiz&z=15&output=embed';
    f.title='Standort The Shop Maker, Elmerstrasse 18, Altendorf';
    f.loading='lazy';f.referrerPolicy='no-referrer-when-downgrade';f.allowFullscreen=true;
    m.innerHTML='';m.appendChild(f);
  });
})();
