/* Warenkorb und Bestellung auf Rechnung – Edelstahl-Abfalleimer.ch
   Preise und Lieferkonditionen gemäss The Shop Maker (CHF, exkl. 8,1 % MwSt.).
   Die Bestellung wird über den bestehenden Formular-Dienst an offerte@ gesendet. */
(function(){
  var MWST = 0.081;
  var P = {
    halfmoon:{name:'HALFMOON', sub:'Outdoor · 110 Liter · Edelstahl 304', price:1050, img:'assets/shop-halfmoon.webp',
      palette:4, ship:function(q){ return Math.ceil(q/4)*95; }},
    fullmoon:{name:'FULLMOON', sub:'Indoor · 60 Liter · Edelstahl 304', price:240, img:'assets/shop-fullmoon.webp',
      palette:15, ship:function(q){ return q<=3 ? q*25 : Math.ceil(q/15)*95; }}
  };
  var KEY = 'tsm-warenkorb';
  var cart = {};

  function load(){ try{ var s = JSON.parse(localStorage.getItem(KEY)||'{}'); if(s && typeof s==='object') cart = s; }catch(e){} }
  function save(){ try{ localStorage.setItem(KEY, JSON.stringify(cart)); }catch(e){} }
  function clampQ(v){ v = parseInt(v,10); if(!isFinite(v) || v<0) v = 0; return Math.min(v, 999); }
  function r05(x){ return Math.round(x*20)/20; }
  function chf(x){
    var n = r05(x), s = n.toFixed(2).split('.'), i = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, "'");
    return 'CHF ' + i + '.' + (s[1]==='00' ? '–' : s[1]);
  }

  function calc(){
    var lines = [], sub = 0, disc = 0, ship = 0, pcs = 0;
    Object.keys(P).forEach(function(id){
      var it = cart[id]; if(!it || !it.q) return;
      var p = P[id], q = it.q, amount = q*p.price;
      var full = Math.floor(q/p.palette), d = full*p.palette*p.price*0.10;
      var s = p.ship(q);
      lines.push({id:id, p:p, q:q, ash:!!it.ash, amount:amount, disc:d, ship:s, full:full});
      sub += amount; disc += d; ship += s; pcs += q;
    });
    var net = sub - disc + ship, vat = r05(net*MWST);
    return {lines:lines, sub:sub, disc:disc, ship:ship, net:net, vat:vat, total:r05(net)+vat, pcs:pcs};
  }

  /* Produktkarten */
  [].forEach.call(document.querySelectorAll('.sp[data-id]'), function(card){
    var id = card.getAttribute('data-id'), inp = card.querySelector('.qty input'),
        ash = card.querySelector('.sp-opt input'), msg = card.querySelector('.sp-added');
    card.querySelector('[data-dec]').addEventListener('click', function(){ inp.value = Math.max(1, clampQ(inp.value)-1); });
    card.querySelector('[data-inc]').addEventListener('click', function(){ inp.value = clampQ(inp.value)+1; });
    card.querySelector('[data-add]').addEventListener('click', function(){
      var q = Math.max(1, clampQ(inp.value));
      var it = cart[id] || {q:0, ash:false};
      it.q = Math.min(999, it.q + q); if(ash) it.ash = ash.checked;
      cart[id] = it; save(); render();
      msg.textContent = q + ' × ' + P[id].name + ' im Warenkorb.';
      setTimeout(function(){ msg.textContent=''; }, 3500);
    });
  });

  /* Warenkorb */
  var box = document.getElementById('cart-lines'), empty = document.getElementById('cart-empty'),
      tot = document.getElementById('cart-tot'), badge = document.getElementById('cart-count'),
      form = document.getElementById('bestell-form');

  function render(){
    var c = calc();
    box.innerHTML = '';
    c.lines.forEach(function(l){
      var li = document.createElement('li'); li.className = 'cl';
      li.innerHTML =
        '<img src="'+l.p.img+'" alt="">' +
        '<div><b>'+l.p.name+'</b><small>'+l.p.sub+'<br>'+chf(l.p.price)+' pro Stück'+(l.ash?' · mit Aschenbecher':'')+
        (l.full ? '<br>Palettenrabatt 10 % auf '+(l.full*l.p.palette)+' Stück' : '')+'</small>' +
        '<div class="cl-ctl"><span class="qty"><button type="button" aria-label="Weniger">−</button>' +
        '<input type="number" min="0" max="999" value="'+l.q+'" aria-label="Anzahl '+l.p.name+'">' +
        '<button type="button" aria-label="Mehr">+</button></span>' +
        '<button type="button" class="cl-rm">Entfernen</button></div></div>' +
        '<div class="cl-sum">'+chf(l.amount)+'</div>';
      var b = li.querySelectorAll('.qty button'), i = li.querySelector('.qty input');
      function set(q){ q = clampQ(q); if(q===0) delete cart[l.id]; else cart[l.id].q = q; save(); render(); }
      b[0].addEventListener('click', function(){ set(l.q-1); });
      b[1].addEventListener('click', function(){ set(l.q+1); });
      i.addEventListener('change', function(){ set(i.value); });
      li.querySelector('.cl-rm').addEventListener('click', function(){ set(0); });
      box.appendChild(li);
    });
    var has = c.lines.length > 0;
    empty.hidden = has; tot.hidden = !has; form.hidden = !has;
    if(badge) badge.textContent = c.pcs ? '('+c.pcs+')' : '';
    if(has){
      tot.innerHTML =
        '<tr><td>Zwischensumme</td><td>'+chf(c.sub)+'</td></tr>' +
        (c.disc ? '<tr class="disc"><td>Palettenrabatt 10 %</td><td>− '+chf(c.disc)+'</td></tr>' : '') +
        '<tr><td>Lieferung in der ganzen Schweiz</td><td>'+chf(c.ship)+'</td></tr>' +
        '<tr><td>Total exkl. MwSt.</td><td>'+chf(c.net)+'</td></tr>' +
        '<tr><td>MwSt. 8,1 %</td><td>'+chf(c.vat)+'</td></tr>' +
        '<tr class="grand"><td>Total inkl. MwSt.</td><td>'+chf(c.total)+'</td></tr>';
    }
    return c;
  }

  /* Bestellung absenden */
  var status = document.getElementById('of-status'), btn = document.getElementById('of-send');
  form.elements.t.value = String(Date.now());
  function say(m,cls){ status.textContent = m; status.className = 'of-status '+(cls||''); }
  function mark(el,bad){ var f = el.closest('.f'); if(f) f.classList.toggle('bad', bad); }

  form.addEventListener('submit', function(ev){
    ev.preventDefault();
    var c = calc(); if(!c.lines.length){ say('Ihr Warenkorb ist leer.','err'); return; }
    var ok = true, first = null;
    ['name','organisation','strasse','ort','email'].forEach(function(n){
      var el = form.elements[n], v = (el.value||'').trim(), bad = !v;
      if(n==='email') bad = !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
      mark(el,bad); if(bad){ ok=false; first = first||el; }
    });
    var cb = form.elements.datenschutz; mark(cb, !cb.checked); if(!cb.checked){ ok=false; first = first||cb; }
    if(!ok){ say('Bitte füllen Sie die markierten Felder aus.','err'); if(first) first.focus(); return; }

    var v = function(n){ return (form.elements[n].value||'').trim(); };
    var t = ['BESTELLUNG AUF RECHNUNG', ''];
    c.lines.forEach(function(l){
      t.push(l.q+' × '+l.p.name+(l.ash?' (mit Aschenbecher)':'')+'  à '+chf(l.p.price)+'  = '+chf(l.amount));
    });
    t.push('');
    t.push('Zwischensumme:      '+chf(c.sub));
    if(c.disc) t.push('Palettenrabatt 10%: − '+chf(c.disc));
    t.push('Lieferung:          '+chf(c.ship));
    t.push('Total exkl. MwSt.:  '+chf(c.net));
    t.push('MwSt. 8,1 %:        '+chf(c.vat));
    t.push('Total inkl. MwSt.:  '+chf(c.total));
    t.push('', 'LIEFERADRESSE', v('organisation'), v('name'), v('strasse'), v('ort'));
    if(v('rechnung')) t.push('', 'RECHNUNGSADRESSE (abweichend)', v('rechnung'));
    if(v('uid')) t.push('', 'UID: '+v('uid'));
    if(v('referenz')) t.push('Ihre Referenz: '+v('referenz'));
    if(v('bemerkung')) t.push('', 'BEMERKUNG', v('bemerkung'));
    t.push('', 'Zahlung: auf Rechnung, 30 Tage netto. AGB akzeptiert.');

    var fd = new FormData();
    fd.append('website', form.elements.website.value);
    fd.append('t', form.elements.t.value);
    fd.append('name', v('name'));
    fd.append('organisation', v('organisation'));
    fd.append('typ', v('typ'));
    fd.append('ort', v('ort'));
    fd.append('email', v('email'));
    fd.append('telefon', v('telefon'));
    fd.append('modell', 'Bestellung auf Rechnung');
    fd.append('menge', c.pcs + ' Stück');
    fd.append('nachricht', t.join('\n').slice(0,2000));
    fd.append('datenschutz', 'ja');

    btn.disabled = true; say('Ihre Bestellung wird gesendet …');
    fetch(form.getAttribute('action'), {method:'POST', body:fd, headers:{'Accept':'application/json'}})
      .then(function(r){ return r.json().catch(function(){return{};}).then(function(j){ return r.ok && j.ok; }); })
      .then(function(sent){
        if(!sent) throw new Error('send');
        cart = {}; save(); location.href = 'bestellung-danke.html';
      })
      .catch(function(){
        btn.disabled = false;
        say('Das Senden hat nicht geklappt. Bitte versuchen Sie es später erneut oder rufen Sie uns an: +41 55 462 23 00.','err');
      });
  });

  load(); render();
})();
