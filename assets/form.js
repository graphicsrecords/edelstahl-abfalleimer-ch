/* Offertformular: prüft die Eingaben und sendet sie an den Formular-Dienst.
   Funktioniert auch ohne JavaScript (normaler POST, Weiterleitung auf offerte-danke.html). */
(function(){
  var form=document.getElementById('offerte-form'); if(!form) return;
  var status=document.getElementById('of-status'), btn=document.getElementById('of-send');
  form.elements.t.value=String(Date.now());

  // Modell aus dem Link vorwählen (?modell=halfmoon | fullmoon)
  try{
    var m=new URLSearchParams(location.search).get('modell'), sel=form.elements.modell;
    if(m&&sel){[].forEach.call(sel.options,function(o){
      if(o.value.toLowerCase().indexOf(m.toLowerCase())===0) sel.value=o.value;
    });}
  }catch(e){}

  var L=(document.documentElement.lang||'de').slice(0,2), T={
    en:{'Bitte füllen Sie die markierten Felder aus.':'Please fill in the highlighted fields.','Das Formular ist noch nicht aktiv.':'The form is not active yet.','Wird gesendet …':'Sending …','Das Senden hat nicht geklappt. Bitte versuchen Sie es später erneut oder schreiben Sie uns über theshopmaker.ch.':'Sending failed. Please try again later or write to us via theshopmaker.ch.'},
    fr:{'Bitte füllen Sie die markierten Felder aus.':'Veuillez remplir les champs signalés.','Das Formular ist noch nicht aktiv.':'Le formulaire n’est pas encore actif.','Wird gesendet …':'Envoi en cours …','Das Senden hat nicht geklappt. Bitte versuchen Sie es später erneut oder schreiben Sie uns über theshopmaker.ch.':'L’envoi n’a pas abouti. Veuillez réessayer plus tard ou nous écrire via theshopmaker.ch.'},
    it:{'Bitte füllen Sie die markierten Felder aus.':'Compilate i campi evidenziati.','Das Formular ist noch nicht aktiv.':'Il modulo non è ancora attivo.','Wird gesendet …':'Invio in corso …','Das Senden hat nicht geklappt. Bitte versuchen Sie es später erneut oder schreiben Sie uns über theshopmaker.ch.':'L’invio non è riuscito. Riprovate più tardi o scriveteci tramite theshopmaker.ch.'}
  }[L]||{};
  function say(msg,cls){status.textContent=T[msg]||msg;status.className='of-status '+(cls||'')}
  function mark(el,bad){var f=el.closest('.f'); if(f) f.classList.toggle('bad',bad)}

  form.addEventListener('submit',function(ev){
    ev.preventDefault();
    var ok=true, first=null;
    ['name','organisation','email'].forEach(function(n){
      var el=form.elements[n], v=(el.value||'').trim(), bad=!v;
      if(n==='email') bad=!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
      mark(el,bad); if(bad){ok=false; first=first||el}
    });
    var cb=form.elements.datenschutz; mark(cb,!cb.checked); if(!cb.checked){ok=false; first=first||cb}
    if(!ok){say('Bitte füllen Sie die markierten Felder aus.','err'); if(first) first.focus(); return}

    var url=form.getAttribute('action')||'';
    if(url.indexOf('REPLACE-WORKER-URL')!==-1){say('Das Formular ist noch nicht aktiv.','err'); return}

    btn.disabled=true; say('Wird gesendet …');
    fetch(url,{method:'POST',body:new FormData(form),headers:{'Accept':'application/json'}})
      .then(function(r){return r.json().catch(function(){return{}}).then(function(j){return{ok:r.ok&&j.ok,j:j}})})
      .then(function(res){
        if(res.ok){ location.href='offerte-danke.html'; return }
        throw new Error('send');
      })
      .catch(function(){
        btn.disabled=false;
        say('Das Senden hat nicht geklappt. Bitte versuchen Sie es später erneut oder schreiben Sie uns über theshopmaker.ch.','err');
      });
  });
})();
