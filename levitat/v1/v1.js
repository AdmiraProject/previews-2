/* Levitat v1 — page behaviour (chrome, sliders, coverflow, UGC wall). Engine: ../assets/engine (activation + media). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var mqMobile = window.matchMedia('(max-width: 699px)');
  var body = document.body;

  /* header: Book now in / widget out after the hero (benchmark: body.-bar-visible) */
  var hero = $('.billboard-hero'), book = $('.btn-book');
  function setBookW() { if (book) document.documentElement.style.setProperty('--book-w', (book.offsetWidth + 24) + 'px'); }
  function onScroll() { var lim = hero ? hero.offsetHeight - 86 : 600; body.classList.toggle('-bar-visible', window.scrollY > lim); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setBookW); setBookW();

  /* menu overlay: opacity 1s; links .5s/.75s stagger .1s (CSS) */
  var menu = $('#main-menu'), tog = $('.menu-toggle'), mclose = $('.menu-close');
  function openMenu() { menu.hidden = false; tog.setAttribute('aria-expanded', 'true'); document.documentElement.style.overflow = 'hidden'; void menu.offsetWidth; menu.classList.add('-animate'); setTimeout(function () { mclose.focus(); }, 50); }
  function closeMenu() { menu.classList.remove('-animate'); tog.setAttribute('aria-expanded', 'false'); document.documentElement.style.overflow = ''; setTimeout(function () { if (!menu.classList.contains('-animate')) menu.hidden = true; }, 500); tog.focus(); }
  tog.addEventListener('click', openMenu); mclose.addEventListener('click', closeMenu);
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) { menu.classList.remove('-animate'); menu.hidden = true; document.documentElement.style.overflow = ''; tog.setAttribute('aria-expanded', 'false'); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (!menu.hidden) closeMenu(); if (!help.hidden) toggleHelp(false); } });

  /* help modal (footer bar) */
  var help = $('#help'), chat = $('.footer-bar__chat');
  function toggleHelp(on) {
    if (on) { help.hidden = false; void help.offsetWidth; help.classList.add('active'); chat.setAttribute('aria-expanded', 'true'); $('.fc-close', help).focus(); }
    else { help.classList.remove('active'); chat.setAttribute('aria-expanded', 'false'); setTimeout(function () { if (!help.classList.contains('active')) help.hidden = true; }, 750); }
  }
  chat.addEventListener('click', function () { toggleHelp(help.hidden || !help.classList.contains('active')); });
  $('.fc-close', help).addEventListener('click', function () { toggleHelp(false); chat.focus(); });
  help.addEventListener('click', function (e) { if (e.target.closest('[data-activate]')) toggleHelp(false); });

  /* video pause toggles */
  $$('.vtoggle').forEach(function (b) {
    b.addEventListener('click', function () {
      var vs = $$('video', b.parentNode).filter(function (v) { return v.offsetParent !== null; });
      var paused = !b.classList.contains('is-paused');
      vs.forEach(function (v) { if (paused) { v.pause(); v.removeAttribute('data-auto'); } else { v.play(); } });
      b.classList.toggle('is-paused', paused);
      b.setAttribute('aria-label', (document.documentElement.lang === 'en' ? (paused ? 'Play video' : 'Pause video') : (paused ? 'Reproducir video' : 'Pausar video')));
    });
  });

  /* fade sliders (campaign 450ms crossfade, stories) */
  $$('[data-fade]').forEach(function (root) {
    var slides = $$(':scope > .campaign-slider__item, :scope > .stories-module-slide', root), dots = $$('.fade-dots button', root), i = 0;
    function go(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('is-active', k === i); s.setAttribute('aria-hidden', k === i ? 'false' : 'true'); });
      dots.forEach(function (d, k) { d.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
    }
    dots.forEach(function (d, k) { d.addEventListener('click', function () { go(k); }); });
    var x0 = null;
    root.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    root.addEventListener('touchend', function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1)); x0 = null; });
  });

  /* stories "read more" */
  $$('.stories-module-slide__link').forEach(function (b) {
    b.addEventListener('click', function () {
      var p = document.getElementById(b.getAttribute('aria-controls')), open = p.hidden;
      p.hidden = !open; b.setAttribute('aria-expanded', open ? 'true' : 'false');
      $('span', b).textContent = document.documentElement.lang === 'en' ? (open ? 'Read less' : 'Read more') : (open ? 'Leer menos' : 'Leer más');
    });
  });

  /* mobile snap carousels with dots */
  $$('[data-snap]').forEach(function (root) {
    var track = $('.snap-track', root), dotsEl = $(':scope > .snap-dots', root); if (!track || !dotsEl) return;
    var slides = $$(':scope > .snap-slide', track);
    dotsEl.innerHTML = slides.map(function (_, k) { return '<button type="button" tabindex="-1"' + (k ? '' : ' aria-selected="true"') + '></button>'; }).join('');
    var dots = $$('button', dotsEl);
    dots.forEach(function (d, k) { d.addEventListener('click', function () { track.scrollTo({ left: slides[k].offsetLeft - track.offsetLeft - (parseFloat(getComputedStyle(track).paddingLeft) || 0), behavior: 'smooth' }); }); });
    var raf;
    track.addEventListener('scroll', function () {
      cancelAnimationFrame(raf); raf = requestAnimationFrame(function () {
        var w = slides[0].offsetWidth || 1, k = Math.round(track.scrollLeft / w);
        dots.forEach(function (d, j) { d.setAttribute('aria-selected', j === k ? 'true' : 'false'); });
      });
    }, { passive: true });
  });

  /* reviews coverflow (reference: 0.5s cubic-bezier(.25,.8,.25,1); translateX = W/2 - (i*(side+gap) + active/2)) */
  $$('[data-cover]').forEach(function (root) {
    var wrap = $('.cards-wrapper', root), track = $('.cards-track', root), orig = $$('.card', track), n = orig.length;
    // infinite loop: one hidden copy each side, so the active card always has neighbours on both sides
    orig.slice().reverse().forEach(function (c) { var k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); k.classList.remove('active'); track.insertBefore(k, track.firstChild); });
    orig.forEach(function (c) { var k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); k.classList.remove('active'); track.appendChild(k); });
    if (window.LevitatMedia) window.LevitatMedia.scan(track);
    var cards = $$('.card', track), start = orig.findIndex(function (c) { return c.classList.contains('active'); }), i = n + (start < 0 ? 0 : start), tmr;
    function dims() { var cs = getComputedStyle(root); return { s: +cs.getPropertyValue('--cv-s'), a: +cs.getPropertyValue('--cv-a'), g: +cs.getPropertyValue('--cv-g') || 20 }; }
    function center() { var d = dims(); track.style.transform = 'translateX(' + (wrap.clientWidth / 2 - (i * (d.s + d.g) + d.a / 2)) + 'px)'; }
    function mark() { cards.forEach(function (c, k) { c.classList.toggle('active', k === i); }); }
    function rebase() { // after the slide, jump silently back into the middle copy
      if (i >= n && i < 2 * n) return;
      i = ((i % n) + n) % n + n;
      track.classList.add('no-anim'); cards.forEach(function (c) { c.classList.add('no-anim'); });
      mark(); center(); void track.offsetWidth;
      track.classList.remove('no-anim'); cards.forEach(function (c) { c.classList.remove('no-anim'); });
    }
    function go(k) { clearTimeout(tmr); rebase(); if (k < 0 || k >= cards.length) k = i + (k < i ? -1 : 1); i = k; mark(); center(); tmr = setTimeout(rebase, 560); }
    $('.prev-btn', root).addEventListener('click', function () { go(i - 1); });
    $('.next-btn', root).addEventListener('click', function () { go(i + 1); });
    cards.forEach(function (c, k) { c.addEventListener('click', function (e) { if (k !== i) { e.stopPropagation(); go(k); } }); });
    // a video card that leaves the centre goes back to muted
    track.addEventListener('transitionend', function () { cards.forEach(function (c, k) { if (k !== i && c.classList.contains('is-sound')) { var v = $('video', c); if (v) v.muted = true; c.classList.remove('is-sound'); } }); });
    var x0 = null;
    wrap.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    wrap.addEventListener('touchend', function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1)); x0 = null; });
    window.addEventListener('resize', center); window.addEventListener('load', center);
    mark(); track.classList.add('no-anim'); center(); void track.offsetWidth; track.classList.remove('no-anim');
  });

  /* UGC wall = benchmark social slider: 4 per view / group 4 / gap 40 (>=1024), 2/2/30 (700-1023), 1 (mobile);
     450ms slide, autoplay 6000ms, pause on hover, loop; also pauses while a video has sound or section is off-screen */
  $$('[data-ugc-slider]').forEach(function (root) {
    var track = $('.ugc-track', root), items = $$('.social-module__item', track), idx = 0, timer, hover = false, onscreen = false;
    function cfg() { var w = window.innerWidth; return w >= 1024 ? { per: 4, gap: 40 } : (w >= 700 ? { per: 2, gap: 30 } : { per: 1, gap: 20 }); }
    function maxIdx() { var c = cfg(); return Math.max(0, items.length - c.per); }
    function render() {
      var c = cfg(), w = items[0].offsetWidth, off = idx * (w + c.gap);
      if (c.per === 1) off -= (root.offsetWidth - w) / 2 - parseFloat(getComputedStyle(track).paddingLeft || 0);
      track.style.transform = 'translateX(' + (-off) + 'px)';
    }
    function step(dir) { var c = cfg(), m = maxIdx(); idx += dir * c.per; if (idx > m) idx = (idx - dir * c.per >= m) ? 0 : m; if (idx < 0) idx = (idx - dir * c.per <= 0) ? m : 0; render(); }
    function soundOn() { return !!$('.is-sound', track); }
    function tick() { if (!hover && onscreen && !soundOn() && !document.hidden) step(1); }
    function start() { clearInterval(timer); timer = setInterval(tick, 6000); }
    root.addEventListener('mouseenter', function () { hover = true; }); root.addEventListener('mouseleave', function () { hover = false; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { onscreen = es[0].isIntersecting; }, { threshold: .3 }).observe(root);
    var x0 = null;
    root.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    root.addEventListener('touchend', function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) { step(dx < 0 ? 1 : -1); start(); } x0 = null; });
    items.forEach(function (it) { it.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); it.click(); } }); });
    // when sound moves to a card outside the view, nothing else needed; when slide changes, mute any card that left the view
    track.addEventListener('transitionend', function () {
      var r = root.getBoundingClientRect();
      items.forEach(function (it) { var b = it.getBoundingClientRect(); if ((b.right < r.left || b.left > r.right) && it.classList.contains('is-sound')) { var v = $('video', it); v.muted = true; it.classList.remove('is-sound'); } });
    });
    window.addEventListener('resize', function () { idx = Math.min(idx, maxIdx()); render(); });
    render(); start();
  });

  /* mobile footer collection toggle */
  var rcT = $('.rc-toggle'); if (rcT) rcT.addEventListener('click', function () { var o = rcT.getAttribute('aria-expanded') !== 'true'; rcT.setAttribute('aria-expanded', o); $('.rc-cols').classList.toggle('open', o); });

  /* newsletter → activation flow (email carried over via the engine's saved lead) */
  var nl = $('.nl-form');
  if (nl) nl.addEventListener('submit', function (e) {
    e.preventDefault();
    var em = nl.email.value.trim();
    try { var saved = JSON.parse(localStorage.getItem('levitat_lead') || '{}') || {}; if (em) saved.email = em; localStorage.setItem('levitat_lead', JSON.stringify(saved)); } catch (x) { }
    (window.dataLayer = window.dataLayer || []).push({ event: 'newsletter_submit' });
    if (window.LevitatActivate) window.LevitatActivate.open(document.body.getAttribute('data-model') || '');
  });
})();
