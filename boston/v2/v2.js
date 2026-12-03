/* Colegio Universitario Boston — v1 interactions (header menus, tabs, carousels, armed sections, ascii fields, typing) */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- header: desktop dropdowns ---------- */
  const menus = $$('[data-menu]');
  const closeMenus = except => menus.forEach(m => {
    if (m === except) return;
    const b = $('[data-menu-btn]', m), w = $('.cb-header__dropwrap', m);
    if (!b || !w) return;
    b.setAttribute('aria-expanded', 'false'); w.hidden = true; $('.cb-header__chevron', m).classList.remove('cb-header__chevron--open'); m.classList.remove('is-open');
  });
  menus.forEach(m => {
    const b = $('[data-menu-btn]', m), w = $('.cb-header__dropwrap', m);
    b.addEventListener('click', e => {
      e.stopPropagation();
      const open = b.getAttribute('aria-expanded') !== 'true';
      closeMenus(m);
      b.setAttribute('aria-expanded', String(open)); w.hidden = !open; m.classList.toggle('is-open', open);
      $('.cb-header__chevron', m).classList.toggle('cb-header__chevron--open', open);
    });
    w.addEventListener('click', e => { if (e.target.closest('a,button')) closeMenus(); });
  });
  document.addEventListener('click', e => { if (!e.target.closest('[data-menu]')) closeMenus(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeMenus(); toggleOverlay(false); } });

  /* ---------- header: mobile overlay ---------- */
  const header = $('[data-header]'), burger = $('[data-burger]'), overlay = $('[data-overlay]');
  function toggleOverlay(open) {
    if (!overlay || !burger) return;
    if (open === undefined) open = overlay.hidden;
    if (open) {
      overlay.hidden = false; overlay.classList.remove('cb-header__overlay--closing');
      header.classList.add('cb-header--menu-open'); document.documentElement.classList.add('cb-noscroll');
    } else if (!overlay.hidden) {
      overlay.classList.add('cb-header__overlay--closing');
      header.classList.remove('cb-header--menu-open'); document.documentElement.classList.remove('cb-noscroll');
      setTimeout(() => { overlay.hidden = true; overlay.classList.remove('cb-header__overlay--closing'); }, reduce ? 0 : 240);
    }
    burger.setAttribute('aria-expanded', String(open));
  }
  burger && burger.addEventListener('click', () => toggleOverlay());
  const mHome = $('.cb-header__bar--mobile .cb-header__home');
  if (mHome && header) {
    let lastY = scrollY, down = false;
    const sync = () => { const hide = down && !header.classList.contains('cb-header--menu-open'); mHome.classList.toggle('cb-header__home--hidden', hide); hide ? (mHome.tabIndex = -1, mHome.setAttribute('aria-hidden', 'true')) : (mHome.removeAttribute('tabindex'), mHome.removeAttribute('aria-hidden')); };
    const onScroll = () => { const y = scrollY; if (y <= 48) down = false; else if (y > lastY) down = true; else if (y < lastY) down = false; lastY = y; sync(); };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    new MutationObserver(sync).observe(header, { attributes: true, attributeFilter: ['class'] });
  }
  overlay && overlay.addEventListener('click', e => { if (e.target.closest('a,[data-enroll]')) toggleOverlay(false); });

  /* ---------- ascii fields + hero binary ---------- */
  const ASCII = {
    left: '00\n00\n00 0       0011100\n  0000     0 00000\n  00000\n  000000\n  0000000 0   0\n   000000 00010\n    00010111  00\n0  01111101\n      00\n000 0000\n10010000\n00000000\n00\n0 0\n0',
    right: '     0\n   01\n  010\n0110\n111\n 00\n\n\n  0\n 0\n\n\n\n    0\n               00\n         0     00\n           000000\n             0000\n                0\n               00\n             0000\n          0000000 0\n         00000  00\n  00000000000000\n       0000\n'
  };
  $$('[data-ascii]').forEach(pre => {
    let i = 0;
    pre.innerHTML = ASCII[pre.dataset.ascii].split('').map(ch => ch === '\n' || ch === ' ' ? ch : `<span style="--d:${(i++ * 29) % 48}">${ch}</span>`).join('');
  });
  if ('IntersectionObserver' in window) {
    const aio = new IntersectionObserver(es => es.forEach(e => e.target.toggleAttribute('data-offscreen', !e.isIntersecting)));
    $$('.cb-ascii-field').forEach(el => aio.observe(el));
  }
  $$('[data-binary]').forEach(el => {
    let k = 0;
    el.innerHTML = el.dataset.binary.split(',').map(row => `<div class="cb-first-screen__binary-row">${row.split('').map(d => `<span class="cb-first-screen__binary-digit" style="animation-delay:-${((k++ * 14.6) % 40).toFixed(2)}s">${d}</span>`).join('')}</div>`).join('');
  });

  /* ---------- armed sections (play CSS animations on first view) ---------- */
  // job market: plays once the chart is >=90% visible (or fills 80% of the viewport); community: at 30% visible
  if ('IntersectionObserver' in window && !reduce) $$('[data-armable]').forEach(s => {
    const name = s.dataset.armable, jm = name === 'cb-jobmarket';
    s.classList.add(name + '--armed');
    const target = (jm && $('.cb-jobmarket__chart', s)) || s;
    const io = new IntersectionObserver(es => es.forEach(e => {
      const ok = jm ? (e.intersectionRatio >= 0.9 || e.intersectionRect.height >= innerHeight * 0.8) : e.intersectionRatio >= 0.3;
      if (e.isIntersecting && ok) { s.classList.add(name + '--play'); io.unobserve(e.target); }
    }), { threshold: jm ? [0, 0.5, 0.9, 1] : [0, 0.3, 0.6] });
    io.observe(target);
  });

  /* ---------- tabs (programs) ---------- */
  $$('[data-tabs]').forEach(bar => {
    const root = bar.closest('section'), sel = $('[data-tabs-select]', root);
    const show = id => {
      $$('[data-tab]', bar).forEach(b => { const on = b.dataset.tab === id; b.classList.toggle('cb-programs__tab--active', on); b.setAttribute('aria-selected', String(on)); });
      $$('[data-panel]', root).forEach(p => p.hidden = p.dataset.panel !== id);
      if (sel) sel.value = id;
    };
    bar.addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) show(b.dataset.tab); });
    sel && sel.addEventListener('change', () => show(sel.value));
  });

  /* ---------- carousels: native scroll tracks + arrows + drag ----------
     stride = offset between the first two cards; arrows disabled within 4px of either end.
     instructors / grads: arrows tween scrollLeft 300ms easeInOutQuad to the next index;
     projects (and others): native smooth scroll to the rounded index +-1. Mouse drag: 3px threshold. */
  const easeIO = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  $$('[data-carousel]').forEach(c => {
    const track = $('[data-track]', c), prev = $('[data-prev]', c), next = $('[data-next]', c);
    if (!track) return;
    const tween = !!c.closest('.cb-instructors, .cb-grads');
    const dragCls = track.classList[0] + '--dragging';
    const stride = () => { const a = track.children[0], b = track.children[1]; return (a && b ? b.offsetLeft - a.offsetLeft : a ? a.offsetWidth : 1) || 1; };
    let raf = null, pending = null, active = 0;
    const upd = () => {
      if (raf != null) return;
      if (pending && Math.abs(track.scrollLeft - pending.to) < 1) pending = null;
      const max = track.scrollWidth - track.clientWidth;
      active = Math.round(track.scrollLeft / stride());
      if (prev) { prev.disabled = !(track.scrollLeft > 4); prev.setAttribute('aria-disabled', String(prev.disabled)); }
      if (next) { next.disabled = !(track.scrollLeft < max - 4); next.setAttribute('aria-disabled', String(next.disabled)); }
    };
    const goto = i => {
      i = Math.max(0, Math.min(i, track.children.length - 1)); active = i;
      const to = Math.min(i * stride(), track.scrollWidth - track.clientWidth);
      if (raf != null) { cancelAnimationFrame(raf); raf = null; }
      if (reduce) { track.scrollLeft = to; return; }
      const from = track.scrollLeft, d = to - from; if (Math.abs(d) < 1) { upd(); return; }
      const t0 = performance.now();
      const f = now => { const t = Math.min(1, (now - t0) / 300); track.scrollLeft = from + d * easeIO(t); if (t < 1) raf = requestAnimationFrame(f); else { raf = null; upd(); } };
      raf = requestAnimationFrame(f);
    };
    const byStep = dir => {
      const cur = track.scrollLeft, p = pending, base = p && (cur - p.from) * (p.to - cur) >= 0 ? p.to : cur, st = stride();
      const to = Math.min(Math.max(0, Math.round(base / st) + dir) * st, track.scrollWidth - track.clientWidth);
      pending = { from: cur, to }; track.scrollTo({ left: to, behavior: reduce ? 'auto' : 'smooth' });
    };
    prev && prev.addEventListener('click', () => tween ? goto(active - 1) : byStep(-1));
    next && next.addEventListener('click', () => tween ? goto(active + 1) : byStep(1));
    track.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd(); setTimeout(upd, 600);
    let drag = null;
    const end = () => { if (drag && drag.on) { drag.on = false; track.classList.remove(dragCls); } };
    track.addEventListener('pointerdown', e => { pending = null; if (e.pointerType !== 'mouse' || e.button !== 0) return; if (raf != null) { cancelAnimationFrame(raf); raf = null; } drag = { on: true, x: e.clientX, s: track.scrollLeft, moved: false }; track.classList.add(dragCls); });
    track.addEventListener('pointermove', e => { if (!drag || !drag.on) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 3) drag.moved = true; track.scrollLeft = drag.s - dx; });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => track.addEventListener(t, end));
    track.addEventListener('click', e => { if (drag && drag.moved) { e.preventDefault(); e.stopPropagation(); drag.moved = false; } }, true);
  });
  // drag-to-scroll for the story timeline
  $$('.cb-story__scroller').forEach(el => {
    let d = null;
    el.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button !== 0) return; d = { x: e.clientX, s: el.scrollLeft }; el.classList.add('cb-story__scroller--dragging'); });
    el.addEventListener('pointermove', e => { if (d) el.scrollLeft = d.s - (e.clientX - d.x); });
    const end = () => { if (!d) return; d = null; el.classList.remove('cb-story__scroller--dragging'); };
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => el.addEventListener(t, end));
  });

  /* ---------- media marquee: 61px/s auto-scroll at >=1280px (paused on hover/focus), arrows step one item ---------- */
  $$('[data-marquee]').forEach(vp => {
    const sec = vp.closest('section'), prev = $('[data-prev]', sec), next = $('[data-next]', sec), track = $('.cb-media-section__track', vp);
    const wide = matchMedia('(min-width: 1280px)');
    const stride = () => { const a = $('.cb-media-section__item', vp), b = a && a.nextElementSibling; return a && b ? b.offsetLeft - a.offsetLeft : a ? a.offsetWidth : 300; };
    const half = () => (vp.scrollWidth + (parseFloat(getComputedStyle(track).columnGap) || 0)) / 2;
    let raf = 0, last = 0, pos = 0, held = false;
    const upd = () => { if (prev) prev.disabled = !(vp.scrollLeft > 4); if (next) next.disabled = !(vp.scrollLeft < vp.scrollWidth - vp.clientWidth - 4); };
    const frame = t => { const h = half(); if (last && !held && h > 0) { pos += (t - last) / 1000 * 61; if (pos >= h) pos %= h; vp.scrollLeft = pos; } last = t; raf = requestAnimationFrame(frame); };
    const resync = () => { pos = vp.scrollLeft; last = 0; };
    const start = () => { if (raf || !wide.matches || reduce) return; held = false; resync(); raf = requestAnimationFrame(frame); };
    const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; };
    vp.addEventListener('pointerenter', () => held = true); vp.addEventListener('pointerleave', () => { held = false; resync(); });
    vp.addEventListener('focusin', () => held = true); vp.addEventListener('focusout', () => { held = false; resync(); });
    wide.addEventListener('change', () => { stop(); start(); upd(); });
    vp.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd);
    const jump = d => { const st = stride(), i = Math.max(0, Math.round(vp.scrollLeft / st) + d); held = true; vp.scrollTo({ left: i * st, behavior: reduce ? 'auto' : 'smooth' }); setTimeout(() => { held = false; resync(); }, 450); };
    prev && prev.addEventListener('click', () => jump(-1)); next && next.addEventListener('click', () => jump(1));
    upd(); start();
  });

  /* ---------- platform: <768px one tile at a time, auto-advancing every 9.22s with a progress bar (tap halves / swipe to change);
     768-1279px horizontal scroller with arrows; starts once the deck's top reaches mid-viewport ---------- */
  $$('[data-bento]').forEach(el => {
    const sec = el.closest('section'), prevBtn = $('.cb-platform__nav-prev', sec), nextBtn = $('.cb-platform__nav-next', sec);
    const wideMq = matchMedia('(min-width: 768px)'), DURATION = 9220;
    let tiles = [], current = 0, startT = 0, raf = 0, playing = false;
    const collect = () => { tiles = [...el.children].filter(t => t.classList.contains('cb-platform__tile') && getComputedStyle(t).display !== 'none'); };
    const setActive = i => { if (!tiles.length) return; current = ((i % tiles.length) + tiles.length) % tiles.length; tiles.forEach((t, j) => t.classList.toggle('cb-platform__tile--active', j === current)); startT = 0; };
    const apply = fill => tiles.forEach((t, j) => t.style.setProperty('--pf', (j < current ? 1 : j > current ? 0 : fill).toFixed(3)));
    const frame = ts => { if (!playing) return; if (!startT) startT = ts; const fill = Math.min(1, (ts - startT) / DURATION); apply(fill); if (fill >= 1) setActive(current + 1); raf = requestAnimationFrame(frame); };
    const play = () => { if (wideMq.matches) return; collect(); if (tiles.length < 2) return; if (current >= tiles.length) current = 0; setActive(current); if (playing || reduce) return; playing = true; startT = 0; raf = requestAnimationFrame(frame); };
    const stop = () => { playing = false; if (raf) cancelAnimationFrame(raf); raf = 0; };
    let px = 0, py = 0, down = false;
    el.addEventListener('pointerdown', e => { if (wideMq.matches) return; px = e.clientX; py = e.clientY; down = true; }, { passive: true });
    el.addEventListener('pointerup', e => {
      if (!down || wideMq.matches) return; down = false; const dx = e.clientX - px, dy = e.clientY - py;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) setActive(current + (dx < 0 ? 1 : -1));
      else if (Math.abs(dx) < 10 && Math.abs(dy) < 10) { const r = el.getBoundingClientRect(); setActive(current + ((e.clientX - r.left) > r.width / 2 ? 1 : -1)); }
    }, { passive: true });
    addEventListener('resize', () => { if (wideMq.matches) { stop(); tiles.forEach(t => { t.classList.remove('cb-platform__tile--active'); t.style.removeProperty('--pf'); }); } else play(); });
    if (wideMq.matches) { collect(); } else { collect(); setActive(0); }
    if ('IntersectionObserver' in window) new IntersectionObserver(en => en.forEach(e => e.isIntersecting ? play() : stop()), { threshold: 0, rootMargin: '0px 0px -50% 0px' }).observe(el); else play();
    const stride = () => { const a = el.children[0], b = el.children[1]; return a && b ? b.offsetLeft - a.offsetLeft : el.clientWidth; };
    const updateNav = () => { if (!prevBtn || !nextBtn) return; const pl = parseFloat(getComputedStyle(el).paddingLeft) || 0, max = el.scrollWidth - el.clientWidth; prevBtn.disabled = el.scrollLeft <= pl + 4; nextBtn.disabled = el.scrollLeft >= max - 4; };
    if (prevBtn && nextBtn) {
      prevBtn.addEventListener('click', () => el.scrollBy({ left: -stride(), behavior: 'smooth' }));
      nextBtn.addEventListener('click', () => el.scrollBy({ left: stride(), behavior: 'smooth' }));
      el.addEventListener('scroll', updateNav, { passive: true }); addEventListener('resize', updateNav); updateNav();
    }
  });

  /* ---------- typing input (WhatsApp tile): 55ms/char type, 1.5s hold, 28ms/char delete, .55s placeholder gap; blinking caret; runs only in view ---------- */
  $$('[data-dot-input]').forEach(wrap => {
    const textEl = $('.cb-platform__dot-text', wrap), caretEl = $('.cb-platform__dot-caret', wrap);
    let qs = []; try { qs = JSON.parse(wrap.dataset.questions || '[]'); } catch (e) { }
    if (!textEl || !caretEl || !qs.length) return;
    const PH = (document.documentElement.lang || 'es').startsWith('es') ? 'Escribí un mensaje…' : 'Type a message…';
    const setPh = on => wrap.classList.toggle('cb-platform__dot-input--placeholder', on);
    if (reduce) { setPh(false); textEl.textContent = qs[0]; caretEl.style.opacity = '0'; return; }
    const list = []; let tt = 0;
    qs.forEach(q => { const len = q.length, typeEnd = tt + Math.max(1.4, len * 0.055), holdEnd = typeEnd + 1.5, delEnd = holdEnd + Math.max(0.5, len * 0.028), end = delEnd + 0.55; list.push({ q, s: tt, typeEnd, holdEnd, delEnd, end }); tt = end; });
    const LOOP = tt; let start = null, raf = 0, running = false;
    const frame = now => {
      if (start === null) start = now; const t = ((now - start) / 1000) % LOOP; let text = PH, ph = true, caret = false;
      for (const e of list) if (t >= e.s && t < e.end) { const len = e.q.length;
        if (t < e.typeEnd) { text = e.q.slice(0, Math.min(len, Math.floor((t - e.s) / (e.typeEnd - e.s) * (len + 1)))); ph = false; caret = true; }
        else if (t < e.holdEnd) { text = e.q; ph = false; caret = true; }
        else if (t < e.delEnd) { text = e.q.slice(0, len - Math.min(len, Math.floor((t - e.holdEnd) / (e.delEnd - e.holdEnd) * (len + 1)))); ph = !text.length; caret = true; }
        break; }
      setPh(ph); textEl.textContent = ph ? PH : text; caretEl.style.opacity = caret && Math.sin(t * 9) > -0.25 ? '1' : '0';
      raf = requestAnimationFrame(frame);
    };
    const play = () => { if (running) return; running = true; start = null; raf = requestAnimationFrame(frame); };
    const stop = () => { running = false; if (raf) cancelAnimationFrame(raf); };
    const root = wrap.closest('.cb-platform__tile') || wrap;
    if ('IntersectionObserver' in window) new IntersectionObserver(en => en.forEach(e => e.isIntersecting ? play() : stop()), { threshold: 0.15 }).observe(root); else play();
  });

  /* ---------- story scatter twinkle ---------- */
  $$('.cb-story__scatter').forEach(s => s.classList.add('cb-story__scatter--on'));

  /* ---------- inline countdown (career pages) ---------- */
  $$('[data-countdown]').forEach(el => {
    const end = new Date(el.dataset.countdown).getTime();
    const f = () => { let s = Math.max(0, Math.floor((end - Date.now()) / 1000)); const d = Math.floor(s / 86400); s -= d * 86400; const h = Math.floor(s / 3600); s -= h * 3600; const m = Math.floor(s / 60); s -= m * 60;
      [['d', d], ['h', h], ['m', m], ['s', s]].forEach(([k, v]) => $$(`[data-cd="${k}"]`, el).forEach(n => n.textContent = String(v).padStart(k === 'd' ? 1 : 2, '0'))); };
    f(); setInterval(f, 1000);
  });

  /* ---------- career pages: slider navs (300ms 'ease' slide, as the 300ms swiper), locked when nothing overflows ---------- */
  const easeCss = t => { // cubic-bezier(.25,.1,.25,1)
    let lo = 0, hi = 1, x = t;
    for (let k = 0; k < 18; k++) { x = (lo + hi) / 2; const bx = 3 * .25 * x * (1 - x) * (1 - x) + 3 * .25 * x * x * (1 - x) + x * x * x; if (bx < t) lo = x; else hi = x; }
    return 3 * .1 * x * (1 - x) * (1 - x) + 3 * x * x * (1 - x) + x * x * x;
  };
  const slideTo = (sc, to) => {
    if (sc.cbRaf) cancelAnimationFrame(sc.cbRaf);
    if (reduce) { sc.scrollLeft = to; return; }
    const from = sc.scrollLeft, d = to - from, t0 = performance.now();
    sc.style.scrollSnapType = 'none'; sc.style.scrollBehavior = 'auto'; // snap/smooth would swallow the per-frame steps
    const f = now => { const t = Math.min(1, (now - t0) / 300); sc.scrollLeft = from + d * easeCss(t); if (t < 1) sc.cbRaf = requestAnimationFrame(f); else { sc.cbRaf = 0; sc.style.scrollSnapType = ''; sc.style.scrollBehavior = ''; } };
    sc.cbRaf = requestAnimationFrame(f);
  };
  const ARROW_L = 'M19 12H5m0 0 6 6m-6-6 6-6', ARROW_R = 'M5 12h14m0 0-6-6m6 6-6 6';
  const mkBtn = dir => '<div><div role="button" tabindex="0" aria-label="' + (dir < 0 ? 'Anterior' : 'Siguiente') + '" class="button-main button-main_size_l button-main_color_secondary button-main_iconPosition_' + (dir < 0 ? 'left' : 'right') + ' withoutLabel block-featured-1__swiper-button"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" class="svg-icon ' + (dir < 0 ? 'left' : 'right') + '"><path d="' + (dir < 0 ? ARROW_L : ARROW_R) + '" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></div></div>';
  $$('.block-featured-1__swiper').forEach(sw => { // mobile nav + bullets (shown <768px by the block CSS)
    if (sw.parentElement.querySelector('.block-featured-1__swiper-nav')) return;
    const n = $$('.block-featured-1-item', sw).length; if (n < 2) return;
    sw.insertAdjacentHTML('afterend', '<div class="block-featured-1__swiper-nav">' + mkBtn(-1) + '<div class="block-featured-1__swiper-pagination swiper-pagination-clickable swiper-pagination-bullets swiper-pagination-horizontal">' + '<span class="swiper-pagination-bullet"></span>'.repeat(n) + '</div>' + mkBtn(1) + '</div>');
  });
  $$('.block-about-course-1__swiper, .block-featured-1__swiper').forEach(sw => {
    const nav = [...sw.parentElement.children].find(e => /__swiper-nav$/.test(e.classList[0] || '')); if (!nav) return;
    const sc = [...sw.querySelectorAll('*')].find(e => /auto|scroll/.test(getComputedStyle(e).overflowX)) || sw;
    const wraps = [...nav.children].filter(e => !e.classList.contains('swiper-pagination-bullets'));
    const bullets = $$('.swiper-pagination-bullet', nav);
    const step = () => { const a = sc.children[0], b = sc.children[1]; return (a && b ? b.offsetLeft - a.offsetLeft : sc.clientWidth) || 1; };
    const idx = () => Math.round(sc.scrollLeft / step());
    const upd = () => {
      const max = sc.scrollWidth - sc.clientWidth, lock = max <= 2;
      wraps.forEach((w, k) => { w.classList.toggle('swiper-button-lock', lock); w.classList.toggle('swiper-button-disabled', lock || (k === 0 ? sc.scrollLeft <= 2 : sc.scrollLeft >= max - 2)); });
      bullets.forEach((b, k) => b.classList.toggle('swiper-pagination-bullet-active', k === Math.min(idx(), bullets.length - 1)));
    };
    const go = i => slideTo(sc, Math.max(0, Math.min(i * step(), sc.scrollWidth - sc.clientWidth)));
    wraps.forEach((w, k) => w.addEventListener('click', () => { if (!w.classList.contains('swiper-button-disabled')) go(idx() + (k === 0 ? -1 : 1)); }));
    bullets.forEach((b, k) => b.addEventListener('click', () => go(k)));
    sc.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd(); setTimeout(upd, 500);
  });

  /* ---------- accordions with single-open groups (career curriculum / faq) ---------- */
  $$('[data-acc]').forEach(btn => btn.addEventListener('click', () => {
    const item = btn.closest('[data-acc-item]'); const open = !item.classList.contains('is-open');
    item.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', String(open));
  }));
})();
/* v2: header over the full-bleed hero turns solid after scrolling */
(function () {
  const h = document.querySelector('.cb-header--bs'); if (!h) return;
  const f = () => h.classList.toggle('is-scrolled', scrollY > 28);
  addEventListener('scroll', f, { passive: true }); f();
})();
