/* Rivieri v4 — motion (GSAP 3 + ScrollTrigger, Swiper 8), menu, film, UGC rail, reviews coverflow. */
(function () {
  'use strict';
  var mobile = window.matchMedia('(max-width: 767px)').matches;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var inner = document.body.classList.contains('inner'); // model pages: header shown on load (reference inner pages)
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // ---- media sources per viewport (desktop 16:9 / mobile 4:5 crops)
  $$('video[data-d]').forEach(function (v) {
    var src = mobile && v.dataset.m ? v.dataset.m : v.dataset.d;
    if (v.hasAttribute('data-src')) v.dataset.src = src; else v.dataset.pick = src;
    if (mobile && v.dataset.pm) v.poster = v.dataset.pm;
  });
  $$('img[data-pm]').forEach(function (i) { if (mobile) i.src = i.dataset.pm; });
  var hv = $('#heroVid');
  if (hv) { hv.src = hv.dataset.pick; var p = hv.play(); p && p.catch(function () { }); }

  // header height var (bar only, like the reference)
  var bar = $('#hbar');
  function setHH() { document.documentElement.style.setProperty('--hh', bar.offsetHeight + 'px'); }
  setHH(); window.addEventListener('resize', setHH);

  if (!window.gsap || !window.ScrollTrigger) { // no-JS-lib fallback: show everything
    ['#hdr', '#heroIn', '#heroLogo', '#visV'].forEach(function (s) { var e = $(s); if (e) { e.style.opacity = 1; e.style.transform = s === '#heroLogo' ? 'translateX(-50%)' : 'none'; } });
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ duration: 0.5, ease: 'power1.out' });

  var hdr = $('#hdr'), hero = $('#hero'), heroIn = $('#heroIn'), logo = $('#heroLogo');

  // 1. hero load fade (delay .3, 0.6s) then logo scrub-out over 100vh
  gsap.set(logo, { x: 0, y: 0, xPercent: -50, opacity: 0 });
  gsap.timeline({ delay: 0.3, onComplete: function () {
    gsap.fromTo(logo, { yPercent: 0, opacity: 1 }, { yPercent: -150, opacity: 0, ease: 'power1.out',
      scrollTrigger: { trigger: hero, start: 'top', end: '+=100%', scrub: true } });
  } })
    .to(heroIn, { opacity: 1, duration: 0.6 })
    .to(logo, { opacity: 1, duration: 0.6 }, '<');

  // 0b. header slides in once the hero bottom crosses mid-viewport
  gsap.set(hdr, { x: 0, y: 0, yPercent: -100, opacity: 0 });
  var hdrShown = false;
  function showHdr() { if (hdrShown) return; hdrShown = true; gsap.fromTo(hdr, { yPercent: -100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.8, ease: 'power1.inOut' }); }
  if (inner) { hdrShown = true; gsap.fromTo(hdr, { yPercent: -100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.8, ease: 'power1.inOut', delay: 0.2 }); }
  else ScrollTrigger.create({ trigger: hero, start: 'bottom 50%', once: true, onEnter: showHdr });
  // model pages with a still hero: slow settle so the hero is never static
  var himg = $('#heroImg');
  if (himg && !reduce) gsap.fromTo(himg, { scale: 1.08 }, { scale: 1, duration: 9, ease: 'power1.out', delay: 0.3 });

  // 4. underline swipe on uppercase links
  $$('.ulink').forEach(function (a) {
    var bl = $('.bl', a), br = $('.br', a); if (!bl) return;
    gsap.set([bl, br], { x: 0, y: 0 }); gsap.set(bl, { xPercent: -100 });
    var tl = gsap.timeline({ paused: true })
      .fromTo(br, { xPercent: 0 }, { xPercent: 100, duration: 0.4 })
      .fromTo(bl, { xPercent: -100 }, { xPercent: 0, duration: 0.4 }, '-=0.2');
    a.addEventListener('mouseenter', function () { tl.play(); });
    a.addEventListener('mouseleave', function () { tl.reverse(); });
  });

  // 5. pinned wipe reveal (Positano -> Ravello)
  var mm = gsap.matchMedia();
  function scrub(isLarge) {
    var stage = $('.scrub'), layer = $('.scrub-img.after'), img = $('.scrub-img.after img');
    gsap.set(layer, { x: 0, y: 0, xPercent: 100 });
    var tl = gsap.timeline({ scrollTrigger: { trigger: stage, start: isLarge ? '-81px top' : 'center center',
      end: function () { return '+=' + bar.clientWidth; }, pin: true, pinSpacing: false, scrub: true, invalidateOnRefresh: true } });
    tl.fromTo(layer, { xPercent: 100 }, { xPercent: 0, ease: 'none' })
      .fromTo(img, { xPercent: -100 }, { xPercent: 0, ease: 'none' }, '<');
    return function () { tl.kill(); };
  }
  if ($('.scrub')) {
    mm.add('(min-width: 768px)', function () { return scrub(true); });
    mm.add('(max-width: 767px)', function () { return scrub(false); });
  }

  // 6. FadeIn (top 88%, once, y100 -> 0)
  // fail-safe: every reveal is tracked; anything already in (or above) the viewport is forced to play
  // (anchor jumps, fast scroll, late layout shifts from lazy images/fonts can never leave content hidden)
  var reveals = [];
  if (!reduce) {
    $$('[data-fade]').forEach(function (el) {
      reveals.push({ el: el, a: gsap.fromTo(el, { y: 100, opacity: 0 }, { y: 0, opacity: 1, clearProps: 'all', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }) });
    });
    $$('[data-fade-children]').forEach(function (el) {
      var kids = Array.prototype.slice.call(el.children);
      var tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
      kids.forEach(function (k, i) { tl.fromTo(k, { y: 100, opacity: 0 }, { y: 0, opacity: 1, clearProps: 'all' }, i ? '-=0.3' : 0); });
      reveals.push({ el: el, a: tl });
    });
  }
  var safeQ = false;
  function safety() {
    safeQ = false;
    var vh = window.innerHeight;
    if (!hdrShown && hero.getBoundingClientRect().bottom < vh * 0.5) showHdr();
    reveals = reveals.filter(function (r) {
      if (r.a.progress() > 0) return false;
      if (r.el.getBoundingClientRect().top < vh * 0.92) { r.a.play(); return false; }
      return true;
    });
  }
  function queueSafety() { if (!safeQ) { safeQ = true; requestAnimationFrame(safety); } }
  window.addEventListener('scroll', queueSafety, { passive: true });
  window.addEventListener('hashchange', function () { setTimeout(safety, 50); });
  var refQ = null;
  function queueRefresh() { clearTimeout(refQ); refQ = setTimeout(function () { ScrollTrigger.refresh(); safety(); }, 150); }
  $$('img').forEach(function (im) { if (!im.complete) { im.addEventListener('load', queueRefresh, { once: true }); im.addEventListener('error', queueRefresh, { once: true }); } });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(queueRefresh);
  window.addEventListener('load', queueRefresh);
  setTimeout(safety, 0);

  // 8. setting slider (Swiper 8: 1.5 per view, gap 20, 1000ms, autoplay 3s, draggable 1px scrollbar)
  if (window.Swiper && $('.sw-set')) {
    new Swiper('.sw-set', {
      slidesPerView: 'auto', spaceBetween: 20, speed: 1000, loop: true, grabCursor: true,
      autoplay: { delay: 3000, disableOnInteraction: false }, mousewheel: { forceToAxis: true },
      scrollbar: { el: '.sbar-set', draggable: true, dragSize: 'auto' },
      navigation: { nextEl: '.set .arr.next', prevEl: '.set .arr.prev' },
      breakpoints: { 768: { slidesPerView: 1.5 } }
    });
  }

  // 9. film frame collapses to full bleed + click to play
  var film = $('#pelicula');
  if (film) {
  gsap.fromTo(film, { padding: 20 }, { padding: 0, duration: 0.5, ease: 'power1.out',
    scrollTrigger: { trigger: film, start: '-20px 73px', toggleActions: 'play none none reverse' } });
  var fb = $('#filmBox'), fv = $('#filmVid');
  fb.addEventListener('click', function () {
    if (!fv.getAttribute('src')) { fv.src = fv.dataset.pick; }
    if (fv.paused) { var p = fv.play(); p && p.catch(function () { }); fb.classList.add('is-playing'); gsap.to(fv, { opacity: 1, duration: 0.6 }); }
    else { fv.pause(); fb.classList.remove('is-playing'); }
  });
  ScrollTrigger.create({ trigger: film, start: 'top bottom', end: 'bottom top', onLeave: function () { fv.pause(); }, onLeaveBack: function () { fv.pause(); } });
  }

  // 10. vision band video fades in on canplay
  var vi = $('#visV img'), vvid = $('#visV video'), vShown = false;
  var showV = function () { if (vShown) return; vShown = true; gsap.to('#visV', { opacity: 1, duration: 0.6 }); };
  if (vi) { if (vi.complete && vi.naturalWidth) showV(); else vi.addEventListener('load', showV, { once: true }); }
  if (vvid) { // reference: band video fades in on canplay; fail-safe shows the poster 1.5s after the band enters
    vvid.addEventListener('canplay', showV, { once: true });
    ScrollTrigger.create({ trigger: '#agenda', start: 'top bottom', once: true, onEnter: function () { setTimeout(showV, 1500); } });
  }

  // 11. menu (panel 1s power1.inOut, items x100 stagger .1 at +0.7; close = 2x reverse)
  var menu = $('#menu'), burger = $('#burger');
  var mtl = gsap.timeline({ paused: true })
    .fromTo(menu, { xPercent: 100, opacity: 0, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: 1, ease: 'power1.inOut' })
    .fromTo($$('.mi', menu), { opacity: 0, x: 100 }, { opacity: 1, x: 0, duration: 0.7, stagger: 0.1 }, 0.7)
    .fromTo($$('.mf', menu), { opacity: 0, y: 100 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.06, ease: 'power1.inOut' }, '-=0.8');
  var open = false;
  function toggleMenu(force) {
    open = typeof force === 'boolean' ? force : !open;
    burger.classList.toggle('active', open); burger.setAttribute('aria-expanded', open); menu.setAttribute('aria-hidden', !open);
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (open) mtl.timeScale(1).play(); else mtl.timeScale(2).reverse();
  }
  burger.addEventListener('click', function (e) { e.preventDefault(); toggleMenu(); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) toggleMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) toggleMenu(false); });

  // + UGC rail: 1px scrollbar + arrows, card fade
  var row = $('#ugcRow'), drag = $('#ugcDrag');
  var ugcBar = function () { };
  if (row) {
  ugcBar = function () {
    var max = row.scrollWidth - row.clientWidth, track = drag.parentNode.clientWidth;
    var w = Math.max(40, track * row.clientWidth / row.scrollWidth);
    drag.style.width = w + 'px'; drag.style.transform = 'translateX(' + (max > 0 ? (track - w) * row.scrollLeft / max : 0) + 'px)';
  }
  row.addEventListener('scroll', function () { drag.style.transition = 'none'; ugcBar(); }, { passive: true });
  window.addEventListener('resize', ugcBar); ugcBar();
  function step(dir) { var c = $('.ugc-card', row); drag.style.transition = ''; row.scrollBy({ left: dir * (c.offsetWidth + 20) * 2, behavior: 'smooth' }); }
  $('#ugcNext').addEventListener('click', function () { step(1); });
  $('#ugcPrev').addEventListener('click', function () { step(-1); });
  // drag the 1px bar
  (function () {
    var sb = drag.parentNode, down = false;
    function to(x) { var r = sb.getBoundingClientRect(); row.scrollLeft = (x - r.left) / r.width * (row.scrollWidth - row.clientWidth); }
    sb.parentNode.addEventListener('pointerdown', function (e) { if (e.target.closest('.arr')) return; down = true; to(e.clientX); });
    window.addEventListener('pointermove', function (e) { if (down) to(e.clientX); });
    window.addEventListener('pointerup', function () { down = false; });
  })();
  if (!reduce) reveals.push({ el: row, a: gsap.fromTo($$('.ugc-card', row), { y: 100, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.06, clearProps: 'all', scrollTrigger: { trigger: row, start: 'top 88%', once: true } }) });
  }

  // + reviews coverflow (reference: active index 1, 0.5s cubic-bezier(.25,.8,.25,1), wrap, swipe, no autoplay)
  var car = $('#rvCar');
  if (car) {
  var track = $('#rvTrack'), cards = $$('.rv-card', track), idx = Math.min(1, cards.length - 1);
  function dims() { var w = window.innerWidth; return w > 1024 ? [250, 320] : w >= 700 ? [180, 250] : [200, 260]; }
  var last = {};
  function center() {
    var d = dims(), S = d[0], Ac = d[1], n = cards.length, vis = window.innerWidth < 700 ? 0 : 1;
    cards.forEach(function (c, k) {
      var o = ((k - idx) % n + n) % n; if (o > n / 2) o -= n;
      var x = o === 0 ? -Ac / 2 : o > 0 ? Ac / 2 + 20 + (o - 1) * (S + 20) : -Ac / 2 - 20 - S + (o + 1) * (S + 20);
      if (last[k] !== undefined && Math.abs(last[k] - o) > 1) { c.classList.add('no-tr'); c.style.transform = 'translate(' + x + 'px,-50%)'; c.offsetWidth; c.classList.remove('no-tr'); }
      else c.style.transform = 'translate(' + x + 'px,-50%)';
      c.classList.toggle('off', Math.abs(o) > vis);
      last[k] = o;
    });
  }
  function go(i) { idx = (i + cards.length) % cards.length; cards.forEach(function (c, k) { c.classList.toggle('active', k === idx); }); center(); }
  $('.rv-prev', car).addEventListener('click', function () { go(idx - 1); });
  $('.rv-next', car).addEventListener('click', function () { go(idx + 1); });
  cards.forEach(function (c, k) { c.addEventListener('click', function () { if (k !== idx) go(k); }); });
  var tx = null;
  car.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  car.addEventListener('touchend', function (e) { if (tx == null) return; var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) go(idx + (dx < 0 ? 1 : -1)); tx = null; });
  window.addEventListener('resize', center); window.addEventListener('load', center); center();
  }

  window.addEventListener('load', function () { ScrollTrigger.refresh(); ugcBar(); });
})();
