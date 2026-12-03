/* Levitat v2 — page behaviour (header states, menu, hero fade, horizontal collage, amenities gallery,
   reviews coverflow, UGC strip, footer register form → activation flow). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var mqMobile = window.matchMedia('(max-width: 767px)');

  /* header: fade in 1500ms after mount; solid bar only while scrolling up past 50vh */
  var hd = $('.hd'), lastY = window.scrollY;
  setTimeout(function () { hd.setAttribute('data-show', 'true'); }, 1500);
  function onScroll() {
    var y = window.scrollY;
    if (y <= window.innerHeight / 2) hd.setAttribute('data-scroll', 'false');
    else if (y < lastY) hd.setAttribute('data-scroll', 'true');
    else if (y > lastY) hd.setAttribute('data-scroll', 'false');
    lastY = y;
    collage();
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* menu */
  var menu = $('.menu');
  function setMenu(open) { menu.setAttribute('data-open', open ? 'true' : 'false'); menu.setAttribute('aria-hidden', open ? 'false' : 'true'); if (open) $('.menu-close').focus(); }
  $('.burger').addEventListener('click', function () { setMenu(true); });
  $$('[data-menu-close]').forEach(function (b) { b.addEventListener('click', function () { setMenu(false); }); });
  $$('.menu a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.getAttribute('data-open') === 'true') setMenu(false); });

  /* hero: fade-up wrapper 300ms after mount */
  setTimeout(function () { $('.hero-slider').classList.add('is-in'); }, 300);
  /* hero video slot: set data-src on .hero-video (still stays as poster + fallback) */
  var hv = $('.hero-video');
  if (hv && hv.dataset.src) {
    var mHero = window.matchMedia('(max-width: 700px)').matches;
    if (mHero && hv.dataset.posterM) hv.poster = hv.dataset.posterM;
    hv.src = (mHero && hv.dataset.srcM) || hv.dataset.src; hv.hidden = false;
    hv.addEventListener('error', function () { hv.hidden = true; });
    var pr = hv.play(); if (pr && pr.catch) pr.catch(function () {});
  }

  /* horizontal collage — desktop: sticky block, translateX = clamp(scrollY - top, 0, contentW - innerW), 1:1 linear */
  var col = $('.collage'), track = $('.collage-track'), cw = 0;
  function sizeCollage() {
    if (!col) return;
    if (mqMobile.matches) { col.style.height = ''; track.style.transform = ''; return; }
    cw = track.getBoundingClientRect().width;
    col.style.height = Math.round(cw + window.innerWidth * 0.2 - window.innerWidth + window.innerHeight) + 'px';
    collage();
  }
  function collage() {
    if (!col || mqMobile.matches || !cw) return;
    var top = col.getBoundingClientRect().top + window.scrollY;
    var n = Math.min(Math.max(window.scrollY - top, 0), cw - window.innerWidth);
    track.style.transform = 'translateX(' + (-n) + 'px)';
  }
  /* mobile: GSAP ScrollTrigger scrub, pin <main> for 1500px, start center/center (default ease power1.out) */
  var gctx = null;
  function mobileCollage() {
    if (gctx) { gctx.revert(); gctx = null; }
    if (!track || !mqMobile.matches || !window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    gctx = gsap.context(function () {
      gsap.to(track, { x: function () { return -1 * track.scrollWidth; }, xPercent: 100,
        scrollTrigger: { trigger: track, start: 'center center', end: '+=1500px', pin: document.querySelector('main'), scrub: true, invalidateOnRefresh: true } });
    });
  }
  /* in-page anchors: the mobile pin shifts everything after the collage by the pin length once it has played,
     so jump by layout offset (+ pin length when the target sits past the pin start) instead of native hash scroll */
  function docTop(el) { var y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a || a.closest('[data-activate]') || a.hasAttribute('data-activate')) return;
    var el = document.getElementById(a.getAttribute('href').slice(1)); if (!el) return;
    e.preventDefault();
    var y = docTop(el), st = gctx && window.ScrollTrigger ? ScrollTrigger.getAll()[0] : null;
    if (st && y > st.start) y += st.end - st.start;
    window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    history.replaceState(null, '', '#' + el.id);
  });
  var rT; window.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(function () { sizeCollage(); layoutReviews(); }, 120); });
  mqMobile.addEventListener ? mqMobile.addEventListener('change', function () { sizeCollage(); mobileCollage(); }) : null;
  sizeCollage(); mobileCollage();
  window.addEventListener('load', function () { sizeCollage(); if (window.ScrollTrigger) ScrollTrigger.refresh(); });

  /* amenities gallery — crossfade 500ms linear, autoplay every 3000ms, click / arrow = next; custom cursor (>1024) */
  var slides = $$('.amen-slide'), cur = 0, timer;
  if (slides.length) (function () {
  function go(i) {
    slides[cur].classList.remove('is-current'); slides[cur].setAttribute('aria-hidden', 'true');
    cur = (i + slides.length) % slides.length;
    slides[cur].classList.add('is-current'); slides[cur].setAttribute('aria-hidden', 'false');
  }
  function auto() { clearInterval(timer); timer = setInterval(function () { go(cur + 1); }, 3000); }
  var gal = $('.amen-gallery');
  gal.addEventListener('click', function () { go(cur + 1); auto(); });
  auto();
  var cursor = $('.cursor');
  gal.addEventListener('mouseenter', function () { cursor.classList.add('is-on'); });
  gal.addEventListener('mouseleave', function () { cursor.classList.remove('is-on'); });
  gal.addEventListener('mousemove', function (e) { cursor.style.left = e.clientX + 'px'; cursor.style.top = e.clientY + 'px'; });
  })();

  /* reviews coverflow — translateX = wrap/2 − (i·(side+gap) + active/2); 0.5s cubic-bezier(.25,.8,.25,1) */
  var rvWrap = $('.rv-wrap'), rvTrack = $('.rv-track'), base = $$('.rv-card'), N = base.length;
  var layoutReviews = function () { };
  if (N) (function () {
  /* wrap-around: one clone set before and after, so the centered card always has cards on both sides */
  base.forEach(function (c) { var d = c.cloneNode(true); d.setAttribute('aria-hidden', 'true'); rvTrack.appendChild(d); });
  base.slice().reverse().forEach(function (c) { var d = c.cloneNode(true); d.setAttribute('aria-hidden', 'true'); rvTrack.insertBefore(d, rvTrack.firstChild); });
  var cards = $$('.rv-card', rvTrack), rvI = N + Math.min(2, N - 1), rvT = null;
  layoutReviews = function () {
    var small = window.innerWidth <= 1024, side = small ? 200 : 250, act = small ? 260 : 320, gap = 20;
    var x = rvWrap.clientWidth / 2 - (rvI * (side + gap) + act / 2);
    rvTrack.style.transform = 'translateX(' + x + 'px)';
    cards.forEach(function (c, k) { c.classList.toggle('is-active', k === rvI); if (k >= N && k < 2 * N) c.setAttribute('aria-current', k === rvI ? 'true' : 'false'); });
  };
  function rvNormalize() {
    if (rvI >= N && rvI < 2 * N) return;
    rvI = ((rvI % N) + N) % N + N;
    rvTrack.style.transition = 'none'; cards.forEach(function (c) { c.style.transition = 'none'; });
    layoutReviews(); void rvTrack.offsetWidth;
    rvTrack.style.transition = ''; cards.forEach(function (c) { c.style.transition = ''; });
  }
  function rvGo(i) { rvNormalize(); rvI = Math.max(0, Math.min(cards.length - 1, i)); layoutReviews(); clearTimeout(rvT); rvT = setTimeout(rvNormalize, 520); }
  $('.rv-prev').addEventListener('click', function () { rvGo(rvI - 1); });
  $('.rv-next').addEventListener('click', function () { rvGo(rvI + 1); });
  /* video testimonial cards: tap the centered card for sound (media.js [data-ugc]); a side card only navigates */
  cards.forEach(function (c, k) { c.addEventListener('click', function (e) { if (k !== rvI) { e.stopPropagation(); rvGo(k); } }); });
  function muteOthers() { cards.forEach(function (c, k) { var v = c.querySelector('video'); if (v && k !== rvI && !v.muted) { v.muted = true; c.classList.remove('is-sound'); } }); }
  rvTrack.addEventListener('transitionend', muteOthers);
  var sx = null;
  rvWrap.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  rvWrap.addEventListener('touchend', function (e) { if (sx == null) return; var d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) rvGo(rvI + (d < 0 ? 1 : -1)); sx = null; });
  window.addEventListener('resize', function () { layoutReviews(); });
  layoutReviews();
  })();

  /* UGC strip arrows */
  var strip = $('.ugc-strip'), pv = $('.ugc-arrow.prev'), nx = $('.ugc-arrow.next');
  if (strip && pv && nx) (function () {
  function step() { var c = $('.ugc-card', strip); return c ? c.getBoundingClientRect().width + parseFloat(getComputedStyle(strip).columnGap || 0) : 300; }
  function arrows() { pv.disabled = strip.scrollLeft < 4; nx.disabled = strip.scrollLeft > strip.scrollWidth - strip.clientWidth - 4; }
  pv.addEventListener('click', function () { strip.scrollBy({ left: -step() * 2, behavior: 'smooth' }); });
  nx.addEventListener('click', function () { strip.scrollBy({ left: step() * 2, behavior: 'smooth' }); });
  strip.addEventListener('scroll', arrows, { passive: true }); arrows();
  })();

  /* footer register form → shared activation flow (prefilled) */
  var form = $('#Form form');
  if (!form) return;
  $$('.opt', form).forEach(function (o) { o.addEventListener('click', function () { $$('.opt', form).forEach(function (x) { x.setAttribute('aria-checked', x === o ? 'true' : 'false'); }); }); });
  var allow = $('.allow', form); allow.addEventListener('click', function () { allow.setAttribute('aria-checked', allow.getAttribute('aria-checked') === 'true' ? 'false' : 'true'); });
  var sel = $('.sel', form), selV = $('.sel-value', sel), selT = $('.sel-value span', sel);
  selV.addEventListener('click', function () { sel.setAttribute('data-open', sel.getAttribute('data-open') === 'true' ? 'false' : 'true'); });
  $$('.sel-opts li', sel).forEach(function (li) {
    li.addEventListener('click', function () {
      $$('.sel-opts li', sel).forEach(function (x) { x.setAttribute('aria-selected', x === li ? 'true' : 'false'); });
      sel.dataset.value = li.dataset.value; selT.textContent = li.textContent; sel.setAttribute('data-open', 'false');
    });
  });
  document.addEventListener('click', function (e) { if (!sel.contains(e.target)) sel.setAttribute('data-open', 'false'); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form, ok = true, en = document.documentElement.lang === 'en';
    function chk(name, good) { var w = f[name].closest('.fi'); w.setAttribute('data-error', good ? 'false' : 'true'); if (!good) ok = false; }
    var digits = f.phone.value.replace(/\D/g, '');
    chk('first_name', f.first_name.value.trim().length > 1);
    chk('email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.value.trim()));
    chk('phone', digits.length >= 10);
    $('.form-err', form).textContent = ok ? '' : (en ? 'Please complete the required fields.' : 'Completa los campos obligatorios.');
    if (!ok) return;
    var name = (f.first_name.value.trim() + ' ' + f.last_name.value.trim()).trim();
    var cc = en ? '+1' : '+52';
    if (digits.length > 10) { if (digits.indexOf('52') === 0) { cc = '+52'; digits = digits.slice(digits.length - 10); } else if (digits.indexOf('1') === 0) { cc = '+1'; digits = digits.slice(1); } }
    try { localStorage.setItem('levitat_lead', JSON.stringify({ name: name, email: f.email.value.trim(), cc: cc, phone: digits, model: sel.dataset.value || '' })); } catch (x) { }
    if (window.LevitatActivate) LevitatActivate.open(sel.dataset.value || '');
  });
})();
