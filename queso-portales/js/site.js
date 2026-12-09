(function(){
  var P = window.PROMO;

  // WhatsApp CTAs
  var waURL = (P.whatsapp ? 'https://wa.me/' + P.whatsapp : 'https://wa.me/') + '?text=' + encodeURIComponent(P.mensaje);
  document.querySelectorAll('.js-wa').forEach(function(a){
    a.href = waURL; a.target = '_blank'; a.rel = 'noopener';
  });
  document.querySelectorAll('.js-bases').forEach(function(a){ a.href = P.bases; });

  // Dates
  var DAY = 864e5;
  var inicio = new Date(P.inicio), cierre = new Date(P.cierre);
  var anuncio = new Date(cierre.getTime() + P.diasAnuncio * DAY);
  var fmt = function(d, time){
    var o = { day:'numeric', month:'long', timeZone:'America/Mexico_City' };
    if (time) { o.hour = '2-digit'; o.minute = '2-digit'; }
    return d.toLocaleDateString('es-MX', o);
  };
  var short = function(d){ return d.toLocaleDateString('es-MX',{day:'numeric',month:'short',timeZone:'America/Mexico_City'}).replace('.',''); };
  var hm = function(d){ return d.toLocaleTimeString('es-MX',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'America/Mexico_City'}); };
  var map = { inicio: short(inicio) + ' · ' + hm(inicio), cierre: short(cierre) + ' · ' + hm(cierre), anuncio: short(anuncio) + ' · canal oficial' };
  document.querySelectorAll('[data-date]').forEach(function(el){
    var k = el.getAttribute('data-date'); if (map[k]) el.textContent = map[k];
  });

  // Top-bar countdown: before start → "inicia en", during → "cierra en", after → "anuncio en"
  var els = ['cdD','cdH','cdM','cdS'].map(function(id){ return document.getElementById(id); });
  var lbl = document.getElementById('cdLbl');
  var pad = function(n){ return String(n).padStart(2,'0'); };
  function tick(){
    var now = Date.now(), target = cierre, txt = 'La promo cierra en';
    if (now > cierre) { target = anuncio; txt = 'Ganadores en'; }
    if (lbl && lbl.textContent !== txt) lbl.textContent = txt;
    var t = Math.max(0, target - now);
    var v = [Math.floor(t/DAY), Math.floor(t/36e5)%24, Math.floor(t/6e4)%60, Math.floor(t/1e3)%60];
    els.forEach(function(e,i){ e.textContent = i === 0 ? String(v[0]).padStart(2,'0') : pad(v[i]); });
  }
  tick(); setInterval(tick, 1000);

  // Official WhatsApp number, shown everywhere it matters
  var waTxt = P.whatsappDisplay || 'Número por confirmar';
  document.querySelectorAll('.js-wa-num').forEach(function(el){ el.textContent = waTxt; });

  // Store list + map
  var list = document.getElementById('storeList'), empty = document.getElementById('empty');
  var mapObj = null, markers = [];
  if (window.L) {
    mapObj = L.map('map', { scrollWheelZoom:false, zoomControl:true }).setView([22.6,-101.5], 5);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(mapObj);
    var icon = L.divIcon({ className:'qp-pin', html:'<div class="pin"><img src="img/sams.webp" alt=""></div>', iconSize:[46,56], iconAnchor:[23,56], popupAnchor:[0,-52] });
    P.tiendas.forEach(function(s){
      var m = L.marker([s.lat, s.lng], { icon: icon }).addTo(mapObj)
        .bindPopup('<b>Sam\'s Club · ' + s.ciudad + '</b><br>' + s.nota);
      markers.push(m);
    });
    mapObj.fitBounds(L.latLngBounds(P.tiendas.map(function(s){ return [s.lat, s.lng]; })).pad(0.35));
  }
  function render(q){
    q = (q || '').trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
    list.innerHTML = ''; var n = 0;
    P.tiendas.forEach(function(s, i){
      var hay = (s.ciudad + ' ' + s.estado).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
      if (q && hay.indexOf(q) < 0) return;
      n++;
      var li = document.createElement('li'); li.className = 'store';
      var dir = 'https://www.google.com/maps/search/' + encodeURIComponent("Sam's Club " + s.ciudad);
      li.innerHTML = '<img class="st-logo" src="img/sams.webp" alt="" width="40" height="40"><div class="st-txt"><h3>Sam\'s Club · ' + s.ciudad + '</h3><p>' + s.estado + ', México · ' + s.nota + '</p></div>' +
        '<a class="pill pill-green" target="_blank" rel="noopener" href="' + dir + '">Cómo llegar</a>';
      li.addEventListener('click', function(e){
        if (e.target.closest('a')) return;
        document.querySelectorAll('.store.on').forEach(function(x){ x.classList.remove('on'); });
        li.classList.add('on');
        if (mapObj) { mapObj.flyTo([s.lat, s.lng], 11, { duration: .8 }); markers[i].openPopup(); }
      });
      list.appendChild(li);
    });
    empty.hidden = n > 0;
  }
  render('');
  document.getElementById('q').addEventListener('input', function(e){ render(e.target.value); });

  // Reveal on scroll
  var rv = document.querySelectorAll('.card, .timeline li, .store-list, .map-wrap');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function(el){ el.classList.add('rv'); io.observe(el); });
  }

  // FAQ: one open at a time
  document.querySelectorAll('.acc details').forEach(function(d){
    d.addEventListener('toggle', function(){
      if (d.open) document.querySelectorAll('.acc details').forEach(function(o){ if (o !== d) o.open = false; });
    });
  });
})();
