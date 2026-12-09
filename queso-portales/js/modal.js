/* CTA flow: 1) find your Sam's Club  2) name / email / phone  3) confirmation → WhatsApp */
(function(){
  var P = window.PROMO, $ = function(id){ return document.getElementById(id); };
  var modal = $('modal'), steps = modal.querySelectorAll('.m-step'), form = $('mForm');
  var state = { step: 1, club: null, lead: null }, map = null, marks = [], lastFocus = null;
  try { state.lead = JSON.parse(localStorage.getItem('qp_lead') || 'null'); } catch(e){}
  var norm = function(t){ return (t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,''); };

  function waLink(){
    var msg = P.mensaje.replace('{nombre}', state.lead ? state.lead.nombre : '').replace('{club}', state.club ? '(' + state.club.ciudad + ')' : '');
    return (P.whatsapp ? 'https://wa.me/' + P.whatsapp : 'https://wa.me/') + '?text=' + encodeURIComponent(msg.replace(/\s+/g,' '));
  }
  function err(msg){ var e = $('mErr'); e.textContent = msg || ''; e.hidden = !msg; }

  function go(n){
    state.step = n; err('');
    steps.forEach(function(s){ s.hidden = +s.dataset.step !== n; });
    $('mStepLbl').textContent = 'Paso ' + n + ' de 3';
    $('mBar').style.width = (n / 3 * 100) + '%';
    $('mBack').hidden = n === 1;
    $('mNext').hidden = n === 3; $('mWa').hidden = n !== 3;
    $('mNext').textContent = n === 2 ? 'Registrarme →' : 'Continuar →';
    if (n === 1) { initMap(); setTimeout(function(){ $('mq').focus(); }, 60); }
    if (n === 2) {
      if (state.lead) { form.nombre.value = state.lead.nombre; form.email.value = state.lead.email; form.tel.value = state.lead.tel; form.acepto.checked = true; }
      setTimeout(function(){ form.nombre.focus(); }, 60);
    }
    if (n === 3) {
      $('mHola').textContent = '¡Listo, ' + state.lead.nombre.split(' ')[0] + '!';
      $('mClub').textContent = "Sam's Club · " + state.club.ciudad;
      $('mWa').href = waLink();
      startRedirect();
    } else stopRedirect();
    modal.querySelector('.m-box').scrollTop = 0;
  }

  var rTimer = null;
  function stopRedirect(){ if (rTimer) { clearInterval(rTimer); rTimer = null; } }
  function startRedirect(){
    stopRedirect(); var n = 4, el = $('mCount');
    el.textContent = n;
    rTimer = setInterval(function(){
      n--; el.textContent = Math.max(n, 0);
      if (n <= 0) { stopRedirect(); window.location.href = waLink(); }
    }, 1000);
  }

  function renderList(q){
    var list = $('mList'), n = 0; q = norm(q).trim(); list.innerHTML = '';
    P.tiendas.forEach(function(s, i){
      if (q && norm(s.ciudad + ' ' + s.estado).indexOf(q) < 0) return; n++;
      var li = document.createElement('li');
      var on = state.club === s;
      li.innerHTML = '<button type="button" role="radio" aria-checked="' + on + '" class="m-opt' + (on ? ' on' : '') + '">' +
        '<img class="st-logo" src="img/sams.webp" alt="" width="36" height="36"><span class="m-opt-t"><b>Sam\'s Club · ' + s.ciudad + '</b><small>' + s.estado + ' · ' + s.nota + '</small></span><i aria-hidden="true"></i></button>';
      li.firstChild.addEventListener('click', function(){
        state.club = s; err(''); renderList($('mq').value);
        if (map) { map.flyTo([s.lat, s.lng], 10, { duration: .7 }); marks[i].openPopup(); }
      });
      list.appendChild(li);
    });
    if (!n) list.innerHTML = '<li class="m-empty">No encontramos esa ciudad. Revisa la lista completa en las bases.</li>';
  }

  function initMap(){
    renderList($('mq').value);
    if (map) { setTimeout(function(){ map.invalidateSize(); }, 260); return; }
    if (!window.L) return;
    map = L.map('mMap', { scrollWheelZoom:false, attributionControl:true });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom:19, attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map);
    var icon = L.divIcon({ className:'qp-pin', html:'<div class="pin"><img src="img/sams.webp" alt=""></div>', iconSize:[46,56], iconAnchor:[23,56], popupAnchor:[0,-52] });
    var b = L.latLngBounds(P.tiendas.map(function(s){ return [s.lat, s.lng]; })).pad(0.35);
    P.tiendas.forEach(function(s){
      var m = L.marker([s.lat, s.lng], { icon: icon }).addTo(map).bindPopup('<b>Sam\'s Club · ' + s.ciudad + '</b><br>' + s.nota);
      m.on('click', function(){ state.club = s; err(''); renderList($('mq').value); });
      marks.push(m);
    });
    map.fitBounds(b);
    setTimeout(function(){ map.invalidateSize(); map.fitBounds(b); }, 280);
  }

  function next(){
    if (state.step === 1) {
      if (!state.club) return err('Elige tu Sam\'s Club para continuar.');
      return go(2);
    }
    if (state.step === 2) {
      var nombre = form.nombre.value.trim(), email = form.email.value.trim(), tel = form.tel.value.replace(/\D/g,'');
      if (nombre.length < 3) return err('Escribe tu nombre completo.'), form.nombre.focus();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return err('Revisa tu correo electrónico.'), form.email.focus();
      if (tel.length < 10) return err('Escribe tu celular a 10 dígitos.'), form.tel.focus();
      if (!form.acepto.checked) return err('Acepta las bases del sorteo para continuar.');
      state.lead = { nombre: nombre, email: email, tel: tel, club: state.club.ciudad, fecha: new Date().toISOString(), origen: 'landing-sorteo-ps5' };
      try { localStorage.setItem('qp_lead', JSON.stringify(state.lead)); } catch(e){}
      if (P.leadWebhook) fetch(P.leadWebhook, { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify(state.lead) }).catch(function(){});
      return go(3);
    }
  }

  function open(e){
    if (e) e.preventDefault();
    lastFocus = document.activeElement; modal.hidden = false; document.body.classList.add('m-open');
    requestAnimationFrame(function(){ modal.classList.add('in'); });
    go(1);
  }
  function close(){
    stopRedirect();
    modal.classList.remove('in'); document.body.classList.remove('m-open');
    setTimeout(function(){ modal.hidden = true; }, 220);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  $('mWa').addEventListener('click', function(e){ e.preventDefault(); stopRedirect(); window.location.href = waLink(); });
  document.querySelectorAll('.js-wa').forEach(function(a){
    a.href = '#participar'; a.removeAttribute('target'); a.removeAttribute('rel');
    a.addEventListener('click', open);
  });
  document.querySelectorAll('.js-bases').forEach(function(a){ a.href = P.bases; });
  modal.querySelectorAll('[data-close]').forEach(function(b){ b.addEventListener('click', close); });
  $('mNext').addEventListener('click', next);
  $('mBack').addEventListener('click', function(){ stopRedirect(); go(state.step - 1); });
  form.addEventListener('submit', function(e){ e.preventDefault(); next(); });
  form.addEventListener('keydown', function(e){ if (e.key === 'Enter' && e.target.type !== 'checkbox') { e.preventDefault(); next(); } });
  $('mq').addEventListener('input', function(e){ renderList(e.target.value); });
  $('mq').addEventListener('keydown', function(e){
    if (e.key === 'Enter') { e.preventDefault(); var first = $('mList').querySelector('.m-opt'); if (first) first.click(); }
  });
  document.addEventListener('keydown', function(e){
    if (modal.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') { // focus trap
      var f = [].filter.call(modal.querySelectorAll('button, a[href], input'), function(x){ return x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length-1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length-1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  if (location.hash === '#participar') open();
})();
