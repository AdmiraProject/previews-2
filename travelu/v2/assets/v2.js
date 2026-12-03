/* Travelu v2 — interactions (carousels, reveals, sticky bars, modals). No dependencies. */
(function () {
  'use strict';
  var d = document, de = d.documentElement;
  de.classList.add('js');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };

  /* hero entrance */
  var hero = $('.hero');
  if (hero) requestAnimationFrame(function () { setTimeout(function () { hero.classList.add('in'); }, 60); });

  /* scroll reveals: one easing (CSS), 70ms stagger among siblings; elements on screen at load stay as-is */
  ['.sec-t', '.q-hd', '.q-track>.qc', '.st-grid>.story', '.rail-t>.vcard', '.rail-t>.tc', '.conf-g>.ci', '.lc', '.cm-g>.rc', '.pr-c', '.itn-l>.day', '.faq dl>div', '.dsec>h2', '.rowhd', '.why-in>*', '.places-g>div', '.pbody>.bf', '.pbody>.bf2', '.pq', '.usps-g>.usp', '.dyn', '.icl>li', '.grid-t>.tc', '.rv-g>.qc', '.wall>figure', '.dep', '.pick>*', '.news-in>*', '.hl .vc', '.h4t', '.press q', '.press .src']
    .forEach(function (sel) { $$(sel).forEach(function (e) { if (e.hasAttribute('data-rv') || e.closest('.hero,.dp,.lb,.mega,.mnav,.tbar,.bk-m')) return; var r = e.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) return; var k = 0, q = e.previousElementSibling; while (q && k < 5) { if (q.matches(sel)) k++; q = q.previousElementSibling; } e.setAttribute('data-rv', k); }); });
  var hd = $('.hd'); if (hd) { var sc = function () { hd.classList.toggle('scrolled', scrollY > 8); }; addEventListener('scroll', sc, { passive: true }); sc(); }
  var rv = $$('[data-rv]');
  if (reduce || !('IntersectionObserver' in window)) rv.forEach(function (e) { e.classList.add('in'); });
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { var t = e.target, k = +(t.getAttribute('data-rv') || 0); setTimeout(function () { t.classList.add('in'); setTimeout(function () { t.removeAttribute('data-rv'); t.classList.remove('in'); }, 900); }, k * 70); io.unobserve(t); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rv.forEach(function (e) { io.observe(e); });
  }

  /* mobile menu */
  var bg = $('.burger'), mn = $('.mnav');
  if (bg && mn) bg.addEventListener('click', function () { var o = !mn.classList.contains('open'); mn.classList.toggle('open', o); bg.classList.toggle('open', o); bg.setAttribute('aria-expanded', o); d.body.style.overflow = o ? 'hidden' : ''; });

  /* search */
  $$('form.search').forEach(function (f) { f.addEventListener('submit', function (ev) { ev.preventDefault(); var q = $('input', f).value.trim(); location.href = f.getAttribute('action') + (q ? '?q=' + encodeURIComponent(q) : ''); }); });

  /* generic rails with prev/next */
  function rail(root) {
    var t = $('.rail-t, .q-track, .st-grid', root); if (!t) return;
    var pv = $('[data-prev]', root), nx = $('[data-next]', root), dots = $$('[data-dots] button', root);
    function step() { var c = t.children[0]; if (!c) return 300; var g = parseFloat(getComputedStyle(t).columnGap || getComputedStyle(t).gap) || 0; return (c.getBoundingClientRect().width + g) * (t.clientWidth > 900 ? 1 : 1); }
    function upd() {
      var max = t.scrollWidth - t.clientWidth - 2;
      if (pv) pv.disabled = t.scrollLeft <= 2; if (nx) nx.disabled = t.scrollLeft >= max;
      if (dots.length) { var i = Math.round(t.scrollLeft / step()); dots.forEach(function (b, k) { b.classList.toggle('on', k === Math.min(i, dots.length - 1)); }); }
    }
    if (pv) pv.addEventListener('click', function () { t.scrollBy({ left: -step(), behavior: reduce ? 'auto' : 'smooth' }); });
    if (nx) nx.addEventListener('click', function () { t.scrollBy({ left: step(), behavior: reduce ? 'auto' : 'smooth' }); });
    dots.forEach(function (b, k) { b.addEventListener('click', function () { t.scrollTo({ left: k * step(), behavior: reduce ? 'auto' : 'smooth' }); }); });
    t.addEventListener('scroll', function () { requestAnimationFrame(upd); }, { passive: true });
    window.addEventListener('resize', upd); upd();
    /* mouse drag (desktop) */
    var down = false, sx = 0, sl = 0, moved = false, lx = 0, lt = 0, vx = 0, raf = 0;
    t.addEventListener('mousedown', function (e) { if (e.button) return; cancelAnimationFrame(raf); down = true; moved = false; sx = lx = e.pageX; lt = performance.now(); vx = 0; sl = t.scrollLeft; t.style.scrollSnapType = 'none'; t.style.scrollBehavior = 'auto'; t.classList.add('dragging'); });
    window.addEventListener('mousemove', function (e) { if (!down) return; var dx = e.pageX - sx; if (Math.abs(dx) > 4) moved = true; t.scrollLeft = sl - dx; var now = performance.now(), dt = Math.max(1, now - lt); vx = 0.8 * ((e.pageX - lx) / dt) + 0.2 * vx; lx = e.pageX; lt = now; });
    window.addEventListener('mouseup', function () {
      if (!down) return; down = false; t.classList.remove('dragging');
      var v = -vx * 16;
      function glide() { if (Math.abs(v) < 0.5 || reduce) { t.style.scrollSnapType = ''; t.style.scrollBehavior = ''; var st = step(), tgt = Math.round(t.scrollLeft / st) * st; t.scrollTo({ left: tgt, behavior: reduce ? 'auto' : 'smooth' }); return; } t.scrollLeft += v; v *= 0.94; raf = requestAnimationFrame(glide); }
      raf = requestAnimationFrame(glide);
    });
    t.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    t.addEventListener('dragstart', function (e) { e.preventDefault(); });
  }
  $$('[data-rail]').forEach(rail);

  /* tabs (home trips) */
  $$('[data-tabs]').forEach(function (r) {
    var tabs = $$('.tab', r), panels = $$('.panel', r);
    tabs.forEach(function (b, i) { b.addEventListener('click', function () { tabs.forEach(function (x, k) { x.classList.toggle('on', k === i); x.setAttribute('aria-selected', k === i); }); panels.forEach(function (p, k) { p.classList.toggle('on', k === i); }); }); });
  });

  /* video cards: play loop on hover (desktop) / in view (touch) */
  var touch = matchMedia('(hover: none)').matches;
  $$('[data-hoverplay]').forEach(function (c) {
    var v = $('video', c); if (!v || reduce) return;
    function load() { if (!v.src && v.dataset.loop) { v.muted = true; v.loop = true; v.playsInline = true; v.src = v.dataset.loop; } }
    function on() { load(); var p = v.play(); if (p && p.catch) p.catch(function () { }); c.classList.add('playing'); }
    function off() { v.pause(); c.classList.remove('playing'); }
    if (!touch) { c.addEventListener('mouseenter', on); c.addEventListener('mouseleave', off); }
    else if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.intersectionRatio > .7) on(); else off(); }); }, { threshold: [0, .7, 1] }).observe(c);
    }
  });

  /* stories / testimonial videos: click to play with sound */
  $$('[data-vplay]').forEach(function (c) {
    c.addEventListener('click', function (e) {
      var v = $('video', c); if (!v) return; e.preventDefault();
      if (!v.src) v.src = v.dataset.full || v.dataset.loop;
      v.muted = false; v.controls = true; v.loop = false; c.classList.add('playing'); var p = v.play(); if (p && p.catch) p.catch(function () { });
    });
  });

  /* trip gallery: mobile auto-slides */
  $$('[data-slides]').forEach(function (g) {
    var s = $$('.gal-slides>*', g), dots = $$('.gal-dots i', g.parentNode), i = 0;
    if (s.length < 2 || innerWidth >= 1024) return;
    function go(k) { s[i].classList.remove('on'); if (dots[i]) dots[i].classList.remove('on'); i = (k + s.length) % s.length; s[i].classList.add('on'); if (dots[i]) dots[i].classList.add('on'); }
    if (!reduce) setInterval(function () { if (!d.hidden) go(i + 1); }, 4500);
    var x0 = null; g.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    g.addEventListener('touchend', function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1)); x0 = null; });
  });

  /* modals: dates & prices, lightbox */
  function openM(m) { m.classList.add('on'); d.body.style.overflow = 'hidden'; var v = $('video[data-full]', m); if (v) { if (!v.src) v.src = v.dataset.full; var pp = v.play(); if (pp && pp.catch) pp.catch(function () { }); } }
  function closeM(m) { m.classList.remove('on'); d.body.style.overflow = ''; var v = $('video', m); if (v) v.pause(); }
  $$('[data-open]').forEach(function (b) { b.addEventListener('click', function (e) { var m = d.getElementById(b.getAttribute('data-open')); if (!m) return; e.preventDefault(); if (m.id === 'lb') lbShow(+(b.getAttribute('data-i') || 0)); openM(m); }); });
  $$('[data-close]').forEach(function (b) { b.addEventListener('click', function () { closeM(b.closest('.dp,.lb')); }); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') $$('.dp.on,.lb.on').forEach(closeM); if (lb && lb.classList.contains('on')) { if (e.key === 'ArrowRight') lbShow(li + 1); if (e.key === 'ArrowLeft') lbShow(li - 1); } });
  $$('.dp-seg').forEach(function (s) { var bs = $$('button', s); bs.forEach(function (b) { b.addEventListener('click', function () { bs.forEach(function (x) { x.classList.toggle('on', x === b); }); }); }); });
  var lb = $('#lb'), li = 0, lbI = lb ? JSON.parse(lb.getAttribute('data-imgs') || '[]') : [];
  function lbShow(k) { if (!lb || !lbI.length) return; li = (k + lbI.length) % lbI.length; $('img', lb).src = lbI[li]; $('.c', lb).textContent = (li + 1) + ' / ' + lbI.length; }
  if (lb) { $('.p', lb).addEventListener('click', function () { lbShow(li - 1); }); $('.n', lb).addEventListener('click', function () { lbShow(li + 1); }); lb.addEventListener('click', function (e) { if (e.target === lb) closeM(lb); }); }

  /* accordions: FAQ + mobile itinerary */
  $$('.faq dt').forEach(function (t) { t.addEventListener('click', function () { t.parentNode.classList.toggle('open'); t.setAttribute('aria-expanded', t.parentNode.classList.contains('open')); }); });
  $$('.day .dh').forEach(function (t) { t.addEventListener('click', function () { if (innerWidth < 1024) t.closest('.day').classList.toggle('open'); }); });

  /* show more reviews */
  $$('[data-more]').forEach(function (b) { b.addEventListener('click', function () { var g = d.getElementById(b.getAttribute('data-more')); $$('.hid', g).slice(0, 3).forEach(function (c) { c.classList.remove('hid'); }); if (!$('.hid', g)) b.parentNode.remove(); }); });

  /* sticky booking toolbar (desktop): visible once the booking card leaves the viewport */
  var bk = $('.bk'), tb = $('.tbar');
  if (bk && tb && 'IntersectionObserver' in window) {
    var anchor = $('#bk-anchor') || bk;
    new IntersectionObserver(function (es) { es.forEach(function (e) { var past = !e.isIntersecting && e.boundingClientRect.top < 0; tb.classList.toggle('on', past); }); }, { threshold: 0 }).observe(anchor);
  }

  /* listing filters */
  var fl = $('[data-filter]');
  if (fl) {
    var cards = $$('[data-card]'), q = new URLSearchParams(location.search).get('q') || '';
    var sel = { r: $('[name=r]', fl), t: $('[name=t]', fl), dur: $('[name=dur]', fl) };
    var qi = $('[name=q]', fl); if (qi && q) qi.value = q;
    var empty = $('.empty');
    function norm(s) { return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
    function run() {
      var n = 0, qq = norm(qi ? qi.value : q);
      cards.forEach(function (c) {
        var ok = (!sel.r.value || c.dataset.r === sel.r.value) && (!sel.t.value || c.dataset.t === sel.t.value) &&
          (!sel.dur.value || (sel.dur.value === 's' ? +c.dataset.d <= 7 : sel.dur.value === 'm' ? (+c.dataset.d > 7 && +c.dataset.d <= 12) : +c.dataset.d > 12)) &&
          (!qq || norm(c.dataset.s).indexOf(qq) > -1);
        c.style.display = ok ? '' : 'none'; if (ok) n++;
      });
      if (empty) empty.style.display = n ? 'none' : '';
    }
    $$('select,input', fl).forEach(function (e) { e.addEventListener('input', run); });
    var pr = new URLSearchParams(location.search); ['r', 't', 'dur'].forEach(function (k) { if (pr.get(k) && sel[k]) sel[k].value = pr.get(k); });
    run();
  }
})();
(function(){var w=document.querySelector('.wa-f');if(!w)return;function u(){w.classList.toggle('on',scrollY>Math.min(700,innerHeight*.8));}addEventListener('scroll',u,{passive:true});u();})();
(function(){
  document.querySelectorAll('[data-unmute]').forEach(function(b){b.addEventListener('click',function(){var v=document.getElementById(b.getAttribute('data-unmute'));if(!v)return;if(!v.src&&v.dataset.src)v.src=v.dataset.src;v.muted=!v.muted;if(!v.muted){v.currentTime=0;v.loop=false;}v.play();b.querySelector('span').textContent=v.muted?(document.documentElement.lang==='es'?'Toca para escuchar':'Tap to listen'):(document.documentElement.lang==='es'?'Silenciar':'Mute');});});
  var f=document.querySelector('[data-rvf]');if(f){var bs=f.querySelectorAll('button'),cs=document.querySelectorAll('.rv-g .qc');bs.forEach(function(b){b.addEventListener('click',function(){bs.forEach(function(x){x.classList.toggle('on',x===b)});var k=b.getAttribute('data-f');cs.forEach(function(c){var ok=!k||(k[0]==='p'?c.dataset.p===k.slice(2):c.dataset.r===k.slice(2));c.style.display=ok?'':'none';});});});}
})();
