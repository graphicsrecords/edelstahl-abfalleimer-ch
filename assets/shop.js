/* Warenkorb und Bestellung auf Rechnung – Edelstahl-Abfalleimer.ch
   Preise und Lieferkonditionen gemäss The Shop Maker (CHF, exkl. 8,1 % MwSt.).
   Die Bestellung wird über den bestehenden Formular-Dienst an offerte@ gesendet. */
(function(){
  var MWST = 0.081;
  /* Modelle und Varianten gemäss Bestellformularen von The Shop Maker */
  var M = {
    halfmoon:{name:'HALFMOON', sub:'Outdoor · 110 Liter · Edelstahl 304', img:'assets/shop-halfmoon.webp',
      price:{ohne:1050, mit:1070},
      disc:function(n){ return n>=4 ? 0.10 : 0; },              /* 10 % ab 4 Stück (volle Euro-Palette) */
      ship:function(n){ return n>0 ? 95*Math.ceil(n/4) : 0; }},  /* CHF 95.– pro Palette à 4 Stück */
    fullmoon:{name:'FULLMOON', sub:'Indoor · 60 Liter · Edelstahl 304', img:'assets/shop-fullmoon.webp',
      price:{ohne:167.5, mit:172.5},
      disc:function(n){ return n>=4 ? 0.10 : 0; },              /* 10 % ab 4 Stück */
      ship:function(n){ return n>0 ? 95*Math.floor(n/15) + Math.min(25*(n%15), 95) : 0; }}
  };
  var ORDER = ['halfmoon:ohne','halfmoon:mit','fullmoon:ohne','fullmoon:mit'];
  var KEY = 'tsm-warenkorb-2';
  var cart = {};   /* { 'halfmoon:mit': Anzahl, … } */

  function load(){ try{ var s = JSON.parse(localStorage.getItem(KEY)||'{}'); if(s && typeof s==='object') cart = s; }catch(e){} }
  function save(){ try{ localStorage.setItem(KEY, JSON.stringify(cart)); }catch(e){} }
  function clampQ(v){ v = parseInt(v,10); if(!isFinite(v) || v<0) v = 0; return Math.min(v, 999); }
  function r05(x){ return Math.round(x*20)/20; }
  function chf(x){
    var n = Math.round(x*100)/100, s = n.toFixed(2).split('.'), i = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, "'");
    return 'CHF ' + i + '.' + (s[1]==='00' ? '–' : s[1]);
  }
  function label(key){ var k = key.split(':'); return M[k[0]].name + (k[1]==='mit' ? ' mit Aschenbecher' : ' ohne Aschenbecher'); }

  function calc(){
    var lines = [], sub = 0, disc = 0, ship = 0, pcs = 0, n = {halfmoon:0, fullmoon:0};
    ORDER.forEach(function(key){ var q = cart[key]||0; if(q) n[key.split(':')[0]] += q; });
    ORDER.forEach(function(key){
      var q = cart[key]||0; if(!q) return;
      var k = key.split(':'), m = M[k[0]], pr = m.price[k[1]], amount = q*pr, d = amount*m.disc(n[k[0]]);
      lines.push({key:key, m:m, var:k[1], q:q, price:pr, amount:amount, disc:d});
      sub += amount; disc += d; pcs += q;
    });
    Object.keys(M).forEach(function(id){ ship += M[id].ship(n[id]); });
    var net = sub - disc + ship, vat = r05(net*MWST);
    return {lines:lines, sub:sub, disc:disc, ship:ship, net:net, vat:vat, total:r05(net)+vat, pcs:pcs};
  }

  /* Produktkarten: Preis wechselt mit der Aschenbecher-Option */
  [].forEach.call(document.querySelectorAll('.sp[data-id]'), function(card){
    var id = card.getAttribute('data-id'), m = M[id], inp = card.querySelector('.qty input'),
        ash = card.querySelector('.sp-opt input'), amt = card.querySelector('.sp-amt'), msg = card.querySelector('.sp-added');
    function variant(){ return ash && ash.checked ? 'mit' : 'ohne'; }
    function showPrice(){ if(amt) amt.textContent = chf(m.price[variant()]); }
    if(ash) ash.addEventListener('change', showPrice);
    showPrice();
    card.querySelector('[data-dec]').addEventListener('click', function(){ inp.value = Math.max(1, clampQ(inp.value)-1); });
    card.querySelector('[data-inc]').addEventListener('click', function(){ inp.value = clampQ(inp.value)+1; });
    card.querySelector('[data-add]').addEventListener('click', function(){
      var q = Math.max(1, clampQ(inp.value)), key = id+':'+variant();
      cart[key] = Math.min(999, (cart[key]||0) + q); save(); render();
      msg.textContent = q + ' × ' + label(key) + ' im Warenkorb.';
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
        '<img src="'+l.m.img+'" alt="">' +
        '<div><b>'+l.m.name+'</b><small>'+(l.var==='mit'?'Mit Aschenbecher':'Ohne Aschenbecher')+' · '+l.m.sub+'<br>'+chf(l.price)+' pro Stück'+
        (l.disc ? '<br>Mengenrabatt 10 %' : '')+'</small>' +
        '<div class="cl-ctl"><span class="qty"><button type="button" aria-label="Weniger">−</button>' +
        '<input type="number" min="0" max="999" value="'+l.q+'" aria-label="Anzahl '+label(l.key)+'">' +
        '<button type="button" aria-label="Mehr">+</button></span>' +
        '<button type="button" class="cl-rm">Entfernen</button></div></div>' +
        '<div class="cl-sum">'+chf(l.amount)+'</div>';
      var b = li.querySelectorAll('.qty button'), i = li.querySelector('.qty input');
      function set(q){ q = clampQ(q); if(q===0) delete cart[l.key]; else cart[l.key] = q; save(); render(); }
      b[0].addEventListener('click', function(){ set(l.q-1); });
      b[1].addEventListener('click', function(){ set(l.q+1); });
      i.addEventListener('change', function(){ set(i.value); });
      li.querySelector('.cl-rm').addEventListener('click', function(){ set(0); });
      box.appendChild(li);
    });
    var has = c.lines.length > 0;
    empty.hidden = has; tot.hidden = !has; form.hidden = !has;
    if(badge) badge.textContent = c.pcs ? '('+c.pcs+')' : '';
    var hn = document.getElementById('hz-cart-n'); if(hn){ hn.textContent = c.pcs > 99 ? '99+' : String(c.pcs); hn.hidden = !c.pcs; }
    if(has){
      tot.innerHTML =
        '<tr><td>Zwischensumme</td><td>'+chf(c.sub)+'</td></tr>' +
        (c.disc ? '<tr class="disc"><td>Mengenrabatt 10 %</td><td>− '+chf(c.disc)+'</td></tr>' : '') +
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
      t.push(l.q+' × '+label(l.key)+'  à '+chf(l.price)+'  = '+chf(l.amount));
    });
    t.push('');
    t.push('Zwischensumme:      '+chf(c.sub));
    if(c.disc) t.push('Mengenrabatt 10 %:  − '+chf(c.disc));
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

/* Warenkorb-Link: Warenkorb-Sektion so scrollen, dass die Fusszeile «Alle Preise in CHF …» sichtbar ist */
(function(){
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a.hz-cart'); if(!a) return;
    var cart = document.querySelector('.cart'); if(!cart) return;
    e.preventDefault();
    var hdr = document.querySelector('header.hz');
    var hh = hdr ? hdr.getBoundingClientRect().height : 0;
    var vh = window.innerHeight;
    var r = cart.getBoundingClientRect();
    var top = window.scrollY + r.top, h = r.height;
    var padTop = hh + 16, padBot = 24, y;
    if(h + padTop + padBot <= vh){
      y = top - padTop - (vh - padTop - padBot - h)/2;
    } else {
      y = top + h - vh + padBot;
    }
    window.scrollTo({top: Math.max(0, y), behavior: 'smooth'});
    history.replaceState(null, '', '#cart-h');
  }, false);
})();

/* Botschaften neben «Bestellen»: wechseln langsam alle 9 Sekunden, Pause bei Mausberührung */
(function(){
  var box = document.querySelector('.shop-msgs'); if(!box) return;
  var items = box.querySelectorAll('.sm'); if(items.length < 2) return;
  try{ if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; }catch(e){}
  var i = 0, paused = false;
  box.addEventListener('mouseenter', function(){ paused = true; });
  box.addEventListener('mouseleave', function(){ paused = false; });
  setInterval(function(){
    if(paused || document.hidden) return;
    items[i].classList.remove('is-on'); i = (i+1) % items.length; items[i].classList.add('is-on');
  }, 9000);
})();
