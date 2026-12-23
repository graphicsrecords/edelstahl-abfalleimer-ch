(function(){
  var cards=[].slice.call(document.querySelectorAll('.oo-card'));
  if(!cards.length) return;
  function go(c,i){setTimeout(function(){c.classList.add('shine')},i*250)}
  if(!('IntersectionObserver' in window)){cards.forEach(go);return}
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ go(e.target,cards.indexOf(e.target)); io.unobserve(e.target) } });
  },{threshold:.35});
  cards.forEach(function(c){io.observe(c)});
})();
