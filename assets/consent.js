/* Edelstahl-Abfalleimer.ch – Einwilligung und Messung
   Solange GA_ID und ADS_ID leer sind, setzt die Website keine Cookies, zeigt kein Banner
   und lädt keine Fremdskripte. Sobald eine ID eingetragen ist, erscheint das Banner und
   Google lädt erst nach Klick auf "Akzeptieren". */
(function(){
  var GA_ID='G-32HP0W311L';            // z. B. 'G-XXXXXXXXXX' (Google Analytics 4)
  var ADS_ID='AW-17816690458';           // Google Ads (Konto The Shop Maker)
  var ADS_LABEL='CPdbCLui39IdEJq-1K9C';        // Conversion-Label Offertanfrage (Offerte)
  var BUY_LABEL='AFHbCPmp99MbEJq-1K9C';        // Conversion-Label Kauf (Bestellung gesendet)
  var KEY='ea_consent_v1';
  var active=!!(GA_ID||ADS_ID);
  var show=function(sel,on){[].forEach.call(document.querySelectorAll(sel),function(e){if(on)e.removeAttribute('hidden');else e.setAttribute('hidden','')})};
  show('[data-consent-on]',active); show('[data-consent-off]',!active);
  if(!active) return;
  window.dataLayer=window.dataLayer||[];
  function gtag(){window.dataLayer.push(arguments)}
  window.gtag=gtag;
  gtag('consent','default',{ad_storage:'denied',analytics_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  function get(){try{return localStorage.getItem(KEY)}catch(e){return null}}
  function set(v){try{localStorage.setItem(KEY,v)}catch(e){}}
  function load(){
    if(window.__gl) return; window.__gl=1;
    gtag('consent','update',{ad_storage:'granted',analytics_storage:'granted',ad_user_data:'granted',ad_personalization:'granted'});
    var s=document.createElement('script'); s.async=true;
    s.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(GA_ID||ADS_ID);
    document.head.appendChild(s);
    gtag('js',new Date());
    if(GA_ID) gtag('config',GA_ID,{anonymize_ip:true});
    if(ADS_ID) gtag('config',ADS_ID);
    // Conversion: nur auf der Dankesseite nach dem Absenden des Offertformulars
    if(ADS_ID&&ADS_LABEL&&document.body&&document.body.hasAttribute('data-lead-conversion')&&!window.__conv){
      window.__conv=1; gtag('event','conversion',{send_to:ADS_ID+'/'+ADS_LABEL});
    }
    if(ADS_ID&&BUY_LABEL&&document.body&&document.body.hasAttribute('data-purchase-conversion')&&!window.__buy){
      window.__buy=1; gtag('event','conversion',{send_to:ADS_ID+'/'+BUY_LABEL,value:1.0,currency:'CHF'});
    }
  }
  function banner(){
    if(document.getElementById('ea-cb')) return;
    var st=document.createElement('style');
    st.textContent='#ea-cb{position:fixed;left:1rem;right:1rem;bottom:1rem;z-index:99;max-width:560px;margin:0 auto;background:#0a1730;color:#dfe6f5;border:1px solid rgba(255,255,255,.2);border-radius:10px;padding:1rem 1.2rem;box-shadow:0 12px 40px rgba(0,0,0,.45);font:400 .88rem/1.55 Inter,system-ui,sans-serif}#ea-cb a{color:#fff;text-decoration:underline}#ea-cb div{display:flex;gap:.6rem;margin-top:.8rem}#ea-cb button{flex:1;padding:.6rem 1rem;border-radius:6px;border:1px solid rgba(255,255,255,.35);background:transparent;color:#fff;font:inherit;font-weight:500;cursor:pointer}#ea-cb button.ok{background:#fff;color:#0a1730}';
    document.head.appendChild(st);
    var L=(document.documentElement.lang||'de').slice(0,2), T={
      de:['Cookies und Messung','Wir möchten mit Google Ads messen, ob unsere Werbung zu Offertanfragen führt, um sie zu verbessern. Das geschieht nur mit Ihrer Einwilligung. Details in der <a href="datenschutz.html">Datenschutzerklärung</a>.','Ablehnen','Akzeptieren'],
      en:['Cookies and measurement','With your consent, we would like to use Google Ads to measure whether our advertising leads to quote requests, so that we can improve it. Details in the <a href="datenschutz.html">privacy policy</a>.','Decline','Accept'],
      fr:['Cookies et mesure','Avec votre consentement, nous souhaitons mesurer avec Google Ads si notre publicité génère des demandes d’offre, afin de l’améliorer. Détails dans la <a href="datenschutz.html">déclaration de protection des données</a>.','Refuser','Accepter'],
      it:['Cookie e misurazione','Con il vostro consenso desideriamo misurare con Google Ads se la nostra pubblicità genera richieste d’offerta, per migliorarla. Dettagli nella <a href="datenschutz.html">dichiarazione sulla protezione dei dati</a>.','Rifiuta','Accetta']
    }, t=T[L]||T.de;
    var b=document.createElement('div'); b.id='ea-cb'; b.setAttribute('role','dialog'); b.setAttribute('aria-label',t[0]);
    b.innerHTML='<p style="margin:0">'+t[1]+'</p><div><button type="button" data-v="no">'+t[2]+'</button><button type="button" class="ok" data-v="yes">'+t[3]+'</button></div>';
    b.addEventListener('click',function(e){var v=e.target.getAttribute&&e.target.getAttribute('data-v'); if(!v) return; set(v); b.remove(); if(v==='yes') load();});
    document.body.appendChild(b);
  }
  document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-consent-open]')){e.preventDefault();try{localStorage.removeItem(KEY)}catch(x){} banner();}});
  var c=get();
  if(c==='yes') load(); else if(c!=='no') banner();
})();
