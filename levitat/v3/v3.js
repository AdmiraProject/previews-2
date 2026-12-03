/* Levitat v3 — page behaviour: hero video, count-up, models carousel, use-case stage, reviews coverflow, UGC rail, mobile menu. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* Hero video: desktop or mobile crop */
  var hv = $('[data-hero]');
  if (hv) {
    var mob = window.matchMedia('(max-width: 700px)').matches;
    var pst = mob ? hv.dataset.posterM : hv.dataset.posterD; if (pst) hv.poster = pst;
    hv.src = mob ? hv.dataset.srcM : hv.dataset.srcD;
    hv.muted = true;
    var p = hv.play(); if (p && p.catch) p.catch(function () { });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { var q = hv.play(); q && q.catch && q.catch(function () { }); } else hv.pause(); });
    }).observe(hv);
  }

  /* Stats count-up: threshold .6, once, 1200ms easeOutCubic */
  var stats = $('[data-stats]');
  if (stats && !reduce && 'IntersectionObserver' in window) {
    var nums = $$('[data-count]', stats);
    nums.forEach(function (n) { n.textContent = (n.dataset.pre || '') + '0' + (n.dataset.suf || ''); });
    nums.forEach(function (n) {
      var io = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return; io.disconnect();
        var target = +n.dataset.count, t0 = performance.now();
        (function tick(now) {
          var t = Math.min(1, (now - t0) / 1200), dec = +(n.dataset.dec || 0), v = target * (1 - Math.pow(1 - t, 3));
          v = dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US');
          n.textContent = (n.dataset.pre || '') + v + (n.dataset.suf || '');
          if (t < 1) requestAnimationFrame(tick);
        })(t0);
      }, { threshold: .6 });
      io.observe(n);
    });
  }

  /* Models carousel: 5s autoplay, pause on hover, hard-cut photo, info crossfade .6s, progress restart */
  var mc = $('[data-mc]');
  var goModel = function () { };
  if (mc) {
    var slides = $$('.mc-slide', mc), infos = $$('.mc-info', mc), dots = $$('.mc-dots button', mc), bar = $('.mc-prog i', mc);
    var cur = 0, timer = null, hovering = false;
    var show = function (i) {
      cur = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('is-active', k === cur); });
      infos.forEach(function (s, k) { s.classList.toggle('is-active', k === cur); s.setAttribute('aria-hidden', k === cur ? 'false' : 'true'); });
      dots.forEach(function (s, k) { s.classList.toggle('is-active', k === cur); });
      bar.classList.remove('run'); void bar.offsetWidth; bar.classList.add('run');
    };
    var start = function () { stop(); timer = setInterval(function () { show(cur + 1); }, 5000); };
    var stop = function () { if (timer) clearInterval(timer); timer = null; };
    $('.mc-prev', mc).addEventListener('click', function () { show(cur - 1); if (!hovering) start(); });
    $('.mc-next', mc).addEventListener('click', function () { show(cur + 1); if (!hovering) start(); });
    dots.forEach(function (d, k) { d.addEventListener('click', function () { show(k); if (!hovering) start(); }); });
    mc.addEventListener('mouseenter', function () { hovering = true; mc.classList.add('is-hover'); stop(); });
    mc.addEventListener('mouseleave', function () { hovering = false; mc.classList.remove('is-hover'); show(cur); start(); });
    infos.forEach(function (info, k) {
      $$('.mc-sw', info).forEach(function (sw) {
        var pick = function () {
          $$('.mc-sw', info).forEach(function (o) { o.classList.toggle('is-on', o === sw); });
          slides[k].style.backgroundImage = 'url(../../assets/img/' + sw.dataset.img + '.jpg)';
        };
        sw.addEventListener('click', pick);
        sw.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
      });
    });
    goModel = function (k) { show(k); if (!hovering) start(); };
    show(0); if (!reduce) start(); else bar.classList.remove('run');
  }
  $$('[data-model-go]').forEach(function (a) { a.addEventListener('click', function () { goModel(+a.dataset.modelGo); closeMenu(); }); });

  /* Use cases: hover / focus / click selects a row; image slides in from the right */
  var uses = $('[data-uses]');
  if (uses) {
    var rows = $$('.uses-row', uses), imgs = $$('.uses-img', uses), chip = $('.uses-chip', uses);
    var sel = function (i) {
      rows.forEach(function (r, k) { r.classList.toggle('is-on', k === i); r.setAttribute('aria-expanded', k === i); });
      imgs.forEach(function (m, k) { m.classList.toggle('is-on', k === i); });
      chip.textContent = rows[i].dataset.chip;
    };
    rows.forEach(function (r, k) {
      ['mouseenter', 'focus', 'click'].forEach(function (ev) { r.addEventListener(ev, function () { if (!r.classList.contains('is-on')) sel(k); }); });
      r.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sel(k); } });
    });
  }

  /* Reviews coverflow: active centred, wrap-around, swipe, no autoplay */
  var rv = $('[data-rv]');
  if (rv) {
    /* 3 identical sets (middle = real, outer = aria-hidden clones) so there are always cards on both sides */
    /* N real cards (not aria-hidden); S identical sets; the middle set is the real one */
    var track = $('.rv-track', rv), win = $('.rv-wrapper', rv), cards = $$('.rv-card', rv);
    var N = cards.filter(function (c) { return !c.hasAttribute('aria-hidden'); }).length, S = cards.length / N, LO = N * Math.floor(S / 2), act = LO + 1;
    var size = function () { var m = window.matchMedia('(max-width: 1024px)').matches; return m ? { s: 200, a: 260 } : { s: 250, a: 320 }; };
    var center = function () {
      var z = size(), x = win.clientWidth / 2 - (act * (z.s + 20) + z.a / 2);
      track.style.transform = 'translateX(' + x + 'px)';
    };
    var paint = function () { cards.forEach(function (c, k) { c.classList.toggle('is-active', k === act); }); };
    var jump = function (i) { /* silent re-centre onto the identical card in the middle set */
      rv.classList.add('rv-jump'); act = i; paint(); center(); void track.offsetWidth; rv.classList.toggle('rv-jump', false);
    };
    var go = function (i) { act = Math.max(0, Math.min(cards.length - 1, i)); paint(); center(); };
    track.addEventListener('transitionend', function (e) {
      if (e.target !== track) return;
      if (act < LO || act >= LO + N) jump(LO + (((act - LO) % N) + N) % N);
    });
    $('.rv-prev', rv).addEventListener('click', function () { go(act - 1); });
    $('.rv-next', rv).addEventListener('click', function () { go(act + 1); });
    var agg = $('[data-rv-next]'); if (agg) agg.addEventListener('click', function () { go(act + 1); });
    cards.forEach(function (c, k) { c.addEventListener('click', function () { if (k !== act) go(k); }); });
    var sx = null;
    rv.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    rv.addEventListener('touchend', function (e) { if (sx == null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) go(act + (dx < 0 ? 1 : -1)); sx = null; });
    window.addEventListener('resize', center); window.addEventListener('load', center);
    jump(LO + 1);
  }

  /* UGC rail arrows */
  var rail = $('[data-ugc-rail]');
  if (rail) {
    var step = function (dir) { var c = $('.ugc-card', rail); rail.scrollBy({ left: dir * (c.offsetWidth + 18), behavior: reduce ? 'auto' : 'smooth' }); };
    $('[data-ugc-prev]').addEventListener('click', function () { step(-1); });
    $('[data-ugc-next]').addEventListener('click', function () { step(1); });
  }

  /* Model pages: sub-nav scroll-spy (active link = last section whose top passed the sticky stack) */
  var sn = $('[data-subnav]');
  if (sn) {
    var links = $$('a[href^="#"]', sn).filter(function (a) { return a.getAttribute('href').length > 1 && !a.hasAttribute('data-activate'); });
    var targets = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    var spy = function () {
      var y = sn.getBoundingClientRect().bottom + 24, k = 0;
      targets.forEach(function (t, i) { if (t && t.getBoundingClientRect().top <= y) k = i; });
      links.forEach(function (a, i) { a.classList.toggle('on', i === k); });
    };
    window.addEventListener('scroll', spy, { passive: true }); window.addEventListener('resize', spy); spy();
  }

  /* Mobile menu */
  var panel = $('[data-menu]'), burger = $('[data-menu-open]');
  function closeMenu() { if (panel && panel.classList.contains('is-open')) { panel.classList.remove('is-open'); document.documentElement.style.overflow = ''; burger.setAttribute('aria-expanded', 'false'); } }
  if (panel && burger) {
    burger.addEventListener('click', function () { panel.classList.add('is-open'); document.documentElement.style.overflow = 'hidden'; burger.setAttribute('aria-expanded', 'true'); $('[data-menu-close]').focus(); });
    $('[data-menu-close]').addEventListener('click', closeMenu);
    $$('a', panel).forEach(function (a) { a.addEventListener('click', closeMenu); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  }
})();
