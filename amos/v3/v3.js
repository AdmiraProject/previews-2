/* Amos Sweets v3 preview: interactions + motion */
(function () {
  'use strict';
  var d = document, w = window, html = d.documentElement;
  var RM = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var isDesk = function () { return w.innerWidth >= 960; };
  var ease = {
    p2o: function (t) { return 1 - Math.pow(1 - t, 3); },
    p2io: function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  };
  function tween(dur, fn, ef, done) {
    var t0 = performance.now(); ef = ef || ease.p2o;
    (function f(now) { var t = Math.min(1, (now - t0) / dur); fn(ef(t)); if (t < 1) requestAnimationFrame(f); else if (done) done(); })(t0);
  }

  /* ---------- HD guard: never upscale cover images ---------- */
  function hd(img) {
    var fit = getComputedStyle(img).objectFit; if (fit !== 'cover') return;
    var r = img.getBoundingClientRect(); if (!r.width || !img.naturalWidth) return;
    var s = Math.max(r.width / img.naturalWidth, r.height / img.naturalHeight);
    if (s > 1.02) { img.style.objectFit = 'contain'; img.classList.add('is-small'); }
  }
  function hdAll() { $$('main img, .nl img').forEach(function (i) { if (i.complete) hd(i); else i.addEventListener('load', function () { hd(i); }, { once: true }); }); }

  /* ---------- header: mega menus ---------- */
  var hdr = $('[data-header]');
  var openMM = null, mmTimer;
  function setMM(id) {
    if (openMM === id) return;
    $$('[data-mm-panel]').forEach(function (p) { p.classList.toggle('is-open', p.getAttribute('data-mm-panel') === id); });
    $$('[data-mm-trigger]').forEach(function (t) { t.setAttribute('aria-expanded', t.getAttribute('data-mm-trigger') === id ? 'true' : 'false'); });
    openMM = id;
  }
  $$('[data-mm]').forEach(function (it) {
    var id = it.getAttribute('data-mm');
    it.addEventListener('mouseenter', function () { if (isDesk()) { clearTimeout(mmTimer); setMM(id); } });
    $('[data-mm-trigger]', it).addEventListener('click', function (e) { if (!isDesk()) return; e.preventDefault(); setMM(openMM === id ? null : id); });
  });
  if (hdr) {
    hdr.addEventListener('mouseleave', function () { mmTimer = setTimeout(function () { setMM(null); }, 120); });
    hdr.addEventListener('mouseenter', function () { clearTimeout(mmTimer); });
    $$('[data-mm-panel]').forEach(function (p) { p.addEventListener('mouseenter', function () { clearTimeout(mmTimer); }); });
  }
  d.addEventListener('click', function (e) { if (openMM && !e.target.closest('[data-header]')) setMM(null); });

  /* ---------- mobile nav ---------- */
  var mt = $('[data-mnav-toggle]'), mnav = $('[data-mnav]');
  if (mt) mt.addEventListener('click', function () {
    var on = !html.classList.contains('is-mnav');
    html.classList.toggle('is-mnav', on); mt.setAttribute('aria-expanded', on); mnav.setAttribute('aria-hidden', !on);
    d.body.classList.toggle('lock', on);
  });
  function slideToggle(box, open, dur) {
    var h0 = box.offsetHeight; box.style.height = 'auto'; var h1 = open ? box.scrollHeight : 0; box.style.height = h0 + 'px';
    if (RM) { box.style.height = open ? 'auto' : '0px'; return; }
    requestAnimationFrame(function () {
      box.style.transition = 'height ' + (dur || 300) + 'ms cubic-bezier(.4,0,.2,1)'; box.style.height = h1 + 'px';
      setTimeout(function () { if (open) box.style.height = 'auto'; }, (dur || 300) + 20);
    });
  }
  $$('[data-macc]').forEach(function (a) {
    var b = $('.macc__b', a), t = $('.macc__t', a);
    t.addEventListener('click', function () { var on = !a.classList.contains('is-open'); a.classList.toggle('is-open', on); t.setAttribute('aria-expanded', on); slideToggle(b, on); });
  });
  w.addEventListener('resize', function () { if (isDesk() && html.classList.contains('is-mnav')) mt.click(); });

  /* ---------- tickers ---------- */
  function ticker(tr) {
    var speed = tr.closest('.tick--retail') ? 56 : 50;
    var orig = Array.prototype.slice.call(tr.children);
    var setW = tr.scrollWidth || 1, reps = Math.max(1, Math.ceil(3000 / setW));
    for (var i = 1; i < reps; i++) orig.forEach(function (n) { var c = n.cloneNode(true); c.setAttribute('aria-hidden', 'true'); tr.appendChild(c); });
    Array.prototype.slice.call(tr.children).forEach(function (n) { var c = n.cloneNode(true); c.setAttribute('aria-hidden', 'true'); tr.appendChild(c); });
    tr.style.setProperty('--dur', (tr.scrollWidth / 2 / speed).toFixed(2) + 's');
    if (RM) tr.style.animation = 'none';
  }
  $$('[data-ticker]').forEach(ticker);

  /* ---------- generic slider (swiper-like, 300ms) ---------- */
  function slider(vp) {
    var track = $('[data-track]', vp); if (!track) return;
    var sec = vp.closest('section') || vp.parentNode;
    var prev = $('[data-prev]', sec), next = $('[data-next]', sec);
    var loop = vp.hasAttribute('data-loop');
    var orig = Array.prototype.slice.call(track.children), n = orig.length, idx = 0;
    if (loop && n > 1) {
      orig.forEach(function (s) { var c = s.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.setAttribute('inert', ''); track.appendChild(c); });
      orig.slice().reverse().forEach(function (s) { var c = s.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.setAttribute('inert', ''); track.insertBefore(c, track.firstChild); });
      idx = n;
    }
    function gap() { return parseFloat(getComputedStyle(track).columnGap) || 0; }
    function step() { var s = track.children[0]; return s ? s.getBoundingClientRect().width + gap() : 0; }
    function maxIdx() { if (loop) return Infinity; var st = step(); if (!st) return 0; var vis = Math.floor((vp.clientWidth + gap() + 1) / st); return Math.max(0, n - vis); }
    function apply(anim, extra) {
      track.style.transition = anim ? '' : 'none';
      track.style.transform = 'translate3d(' + (-idx * step() + (extra || 0)) + 'px,0,0)';
      if (!anim) { void track.offsetWidth; track.style.transition = ''; }
      if (!loop) { if (prev) prev.disabled = idx <= 0; if (next) next.disabled = idx >= maxIdx(); }
    }
    function go(i) {
      if (loop) { idx = i; apply(true); }
      else { idx = Math.max(0, Math.min(maxIdx(), i)); apply(true); }
      vp.dispatchEvent(new CustomEvent('slide', { detail: idx }));
    }
    track.addEventListener('transitionend', function (e) {
      if (e.target !== track || !loop) return;
      if (idx >= 2 * n) { idx -= n; apply(false); } else if (idx < n) { idx += n; apply(false); }
    });
    if (prev) prev.addEventListener('click', function () { go(idx - 1); });
    if (next) next.addEventListener('click', function () { go(idx + 1); });
    // drag / swipe
    var sx = 0, sy = 0, dx = 0, drag = false, moved = false, axis = null;
    track.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 || e.target.closest('button,input,select,video')) return;
      drag = true; moved = false; axis = null; sx = e.clientX; sy = e.clientY; dx = 0;
    });
    w.addEventListener('pointermove', function (e) {
      if (!drag) return; dx = e.clientX - sx; var dy = e.clientY - sy;
      if (!axis && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (axis !== 'x') return; moved = true; e.preventDefault(); apply(false, dx);
    }, { passive: false });
    w.addEventListener('pointerup', function () {
      if (!drag) return; drag = false;
      if (!moved) return;
      var st = step() || 1, k = Math.abs(dx) > 40 ? Math.max(1, Math.round(Math.abs(dx) / st)) : 0;
      go(idx + (dx < 0 ? k : -k));
    });
    track.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    track.addEventListener('dragstart', function (e) { e.preventDefault(); });
    w.addEventListener('resize', function () { apply(false); });
    apply(false);
    vp._go = go;
  }
  $$('[data-slider]').forEach(slider);

  /* ---------- floating icons: rise + fade on enter ---------- */
  if ('IntersectionObserver' in w && !RM) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (!en.isIntersecting) return; io.unobserve(en.target);
        var ic = $$('.fl', en.target), st = ic.length > 5 ? .15 : .3;
        ic.forEach(function (f, i) { f.style.setProperty('--d', (i * st) + 's'); f.classList.add('in'); });
      });
    }, { threshold: 0 });
    $$('[data-reveal-icons]').forEach(function (s) { io.observe(s); });
  } else $$('.fl').forEach(function (f) { f.classList.add('in'); });

  /* ---------- section reveals ---------- */
  var RV = '.pcar__head,.pcar__vp,.sl-arrows,.cmp__head,.cmp__row,.cmp__note,.story__box,.journey__head,.journey__vp,.press__head,.press__i,.faq .acc,.wtb__in>*,.tile,.bcard,.rgrid .rcard,.prev__head,.prev__grid .rcard,.cband__grid>*,.arched,.fcols__l,.fcols__r,.fcard,.inout__t,.rbox__in,.tcard,.rte>*,.amore__t,.col__grid>.pcard-wrap,.blog__t,.rfil';
  if ('IntersectionObserver' in w && !RM) {
    var vh = w.innerHeight;
    var io2 = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io2.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$(RV).forEach(function (el) {
      if (el.getBoundingClientRect().top < vh) return;
      var sib = el.parentNode ? Array.prototype.indexOf.call(el.parentNode.children, el) : 0;
      el.style.setProperty('--rd', Math.min(sib % 4, 3) * 0.08 + 's');
      el.classList.add('rv'); io2.observe(el);
    });
  }

  /* ---------- FAQ accordions (0.3s Power2.inOut) ---------- */
  $$('[data-acc]').forEach(function (det) {
    var sum = $('summary', det);
    sum.addEventListener('click', function (e) {
      e.preventDefault();
      if (det.classList.contains('is-opening') || det.classList.contains('is-closing')) return;
      var open = !det.open, h0 = det.offsetHeight;
      if (open) {
        $$('[data-acc][open]', det.parentNode).forEach(function (o) { if (o !== det) $('summary', o).click(); });
        det.open = true; var h1 = det.offsetHeight; det.style.height = h0 + 'px'; det.classList.add('is-opening');
        if (RM) { det.style.height = ''; det.classList.remove('is-opening'); return; }
        tween(300, function (t) { det.style.height = (h0 + (h1 - h0) * t) + 'px'; }, ease.p2io, function () { det.style.height = ''; det.classList.remove('is-opening'); });
      } else {
        var hs = sum.offsetHeight + 2; det.classList.add('is-closing');
        if (RM) { det.open = false; det.classList.remove('is-closing'); return; }
        tween(300, function (t) { det.style.height = (h0 + (hs - h0) * t) + 'px'; }, ease.p2io, function () { det.open = false; det.style.height = ''; det.classList.remove('is-closing'); });
      }
    });
  });

  /* ---------- Discover More arc ---------- */
  var arcWrap = $('[data-arc]');
  if (arcWrap) (function () {
    var ul = $('ul', arcWrap), base = Array.prototype.slice.call(ul.children), items = [], cnt = 0, stepA = 0, R = 0;
    var cur = 0, target = 0, dragOff = 0, last = performance.now();
    function build() {
      var vw = w.innerWidth, g = vw >= 960 ? 8 : 25;
      stepA = 2 * Math.asin((g / 2) / (80 - g / 2)) * 180 / Math.PI;
      cnt = Math.round(360 / (1.15 * stepA));
      ul.innerHTML = ''; items = [];
      for (var i = 0; i < cnt; i++) { var c = base[i % base.length].cloneNode(true); if (i >= base.length) c.setAttribute('aria-hidden', 'true'); ul.appendChild(c); items.push(c); }
      arcWrap.style.setProperty('--g2', (g * vw / 100) + 'px');
      arcWrap.style.setProperty('--r2', (0.8 * vw) + 'px');
      R = 0.8 * vw;
    }
    function render() {
      var rot = cur + dragOff, sp = 360 / cnt;
      for (var i = 0; i < cnt; i++) {
        var a = ((i * sp + rot) % 360 + 540) % 360 - 180;
        items[i].style.transform = 'rotate(' + a.toFixed(3) + 'deg)';
        items[i].style.visibility = Math.abs(a) > 70 ? 'hidden' : '';
      }
    }
    function scrollTarget() {
      var r = arcWrap.parentNode.getBoundingClientRect(), vh = w.innerHeight;
      var p = (vh - r.top) / (vh + r.height); p = Math.max(0, Math.min(1, p)); return p * 40;
    }
    function loop(now) {
      var dt = Math.min(64, now - last); last = now;
      target = scrollTarget();
      cur += (target - cur) * (1 - Math.exp(-dt / 330)); // ~1s catch-up, like scrub:1
      render(); requestAnimationFrame(loop);
    }
    build(); cur = target = scrollTarget(); render();
    if (!RM) requestAnimationFrame(loop);
    var rt; w.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { build(); render(); }, 200); });
    function spin(delta) { var s = dragOff; tween(900, function (t) { dragOff = s + delta * t; if (RM) render(); }, ease.p2o); }
    $('[data-arc-prev]').addEventListener('click', function () { spin(4 * 360 / cnt); });
    $('[data-arc-next]').addEventListener('click', function () { spin(-4 * 360 / cnt); });
    var dragging = false, px = 0, pt = 0, v = 0, movedA = 0;
    arcWrap.addEventListener('pointerdown', function (e) { if (e.button !== 0) return; dragging = true; px = e.clientX; pt = performance.now(); v = 0; movedA = 0; arcWrap.classList.add('is-drag'); });
    w.addEventListener('pointermove', function (e) {
      if (!dragging) return; var dx = e.clientX - px, now = performance.now(), da = dx / R * 180 / Math.PI;
      dragOff += da; movedA += Math.abs(dx); v = da / Math.max(1, now - pt); px = e.clientX; pt = now; if (RM) render();
    });
    w.addEventListener('pointerup', function () {
      if (!dragging) return; dragging = false; arcWrap.classList.remove('is-drag');
      var v0 = v * 16, s = { v: v0 };
      tween(1500, function (t) { var vv = v0 * (1 - t); dragOff += vv; if (RM) render(); }, ease.p2o);
    });
    arcWrap.addEventListener('click', function (e) { if (movedA > 5) { e.preventDefault(); movedA = 0; } }, true);
  })();

  /* ---------- UGC: autoplay muted loops in view + lightbox ---------- */
  var vids = $$('.ugc__v');
  if ('IntersectionObserver' in w) {
    var vio = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting) { if (!v.src) v.src = v.getAttribute('data-src'); if (!RM) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } }
        else if (!v.paused) v.pause();
      });
    }, { threshold: .35 });
    vids.forEach(function (v) { vio.observe(v); });
  }
  var lb = $('[data-lb]'), lbv = $('[data-lb-v]'), lastFocus;
  d.addEventListener('click', function (e) {
    var b = e.target.closest('[data-ugc]'); if (!b || !lb) return;
    lastFocus = b; lbv.poster = b.getAttribute('data-ugc-poster'); lbv.src = b.getAttribute('data-ugc');
    lbv.muted = b.getAttribute('data-ugc-sound') !== '1'; lbv.loop = true;
    lb.hidden = false; d.body.classList.add('lock'); var p = lbv.play(); if (p && p.catch) p.catch(function () { lbv.muted = true; lbv.play(); });
    $('.lb__x', lb).focus();
  });
  function closeLB() { if (!lb || lb.hidden) return; lbv.pause(); lbv.removeAttribute('src'); lbv.load(); lb.hidden = true; if (!html.classList.contains('is-drw')) d.body.classList.remove('lock'); if (lastFocus) lastFocus.focus(); }
  $$('[data-lb-close]').forEach(function (x) { x.addEventListener('click', closeLB); });

  /* ---------- cart drawer ---------- */
  var drw = $('[data-drw]'), bd = $('[data-drw-bd]');
  var TINT = { 'Peelerz': '#f7c600', 'TastySounds': '#7b3fe4', '4D Gummy': '#ff5a36', 'Shakitz': '#36c26b', 'MeloMochi': '#2e9e6a' };
  function vt(t) { if (!t) return ''; var s = String(t).replace(/ - /g, ' · ').replace(/\s*\(/g, ' (').replace(/\+/g, ', ');
    return s.replace(/\b(BOX|BAG|PACK)(es|ES|s|S)?\b/gi, function (m, a, b) { a = a.charAt(0) + a.slice(1).toLowerCase(); return a + (b ? (a === 'Box' ? 'es' : 's') : ''); }); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function renderCart(det) {
    if (!drw || !w.AmosCart) return;
    var C = w.AmosCart, items = det ? det.items : C.items(), sub = det ? det.subtotal : C.subtotal();
    var ul = $('[data-drw-items]', drw);
    ul.innerHTML = items.map(function (it) {
      return '<li class="drw__it" style="--c:' + (TINT[it.line] || '#d8e1e1') + '"><img src="' + C.root + esc(it.img) + '" alt="" width="72" height="72">' +
        '<div><p class="drw__nm">' + esc(it.name) + '</p><p class="drw__vr">' + esc([vt(it.variant), it.size].filter(Boolean).join(' · ')) + '</p>' +
        '<div class="drw__q"><button type="button" data-q="-1" data-id="' + it.id + '" aria-label="Decrease quantity">&minus;</button><span>' + it.qty + '</span><button type="button" data-q="1" data-id="' + it.id + '" aria-label="Increase quantity">+</button></div></div>' +
        '<div class="drw__pr">' + C.money(it.price * it.qty) + (it.compare && it.compare > it.price ? '<s>' + C.money(it.compare * it.qty) + '</s>' : '') + '<button class="drw__rm" type="button" data-rm="' + it.id + '">Remove</button></div></li>';
    }).join('');
    drw.classList.toggle('has-items', items.length > 0);
    var left = Math.max(0, C.FREE_SHIP - sub), pct = Math.min(100, sub / C.FREE_SHIP * 100);
    $('[data-drw-shipt]', drw).innerHTML = !items.length ? 'Start adding candies!' : left > 0 ? 'You\'re <b>' + C.money(left) + '</b> away from free shipping' : 'You unlocked <b>free shipping</b>!';
    $('[data-drw-bar]', drw).style.width = pct + '%';
  }
  var drwFocus;
  function openDrw() {
    if (!drw) return; drwFocus = d.activeElement; html.classList.add('is-drw'); drw.setAttribute('aria-hidden', 'false');
    d.body.classList.add('lock'); setTimeout(function () { $('[data-drw-close]', drw).focus(); }, 50);
    if (html.classList.contains('is-mnav')) mt.click();
  }
  function closeDrw() { if (!html.classList.contains('is-drw')) return; html.classList.remove('is-drw'); drw.setAttribute('aria-hidden', 'true'); if (lb.hidden) d.body.classList.remove('lock'); if (drwFocus && drwFocus.focus) drwFocus.focus(); }
  w.addEventListener('amos:cart', function (e) {
    renderCart(e.detail);
    if (e.detail.added) $$('[data-cart-count]').forEach(function (c) { c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); });
  });
  w.addEventListener('amos:open-cart', openDrw);
  $$('[data-open-cart]').forEach(function (b) { b.addEventListener('click', openDrw); });
  if (bd) bd.addEventListener('click', closeDrw);
  if (drw) {
    $('[data-drw-close]', drw).addEventListener('click', closeDrw);
    drw.addEventListener('click', function (e) {
      var q = e.target.closest('[data-q]'), r = e.target.closest('[data-rm]');
      if (q) { var id = q.getAttribute('data-id'), it = w.AmosCart.items().filter(function (x) { return String(x.id) === id; })[0]; if (it) w.AmosCart.set(id, it.qty + parseInt(q.getAttribute('data-q'), 10)); }
      if (r) w.AmosCart.remove(r.getAttribute('data-rm'));
    });
    drw.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var f = $$('a[href],button:not([disabled]),input', drw).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return; var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && d.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && d.activeElement === z) { e.preventDefault(); a.focus(); }
    });
  }
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeLB(); closeDrw(); setMM(null); if (html.classList.contains('is-mnav')) mt.click(); } });
  if (w.AmosCart) renderCart();
  // Add-to-cart button feedback
  d.addEventListener('click', function (e) {
    var b = e.target.closest('[data-add-to-cart]'); if (!b) return;
    var t = b.textContent; if (b._t) return; b._t = t; b.classList.add('is-added'); b.textContent = 'Added!';
    setTimeout(function () { b.textContent = b._t; b._t = null; b.classList.remove('is-added'); }, 1200);
  });

  /* ---------- newsletter ---------- */
  $$('[data-nl]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var i = $('input', f);
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(i.value)) { i.classList.add('is-bad'); i.focus(); return; }
      i.classList.remove('is-bad'); f.hidden = true; var ok = $('[data-nl-ok]', f.parentNode); if (ok) ok.hidden = false;
    });
  });

  /* ---------- collection pagination ---------- */
  var cg = $('[data-col-grid]');
  if (cg) (function () {
    var per = 16, cards = Array.prototype.slice.call(cg.children), pages = Math.ceil(cards.length / per), pg = $('[data-pager]');
    function show(p, scroll) {
      cards.forEach(function (c, i) { c.hidden = Math.floor(i / per) !== p - 1; });
      if (pg) $$('a', pg).forEach(function (a) { if (+a.getAttribute('data-p') === p) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      if (scroll) { cg.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); }
      cards.forEach(function (c) { if (!c.hidden && c.classList.contains('rv')) c.classList.add('in'); });
    }
    if (pg && pages > 1) {
      pg.innerHTML = Array.from({ length: pages }, function (_, i) { return '<a href="#page-' + (i + 1) + '" data-p="' + (i + 1) + '">' + (i + 1) + '</a>'; }).join('');
      pg.addEventListener('click', function (e) { var a = e.target.closest('a'); if (!a) return; e.preventDefault(); history.replaceState(null, '', a.getAttribute('href')); show(+a.getAttribute('data-p'), true); });
    }
    var m = /page-(\d+)/.exec(location.hash); show(m ? Math.min(pages, +m[1]) : 1, false);
  })();

  /* ---------- reviews page: filter + load more ---------- */
  var rg = $('[data-rgrid]');
  if (rg) (function () {
    var cards = Array.prototype.slice.call(rg.children), more = $('[data-rmore]'), line = 'all', shown = 12;
    function upd() {
      var list = cards.filter(function (c) { return line === 'all' || c.getAttribute('data-line') === line; });
      cards.forEach(function (c) { c.hidden = true; });
      list.forEach(function (c, i) { c.hidden = i >= shown; if (!c.hidden) c.classList.add('in'); });
      if (more) more.hidden = list.length <= shown;
      var cnt = $('[data-rcount]'); if (cnt) cnt.textContent = list.length;
    }
    $$('[data-rfil]').forEach(function (b) {
      b.addEventListener('click', function () { $$('[data-rfil]').forEach(function (x) { x.classList.toggle('selected', x === b); x.setAttribute('aria-pressed', x === b); }); line = b.getAttribute('data-rfil'); shown = 12; upd(); });
    });
    if (more) more.addEventListener('click', function () { shown += 12; upd(); });
    upd();
  })();

  /* ---------- PDP ---------- */
  var pdp = $('[data-pdp]');
  if (pdp) (function () {
    var gm = $('[data-gal]'), ths = $$('[data-th]');
    if (gm) {
      var gvp = gm; gvp.addEventListener('slide', function (e) { ths.forEach(function (t, i) { t.setAttribute('aria-current', i === e.detail ? 'true' : 'false'); if (i === e.detail) t.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }); });
      ths.forEach(function (t, i) { t.addEventListener('click', function () { gvp._go(i); }); });
    }
    // variants
    var price = $('[data-price]'), comp = $('[data-compare]'), badge = $('[data-badge]'), sp = $('[data-sprice]');
    var sel = $('[data-variant-selected]');
    $$('[data-vid]').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('[data-vid]').forEach(function (x) { x.classList.toggle('selected', x === b); x.setAttribute('aria-checked', x === b); });
        var vid = b.getAttribute('data-vid'), p = +b.getAttribute('data-p'), c = +b.getAttribute('data-c');
        if (sel) sel.value = vid;
        $$('[data-add-to-cart]', d).forEach(function (a) { if (a.hasAttribute('data-pdp-atc')) a.setAttribute('data-variant', vid); });
        var money = function (x) { return '$' + x.toFixed(2); };
        if (price) price.textContent = money(p);
        if (comp) { comp.textContent = c > p ? money(c) : ''; comp.hidden = !(c > p); }
        if (badge) { var off = c > p ? Math.round(100 * (1 - p / c)) : 0; badge.textContent = 'Save ' + off + '%'; badge.hidden = !off; }
        if (sp) sp.innerHTML = money(p) + (c > p ? '<s>' + money(c) + '</s>' : '');
      });
    });
    // qty
    var qi = $('#qty');
    $$('[data-qty]').forEach(function (b) { b.addEventListener('click', function () { qi.value = Math.max(1, Math.min(99, (parseInt(qi.value, 10) || 1) + parseInt(b.getAttribute('data-qty'), 10))); }); });
    // accordions (slide toggle 300ms)
    $$('[data-pacc]').forEach(function (a) {
      var t = $('.pacc__t', a), b = $('.pacc__b', a);
      if (a.classList.contains('is-open')) b.style.height = 'auto';
      t.addEventListener('click', function () { var on = !a.classList.contains('is-open'); a.classList.toggle('is-open', on); t.setAttribute('aria-expanded', on); slideToggle(b, on); });
    });
    // sticky buy bar
    var bar = $('[data-sbar]'), hero = $('[data-pdp-hero]'), foot = $('.ftr');
    if (bar && hero && 'IntersectionObserver' in w) {
      var heroOut = false, footIn = false;
      var upd = function () { var on = heroOut && !footIn; bar.classList.toggle('is-on', on); bar.setAttribute('aria-hidden', !on); };
      new IntersectionObserver(function (e) { heroOut = !e[0].isIntersecting && e[0].boundingClientRect.top < 0; upd(); }).observe($('[data-pdp-info]') || hero);
      new IntersectionObserver(function (e) { footIn = e[0].isIntersecting; upd(); }).observe(foot);
    }
  })();

  /* ---------- count-up (about) ---------- */
  $$('[data-count]').forEach(function (el) {
    var to = parseFloat(el.getAttribute('data-count')), suf = el.getAttribute('data-suffix') || '';
    if (RM || !('IntersectionObserver' in w)) { el.textContent = to + suf; return; }
    el.textContent = '0' + suf;
    var o = new IntersectionObserver(function (e) { if (!e[0].isIntersecting) return; o.disconnect(); tween(3000, function (t) { el.textContent = Math.round(to * t) + suf; }, function (t) { return 1 - Math.pow(2, -10 * t); }); });
    o.observe(el);
  });

  hdAll(); w.addEventListener('load', hdAll);
})();
