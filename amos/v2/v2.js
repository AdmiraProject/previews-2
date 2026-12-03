/* Amos Sweets preview v2 — UI behaviors (header, mega menu, sliders, marquees, quick add, cart drawer, PDP, UGC, reviews, reveals). */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var root = document.body.getAttribute('data-root') || '';
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isMobile = function () { return window.innerWidth < 750; };
  var money = function (x) { return '$' + Number(x).toFixed(2); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var LINKS = window.V2_LINKS || { product: 'products/__H__.html' };
  var plink = function (h) { return LINKS.product.replace('__H__', h); };

  /* ---------- scroll lock for overlays ---------- */
  var locks = 0;
  function lock(on) { locks = Math.max(0, locks + (on ? 1 : -1)); document.documentElement.style.overflow = locks ? 'hidden' : ''; }

  /* ---------- marquees (px/s measured on benchmark) ---------- */
  function initMarquees() {
    $$('[data-marquee]').forEach(function (t) {
      if (!t.__cloned) { t.innerHTML += t.innerHTML; t.__cloned = true; $$('img', t).forEach(function (i, k) { if (k >= t.children.length / 2) i.alt = ''; }); }
      var speed = parseFloat(t.getAttribute('data-marquee')) || 20;
      var half = t.scrollWidth / 2;
      t.style.setProperty('--mq-shift', (-half) + 'px');
      t.style.setProperty('--mq-dur', (half / speed).toFixed(2) + 's');
    });
  }

  /* ---------- header: mega dropdowns ---------- */
  var hdr = $('#hdr'), overlay = $('[data-dd-overlay]'), openDD = null, ddTimer;
  function setDD(name) {
    if (openDD === name) return;
    openDD = name;
    $$('[data-dd]').forEach(function (b) { b.setAttribute('aria-expanded', b.getAttribute('data-dd') === name ? 'true' : 'false'); });
    $$('[data-dd-panel]').forEach(function (p) { var on = p.getAttribute('data-dd-panel') === name; p.classList.toggle('is-open', on); p.setAttribute('aria-hidden', on ? 'false' : 'true'); });
    if (overlay) overlay.classList.toggle('is-open', !!name);
  }
  $$('[data-dd]').forEach(function (b) {
    var name = b.getAttribute('data-dd');
    b.addEventListener('click', function () { setDD(openDD === name ? null : name); });
    b.addEventListener('mouseenter', function () { if (isMobile()) return; clearTimeout(ddTimer); ddTimer = setTimeout(function () { setDD(name); }, 60); });
  });
  $$('.nav__list > li > a').forEach(function (a) { a.addEventListener('mouseenter', function () { clearTimeout(ddTimer); setDD(null); }); });
  if (hdr) hdr.addEventListener('mouseleave', function () { clearTimeout(ddTimer); ddTimer = setTimeout(function () { setDD(null); }, 120); });
  if (hdr) hdr.addEventListener('mouseenter', function () { clearTimeout(ddTimer); });
  if (overlay) { overlay.addEventListener('click', function () { setDD(null); }); overlay.addEventListener('mouseenter', function () { clearTimeout(ddTimer); ddTimer = setTimeout(function () { setDD(null); }, 150); }); }
  // dropdown card rows
  $$('.dd__cards').forEach(function (c) {
    var tr = $('[data-row]', c), prev = $('[data-row-prev]', c), next = $('[data-row-next]', c), dots = $$('.dd__dots i', c);
    function upd() {
      var max = tr.scrollWidth - tr.clientWidth - 2;
      prev.classList.toggle('is-on', tr.scrollLeft > 2); next.classList.toggle('is-on', tr.scrollLeft < max);
      if (dots.length) { dots[0].classList.toggle('is-on', tr.scrollLeft < max / 2 || max <= 0); dots[1].classList.toggle('is-on', tr.scrollLeft >= max / 2 && max > 0); }
    }
    prev.addEventListener('click', function () { tr.scrollBy({ left: -235, behavior: 'smooth' }); });
    next.addEventListener('click', function () { tr.scrollBy({ left: 235, behavior: 'smooth' }); });
    tr.addEventListener('scroll', upd, { passive: true }); upd();
  });

  /* ---------- mobile menu ---------- */
  var burger = $('[data-burger]'), mm = $('[data-mm]');
  function setMM(on) {
    if (!mm) return;
    mm.classList.toggle('is-open', on); mm.setAttribute('aria-hidden', on ? 'false' : 'true');
    burger.setAttribute('aria-expanded', on ? 'true' : 'false'); burger.setAttribute('aria-label', on ? 'Close menu' : 'Open menu');
    if (!on) mm.classList.remove('is-sub');
    lock(on);
  }
  if (burger) burger.addEventListener('click', function () { setMM(!mm.classList.contains('is-open')); });
  var sub = $('[data-mm-sub]'), back = $('[data-mm-back]');
  if (sub) sub.addEventListener('click', function () { mm.classList.add('is-sub'); });
  if (back) back.addEventListener('click', function () { mm.classList.remove('is-sub'); });

  /* ---------- generic scroll sliders ---------- */
  function initSlider(sl) {
    var tr = $('[data-sl-track]', sl); if (!tr) return;
    var prev = $('[data-sl-prev]', sl), next = $('[data-sl-next]', sl), dotsEl = $('[data-sl-dots]', sl);
    var slides = $$('.sl__slide', tr);
    function step() { var s = slides[0]; if (!s) return tr.clientWidth; var g = parseFloat(getComputedStyle(tr).columnGap) || 0; return s.getBoundingClientRect().width + g; }
    function pages() { var st = step(); var vis = Math.max(1, Math.round((tr.clientWidth + 1) / st)); return Math.max(1, slides.length - vis + 1); }
    function buildDots() {
      if (!dotsEl) return; var n = pages(); dotsEl.innerHTML = '';
      if (n <= 1) return;
      for (var i = 0; i < n; i++) dotsEl.appendChild(document.createElement('i'));
    }
    function upd() {
      var max = tr.scrollWidth - tr.clientWidth - 2;
      if (prev) prev.disabled = tr.scrollLeft <= 2;
      if (next) next.disabled = tr.scrollLeft >= max;
      if (dotsEl) { var i = Math.round(tr.scrollLeft / step()); $$('i', dotsEl).forEach(function (d, k) { d.classList.toggle('is-on', k === i); }); }
    }
    if (prev) prev.addEventListener('click', function () { tr.scrollBy({ left: -step(), behavior: RM ? 'auto' : 'smooth' }); });
    if (next) next.addEventListener('click', function () { tr.scrollBy({ left: step(), behavior: RM ? 'auto' : 'smooth' }); });
    tr.addEventListener('scroll', function () { window.requestAnimationFrame(upd); }, { passive: true });
    window.addEventListener('resize', function () { buildDots(); upd(); });
    buildDots(); upd();
    dragScroll(tr);
  }
  function dragScroll(el) {
    var down = false, sx = 0, sl = 0, moved = false;
    el.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button !== 0) return; down = true; moved = false; sx = e.clientX; sl = el.scrollLeft; el.style.scrollSnapType = 'none'; el.style.scrollBehavior = 'auto'; });
    window.addEventListener('pointermove', function (e) { if (!down) return; var dx = e.clientX - sx; if (Math.abs(dx) > 4) moved = true; el.scrollLeft = sl - dx; });
    window.addEventListener('pointerup', function () { if (!down) return; down = false; el.style.scrollSnapType = ''; el.style.scrollBehavior = ''; });
    el.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  }
  $$('[data-slider]').forEach(initSlider);
  $$('[data-drag]').forEach(dragScroll);

  /* ---------- product card image galleries ---------- */
  $$('.pc__media').forEach(function (m) {
    var row = $('[data-pc-row]', m), p = $('[data-pc-prev]', m), n = $('[data-pc-next]', m);
    if (!row || !p) return;
    function upd() { var max = row.scrollWidth - row.clientWidth - 2; p.classList.toggle('is-dis', row.scrollLeft <= 2); n.classList.toggle('is-dis', row.scrollLeft >= max); }
    p.addEventListener('click', function (e) { e.preventDefault(); row.scrollBy({ left: -row.clientWidth, behavior: 'smooth' }); });
    n.addEventListener('click', function (e) { e.preventDefault(); var max = row.scrollWidth - row.clientWidth - 2; row.scrollBy({ left: row.scrollLeft >= max ? -row.scrollWidth : row.clientWidth, behavior: 'smooth' }); });
    row.addEventListener('scroll', upd, { passive: true }); upd();
  });

  /* ---------- featured collection tabs (cross-fade .2s) ---------- */
  $$('.fc').forEach(function (fc) {
    $$('.fc__tab', fc).forEach(function (t) {
      t.addEventListener('click', function () {
        var id = t.getAttribute('data-tab');
        $$('.fc__tab', fc).forEach(function (x) { var on = x === t; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', on ? 'true' : 'false'); });
        $$('.fc__panel', fc).forEach(function (p) { p.classList.toggle('is-on', p.getAttribute('data-panel') === id); });
        var panel = $('[data-panel="' + id + '"]', fc); var tr = panel && $('[data-sl-track]', panel); if (tr) tr.dispatchEvent(new Event('scroll'));
      });
    });
  });

  /* ---------- spotlight benefit tiles ---------- */
  var bens = $$('.psh__b');
  bens.forEach(function (b, i) {
    b.addEventListener('click', function () { bens.forEach(function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-checked', on ? 'true' : 'false'); }); });
    b.addEventListener('keydown', function (e) { var k = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0; if (!k) return; e.preventDefault(); var nb = bens[(i + k + bens.length) % bens.length]; nb.focus(); nb.click(); });
  });

  /* ---------- testimonial slider: loop, autoplay 5s, 1000ms slide ---------- */
  $$('[data-ts]').forEach(function (vp) {
    var tr = $('[data-ts-track]', vp); var orig = $$('.ts__slide', tr); var n = orig.length; if (n < 2) return;
    var first = orig[0].cloneNode(true), last = orig[n - 1].cloneNode(true);
    first.setAttribute('aria-hidden', 'true'); last.setAttribute('aria-hidden', 'true');
    tr.appendChild(first); tr.insertBefore(last, orig[0]);
    var i = 1, timer, busy = false;
    function w() { return vp.clientWidth + 10; }
    function go(k, anim) {
      i = k; tr.style.transition = anim && !RM ? 'transform 1000ms ease' : 'none';
      tr.style.transform = 'translate3d(' + (-i * w()) + 'px,0,0)';
      if (anim) busy = true;
    }
    tr.addEventListener('transitionend', function () { busy = false; if (i >= n + 1) go(1, false); if (i <= 0) go(n, false); });
    function play() { stop(); timer = setInterval(function () { if (!busy && !document.hidden) go(i + 1, true); }, 5000); }
    function stop() { clearInterval(timer); }
    go(1, false); play();
    window.addEventListener('resize', function () { go(i, false); });
    vp.addEventListener('mouseenter', stop); vp.addEventListener('mouseleave', play);
    var sx = null, dx = 0;
    vp.addEventListener('pointerdown', function (e) { if (busy) return; sx = e.clientX; dx = 0; stop(); tr.style.transition = 'none'; });
    vp.addEventListener('pointermove', function (e) { if (sx === null) return; dx = e.clientX - sx; tr.style.transform = 'translate3d(' + (-i * w() + dx) + 'px,0,0)'; });
    function end() { if (sx === null) return; sx = null; if (Math.abs(dx) > 60) go(i + (dx < 0 ? 1 : -1), true); else go(i, true); play(); }
    vp.addEventListener('pointerup', end); vp.addEventListener('pointerleave', end); vp.addEventListener('pointercancel', end);
  });

  /* ---------- footer photo strip: step 1 tile / 2s when it overflows ---------- */
  $$('[data-strip]').forEach(function (tr) {
    var cells = $$('.strip__cell', tr); var n = cells.length; var k = 0;
    cells.slice(0, 3).forEach(function (c) { var cl = c.cloneNode(true); cl.setAttribute('aria-hidden', 'true'); $$('img', cl).forEach(function (im) { im.alt = ''; }); tr.appendChild(cl); });
    setInterval(function () {
      if (!isMobile() || RM || document.hidden) { if (k) { k = 0; tr.style.transition = 'none'; tr.style.transform = ''; } return; }
      k++; tr.style.transition = 'transform .3s ease'; tr.style.transform = 'translate3d(' + (-k * cells[0].getBoundingClientRect().width) + 'px,0,0)';
      if (k >= n) setTimeout(function () { k = 0; tr.style.transition = 'none'; tr.style.transform = 'translate3d(0,0,0)'; }, 320);
    }, 2000);
  });

  /* ---------- UGC videos: muted autoplay in view, lightbox with sound ---------- */
  var vids = $$('[data-ugc] video');
  if ('IntersectionObserver' in window) {
    var vio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        v.__in = e.isIntersecting;
        if (e.isIntersecting) { if (!v.src) { v.src = v.getAttribute('data-src'); v.preload = 'auto'; } var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); v.parentNode.classList.add('is-playing'); }
        else if (!v.paused) { v.pause(); }
      });
    }, { threshold: 0.35 });
    vids.forEach(function (v) { vio.observe(v); });
  }
  var lb = $('[data-lb]'), lbv = $('[data-lb-video]'), lbShop = $('[data-lb-shop]');
  function openLB(card) {
    lbv.src = card.getAttribute('data-sound'); lbv.muted = false; lbv.currentTime = 0;
    var shop = card.getAttribute('data-shop'); if (shop) { lbShop.href = shop; lbShop.hidden = false; } else lbShop.hidden = true;
    lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false'); lock(true);
    vids.forEach(function (v) { v.pause(); });
    var pr = lbv.play(); if (pr && pr.catch) pr.catch(function () { lbv.muted = true; lbv.play(); });
    $('[data-lb-close].lb__x', lb).focus();
  }
  function closeLB() { if (!lb.classList.contains('is-open')) return; lbv.pause(); lbv.removeAttribute('src'); lbv.load(); lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true'); lock(false); vids.forEach(function (v) { if (v.__in) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } }); }
  $$('[data-ugc]').forEach(function (c) { c.addEventListener('click', function () { openLB(c); }); });
  $$('[data-lb-close]').forEach(function (b) { b.addEventListener('click', closeLB); });

  /* ---------- quick add sheet ---------- */
  var qa = $('[data-qa]'), qaBody = $('[data-qa-body]');
  var CANDY = '<svg width="34" height="22" viewBox="0 0 34 22"><path d="M8 11L1 4.5v13L8 11zm18 0l7-6.5v13L26 11z" fill="#AB38D7"/><rect x="7" y="3" width="20" height="16" rx="8" fill="#E97CE7" stroke="#000" stroke-width="1.6"/><path d="M12 4.5l-2 13M18 3.5l-3 15M24 5l-2 12" stroke="#fff" stroke-width="2" opacity=".85"/></svg>';
  function vsplit(t) { t = String(t); var a = t.indexOf(' - ') > -1 ? t.split(' - ') : t.indexOf(' (') > -1 ? t.replace(')', '').split(' (') : [t], k = -1; for (var i = 0; i < a.length; i++) if (/^\d/.test(a[i])) { k = i; break; } if (k < 0) k = 0; var rest = a.filter(function (_, j) { return j !== k; }); return [a[k], rest.join(' · ')]; }
  function openQA(h) {
    var p = window.AMOS_P && AMOS_P[h]; if (!p) return;
    var vs = p.v; var SO = window.V2_SO || []; var so = function (x) { return SO.indexOf(String(x.id)) > -1; }; var sel = 0; while (sel < vs.length - 1 && so(vs[sel])) sel++;
    function render() {
      var v = vs[sel];
      var opts = vs.map(function (x, k) {
        var parts = (window.V2_VL && V2_VL[x.id]) ? V2_VL[x.id].split('|') : vsplit(x.t);
        var save = x.c && x.c > x.p ? '<span class="qa__tab' + (k === 0 ? ' qa__tab--p' : '') + '">Save ' + money(x.c - x.p) + '</span>' : '';
        return '<button type="button" class="qa__opt' + (k === sel ? ' is-on' : '') + '" data-k="' + k + '" role="radio" aria-checked="' + (k === sel) + '"' + (so(x) ? ' disabled' : '') + '>' + (so(x) ? '' : save) +
          '<span class="qa__opt-t">' + esc(parts[0]) + '</span>' + (parts[1] ? '<span class="qa__opt-s">' + esc(parts[1]) + '</span>' : '') +
          '<span class="qa__opt-p">' + (so(x) ? 'Sold out' : money(x.p)) + (!so(x) && x.c && x.c > x.p ? ' <s style="opacity:.6;font-weight:400">' + money(x.c) + '</s>' : '') + '</span></button>';
      }).join('');
      qaBody.innerHTML =
        '<h2 class="qa__h">Choose size</h2>' +
        '<p class="qa__ship">✓ Free shipping on orders over $30 ' + CANDY + '</p>' +
        '<div class="qa__prod"><img src="' + root + esc(p.img) + '" alt=""><div><p class="qa__pn">' + esc(p.n) + '</p><p class="qa__pl">' + esc(p.l) + (p.s ? ' · ' + esc(p.s) : '') + '</p></div></div>' +
        '<p class="qa__lg">Your size:</p><div class="qa__opts' + (vs.length === 2 ? ' qa__opts--2' : '') + '" role="radiogroup" aria-label="Size">' + opts + '</div>' +
        '<div class="qa__buy"><button type="button" class="qa__atc" data-qa-add>Add to cart <i></i> ' + money(v.p) + ' USD</button>' +
        '<p class="qa__ship">✓ Free shipping on orders over $30 ' + CANDY + '</p>' +
        '<a class="qa__more" href="' + plink(h) + '">View full details</a></div>';
      $$('.qa__opt', qaBody).forEach(function (b) { b.addEventListener('click', function () { sel = +b.getAttribute('data-k'); render(); }); });
      $('[data-qa-add]', qaBody).addEventListener('click', function () { AmosCart.add(h, vs[sel].id, 1); closeQA(true); });
    }
    render();
    qa.classList.remove('is-closing'); qa.classList.add('is-open'); qa.setAttribute('aria-hidden', 'false'); lock(true);
    setTimeout(function () { var b = $('.qa__opt.is-on', qaBody) || $('.qa__x', qa); b && b.focus(); }, 60);
  }
  function closeQA(thenCart) {
    if (!qa.classList.contains('is-open')) return;
    qa.classList.add('is-closing');
    setTimeout(function () { qa.classList.remove('is-open', 'is-closing'); qa.setAttribute('aria-hidden', 'true'); lock(false); if (thenCart) AmosCart.open(); }, 125);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-qa-open]'); if (b) { e.preventDefault(); openQA(b.getAttribute('data-qa-open')); }
  });
  $$('[data-qa-close]').forEach(function (b) { b.addEventListener('click', function () { closeQA(false); }); });

  /* ---------- cart drawer ---------- */
  var cd = $('[data-cd]'), cdItems = $('[data-cd-items]'), delayOpen = false;
  var TRASH = '<svg width="16" height="18" viewBox="0 0 16 18" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M1 4h14M6 4V2h4v2M3 4l1 13h8l1-13M6.5 8v6M9.5 8v6"/></svg>';
  function renderCart(d) {
    d = d || { items: AmosCart.items(), count: AmosCart.count(), subtotal: AmosCart.subtotal() };
    cd.classList.toggle('is-empty', !d.count);
    var left = Math.max(0, AmosCart.FREE_SHIP - d.subtotal);
    $('[data-cd-ship-t]').innerHTML = left > 0 ? "You're <b>" + money(left) + '</b> away from free shipping' : "You've unlocked <b>free shipping!</b>";
    $('[data-cd-fill]').style.width = Math.min(100, (d.subtotal / AmosCart.FREE_SHIP) * 100) + '%';
    cdItems.innerHTML = d.items.map(function (it) {
      var save = it.compare && it.compare > it.price ? '<s>' + money(it.compare) + '</s><span class="cdi__save">Save ' + Math.round(100 * (1 - it.price / it.compare)) + '%</span>' : '';
      return '<div class="cdi" data-id="' + it.id + '"><a class="cdi__img" href="' + plink(it.handle) + '"><img src="' + root + esc(it.img) + '" alt=""></a>' +
        '<div><a class="cdi__t" href="' + plink(it.handle) + '">' + esc(it.name) + '</a><p class="cdi__v">' + esc((window.V2_VL && V2_VL[it.id] && it.variant) ? V2_VL[it.id].split('|').filter(Boolean).join(' · ') : (it.variant || it.size || it.line)) + '</p>' +
        '<p class="cdi__pr">' + money(it.price) + save + '</p>' +
        '<div class="cdi__qty"><button type="button" data-q="-1" aria-label="Decrease">−</button><span>' + it.qty + '</span><button type="button" data-q="1" aria-label="Increase">+</button></div></div>' +
        '<button type="button" class="cdi__rm" data-rm aria-label="Remove ' + esc(it.name) + '">' + TRASH + '</button></div>';
    }).join('');
  }
  function openCD() {
    renderCart(); cd.classList.remove('is-closing'); if (!cd.classList.contains('is-open')) { cd.classList.add('is-open'); lock(true); }
    cd.setAttribute('aria-hidden', 'false'); setTimeout(function () { var x = $('.cd__x', cd); x && x.focus(); }, 60);
  }
  function closeCD() {
    if (!cd.classList.contains('is-open')) return; cd.classList.add('is-closing');
    setTimeout(function () { cd.classList.remove('is-open', 'is-closing'); cd.setAttribute('aria-hidden', 'true'); lock(false); }, 125);
  }
  window.addEventListener('amos:cart', function (e) { renderCart(e.detail); });
  window.addEventListener('amos:open-cart', function () {
    if (delayOpen) { delayOpen = false; var atc = $('[data-atc]'); setTimeout(function () { if (atc) { atc.classList.remove('is-loading'); atc.classList.add('is-added'); } }, 380); setTimeout(openCD, 700); setTimeout(function () { if (atc) atc.classList.remove('is-added'); }, 1900); return; }
    openCD();
  });
  $$('[data-open-cart]').forEach(function (b) { b.addEventListener('click', openCD); });
  $$('[data-cd-close]').forEach(function (b) { b.addEventListener('click', closeCD); });
  cdItems.addEventListener('click', function (e) {
    var row = e.target.closest('.cdi'); if (!row) return; var id = row.getAttribute('data-id');
    var it = AmosCart.items().filter(function (x) { return String(x.id) === id; })[0]; if (!it) return;
    if (e.target.closest('[data-rm]')) { row.classList.add('is-removing'); setTimeout(function () { AmosCart.remove(id); }, 240); return; }
    var q = e.target.closest('[data-q]'); if (q) { var nq = it.qty + parseInt(q.getAttribute('data-q'), 10); if (nq <= 0) { row.classList.add('is-removing'); setTimeout(function () { AmosCart.set(id, 0); }, 240); } else AmosCart.set(id, nq); }
  });

  /* ---------- PDP ---------- */
  var pdp = $('[data-pdp]');
  if (pdp) {
    var gal = $('[data-gal]', pdp), gtr = $('[data-gal-track]', pdp), slides = $$('.bb__slide', gtr), gi = 0;
    var thumbs = $$('[data-gal-go]', pdp), dots = $$('.bb__dots i', pdp), ttr = $('[data-gal-thumbs-track]', pdp);
    function goG(k) {
      gi = (k + slides.length) % slides.length; gtr.style.transform = 'translate3d(' + (-gi * 100) + '%,0,0)';
      thumbs.forEach(function (t, j) { t.classList.toggle('is-on', j === gi); });
      dots.forEach(function (d, j) { d.classList.toggle('is-on', j === gi); });
      var th = thumbs[gi]; if (th && ttr) { var l = th.offsetLeft, r = l + th.offsetWidth; if (l < ttr.scrollLeft || r > ttr.scrollLeft + ttr.clientWidth) ttr.scrollTo({ left: Math.max(0, l - 168), behavior: 'smooth' }); }
    }
    thumbs.forEach(function (t) { t.addEventListener('click', function () { goG(+t.getAttribute('data-gal-go')); }); });
    $$('[data-gal-prev]', pdp).forEach(function (b) { b.addEventListener('click', function () { goG(gi - 1); }); });
    $$('[data-gal-next]', pdp).forEach(function (b) { b.addEventListener('click', function () { goG(gi + 1); }); });
    var gx = null;
    gal.addEventListener('pointerdown', function (e) { gx = e.clientX; });
    gal.addEventListener('pointerup', function (e) { if (gx === null) return; var dx = e.clientX - gx; gx = null; if (Math.abs(dx) > 40) goG(gi + (dx < 0 ? 1 : -1)); });
    gal.addEventListener('dragstart', function (e) { e.preventDefault(); });

    var hidden = $('[data-variant-selected]', pdp), packs = $$('.bb__pack', pdp);
    var pNow = $('[data-p-now]', pdp), pWas = $('[data-p-was]', pdp), pOff = $('[data-p-off]', pdp), atcPrice = $('[data-atc-price]', pdp), vLabel = $('[data-v-label]', pdp);
    packs.forEach(function (b) {
      b.addEventListener('click', function () {
        packs.forEach(function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-checked', on ? 'true' : 'false'); });
        hidden.value = b.getAttribute('data-v');
        var pr = parseFloat(b.getAttribute('data-vp')), c = parseFloat(b.getAttribute('data-vc'));
        pNow.textContent = money(pr); if (atcPrice) atcPrice.textContent = money(pr * (parseInt($('#qty').value, 10) || 1));
        if (vLabel) vLabel.textContent = b.getAttribute('data-vt');
        if (c && c > pr) { pWas.textContent = money(c); pWas.hidden = false; pOff.textContent = 'Save ' + Math.round(100 * (1 - pr / c)) + '%'; pOff.hidden = false; }
        else { pWas.hidden = true; pOff.hidden = true; }
      });
    });
    var qty = $('#qty', pdp);
    function curPrice() { var on = $('.bb__pack.is-on', pdp); return on ? parseFloat(on.getAttribute('data-vp')) : parseFloat(pNow.textContent.replace('$', '')); }
    function setQty(n) { n = Math.max(1, Math.min(99, n || 1)); qty.value = n; if (atcPrice) atcPrice.textContent = money(curPrice() * n); }
    $$('[data-qty]', pdp).forEach(function (b) { b.addEventListener('click', function () { setQty((parseInt(qty.value, 10) || 1) + parseInt(b.getAttribute('data-qty'), 10)); }); });
    qty.addEventListener('change', function () { setQty(parseInt(qty.value, 10)); });
    var atc = $('[data-atc]', pdp);
    if (atc) atc.addEventListener('click', function () { if (atc.disabled) return; delayOpen = !RM; atc.classList.add('is-loading'); });
  }

  /* ---------- reviews widget ---------- */
  $$('.rv').forEach(function (rv) {
    var list = $('[data-rv-list]', rv); if (!list) return;
    var items = $$('.rvi', list), per = parseInt(list.getAttribute('data-per'), 10) || 8, shown = per;
    var more = $('[data-rv-more]', rv), none = $('[data-rv-none]', rv);
    var st = { sort: 'new', rating: 0, q: '', ver: false, kind: 'product' };
    var hasTabs = !!$('[data-rv-tab]', rv);
    function apply() {
      var arr = items.slice();
      arr.sort(function (a, b) {
        if (st.sort === 'hi' || st.sort === 'lo') { var d = (+b.getAttribute('data-rating')) - (+a.getAttribute('data-rating')); if (d) return st.sort === 'hi' ? d : -d; }
        var da = a.getAttribute('data-date'), db = b.getAttribute('data-date');
        return st.sort === 'old' ? (da < db ? -1 : 1) : (da < db ? 1 : -1);
      });
      arr.forEach(function (el) { list.appendChild(el); });
      var vis = arr.filter(function (el) {
        if (st.rating && +el.getAttribute('data-rating') !== st.rating) return false;
        if (st.ver && el.getAttribute('data-verified') !== '1') return false;
        if (st.q && el.textContent.toLowerCase().indexOf(st.q) < 0) return false;
        if (hasTabs && st.kind === 'store' && el.getAttribute('data-rating') < 4) return false;
        return true;
      });
      arr.forEach(function (el) { el.classList.add('is-hidden'); });
      vis.slice(0, shown).forEach(function (el) { el.classList.remove('is-hidden'); });
      more.hidden = vis.length <= shown; none.hidden = vis.length > 0;
    }
    more.addEventListener('click', function () { shown += per; apply(); });
    var s = $('[data-rv-sort]', rv); s.addEventListener('change', function () { st.sort = s.value; shown = per; apply(); });
    var r = $('[data-rv-rating]', rv); r.addEventListener('change', function () { st.rating = +r.value; shown = per; apply(); });
    var q = $('[data-rv-search]', rv); q.addEventListener('input', function () { st.q = q.value.trim().toLowerCase(); shown = per; apply(); });
    var v = $('[data-rv-verified]', rv); v.addEventListener('change', function () { st.ver = v.checked; shown = per; apply(); });
    $$('[data-rv-tab]', rv).forEach(function (t) { t.addEventListener('click', function () { $$('[data-rv-tab]', rv).forEach(function (x) { x.classList.toggle('is-on', x === t); }); st.kind = t.getAttribute('data-rv-tab'); shown = per; apply(); }); });
    var w = $('[data-rv-write]', rv), f = $('[data-rv-form]', rv); w.addEventListener('click', function () { f.hidden = !f.hidden; });
    apply();
  });

  /* ---------- article share ---------- */
  $$('[data-share]').forEach(function (box) {
    var u = encodeURIComponent(location.href), t = encodeURIComponent(document.title);
    var map = { fb: 'https://www.facebook.com/sharer/sharer.php?u=' + u, x: 'https://twitter.com/intent/tweet?url=' + u + '&text=' + t, in: 'https://www.linkedin.com/sharing/share-offsite/?url=' + u, pin: 'https://pinterest.com/pin/create/button/?url=' + u + '&description=' + t };
    $$('[data-net]', box).forEach(function (a) { a.href = map[a.getAttribute('data-net')]; });
    var c = $('[data-copy]', box); if (c) c.addEventListener('click', function () { try { navigator.clipboard.writeText(location.href); } catch (e) {} c.classList.add('is-copied'); setTimeout(function () { c.classList.remove('is-copied'); }, 1400); });
  });
  // never upscale article images past their natural width
  $$('img[data-nat]').forEach(function (im) { function f() { if (im.naturalWidth) im.style.width = Math.min(im.naturalWidth, im.parentNode.clientWidth) + 'px'; } if (im.complete) f(); else im.addEventListener('load', f); window.addEventListener('resize', f); });

  /* ---------- footer signup ---------- */
  $$('[data-signup]').forEach(function (f) { f.addEventListener('submit', function (e) { e.preventDefault(); f.hidden = true; var ok = f.parentNode.querySelector('.ftr__ok'); if (ok) ok.hidden = false; }); });

  /* ---------- Escape closes overlays ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    closeLB(); closeQA(false); closeCD(); setDD(null); if (mm && mm.classList.contains('is-open')) setMM(false);
  });

  /* ---------- scroll reveals ---------- */
  var rev = $$('[data-reveal], [data-reveal-item]');
  if ('IntersectionObserver' in window && !RM) {
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        if (el.hasAttribute('data-reveal-item')) { var sibs = $$('[data-reveal-item]', el.parentNode.parentNode); var idx = sibs.indexOf(el); el.style.setProperty('--d', ((idx % 3) * 0.08) + 's'); }
        el.classList.add('is-in'); rio.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rev.forEach(function (el) { rio.observe(el); });
  } else rev.forEach(function (el) { el.classList.add('is-in'); });

  /* ---------- init ---------- */
  function onReady() { initMarquees(); renderCart(); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(onReady); else window.addEventListener('load', onReady);
  window.addEventListener('load', initMarquees);
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(initMarquees, 150); });
})();
