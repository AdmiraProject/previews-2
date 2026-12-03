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
  $$('[data-binary]').forEach(el => {
    let k = 0;
    el.innerHTML = el.dataset.binary.split(',').map(row => `<div class="cb-first-screen__binary-row">${row.split('').map(d => `<span class="cb-first-screen__binary-digit" style="animation-delay:-${((k++ * 14.6) % 40).toFixed(2)}s">${d}</span>`).join('')}</div>`).join('');
  });

  /* ---------- armed sections (play CSS animations on first view) ---------- */
  const armables = $$('[data-armable]');
  armables.forEach(s => s.classList.add(s.dataset.armable + '--armed'));
  const play = s => s.classList.add(s.dataset.armable + '--play');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { play(e.target); io.unobserve(e.target); } }), { threshold: 0.25 });
    armables.forEach(s => io.observe(s));
  } else armables.forEach(play);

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

  /* ---------- carousels: native scroll tracks + arrows + drag ---------- */
  $$('[data-carousel]').forEach(c => {
    const track = $('[data-track]', c), prev = $('[data-prev]', c), next = $('[data-next]', c);
    if (!track) return;
    const step = () => { const k = track.children[0]; if (!k) return 300; const g = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 16; return k.getBoundingClientRect().width + g; };
    const upd = () => {
      const max = track.scrollWidth - track.clientWidth - 2;
      if (prev) { prev.disabled = track.scrollLeft <= 2; prev.setAttribute('aria-disabled', String(prev.disabled)); }
      if (next) { next.disabled = track.scrollLeft >= max; next.setAttribute('aria-disabled', String(next.disabled)); }
    };
    prev && prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    next && next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
    track.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd(); setTimeout(upd, 600);
    let down = false, x0 = 0, s0 = 0, moved = false;
    track.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; x0 = e.clientX; s0 = track.scrollLeft; });
    addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - x0; if (Math.abs(dx) > 4) { moved = true; track.classList.add('is-dragging'); } track.scrollLeft = s0 - dx; });
    addEventListener('pointerup', () => { down = false; setTimeout(() => track.classList.remove('is-dragging'), 0); });
    track.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  });
  // drag-to-scroll for story scroller
  $$('.cb-story__scroller').forEach(track => {
    let down = false, x0 = 0, s0 = 0;
    track.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; x0 = e.clientX; s0 = track.scrollLeft; });
    addEventListener('pointermove', e => { if (down) track.scrollLeft = s0 - (e.clientX - x0); });
    addEventListener('pointerup', () => { down = false; });
  });

  /* ---------- media marquee (desktop auto-scroll, arrows) ---------- */
  $$('[data-marquee]').forEach(vp => {
    const sec = vp.closest('section'), prev = $('[data-prev]', sec), next = $('[data-next]', sec);
    let paused = false, last = 0;
    if (prev) prev.disabled = false;
    const half = () => vp.scrollWidth / 2;
    function tick(t) {
      if (!paused && innerWidth >= 768 && !reduce && last) { vp.scrollLeft += (t - last) * 0.03; if (vp.scrollLeft >= half()) vp.scrollLeft -= half(); }
      last = t; requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    vp.addEventListener('mouseenter', () => paused = true); vp.addEventListener('mouseleave', () => paused = false);
    const jump = d => { const it = vp.querySelector('li'); const w = it ? it.getBoundingClientRect().width + 120 : 300; vp.scrollBy({ left: d * w, behavior: 'smooth' }); };
    prev && prev.addEventListener('click', () => jump(-1)); next && next.addEventListener('click', () => jump(1));
  });

  /* ---------- platform: mobile tile carousel + progress ---------- */
  $$('[data-bento]').forEach(b => {
    const tiles = $$('.cb-platform__tile', b).filter(t => !t.classList.contains('cb-platform__tile--classroom'));
    const sec = b.closest('section'), prev = $('[data-prev]', sec), next = $('[data-next]', sec);
    let i = 0;
    const show = k => { i = (k + tiles.length) % tiles.length; tiles.forEach((t, j) => t.classList.toggle('cb-platform__tile--active', j === i)); if (prev) prev.disabled = i === 0; if (next) next.disabled = i === tiles.length - 1; };
    prev && prev.addEventListener('click', () => show(i - 1)); next && next.addEventListener('click', () => show(i + 1)); show(0);
  });

  /* ---------- typing input (WhatsApp tile) ---------- */
  $$('[data-dot-input]').forEach(el => {
    let qs = []; try { qs = JSON.parse(el.dataset.questions); } catch (e) { }
    const out = $('.cb-platform__dot-text', el); let qi = 0, ci = 0, dir = 1;
    if (!qs.length || reduce) { out.textContent = qs[0] || ''; return; }
    (function step() {
      const q = qs[qi]; ci += dir; out.textContent = q.slice(0, ci);
      let wait = dir > 0 ? 55 : 22;
      if (ci >= q.length) { dir = -1; wait = 1800; }
      if (ci <= 0 && dir < 0) { dir = 1; qi = (qi + 1) % qs.length; wait = 400; }
      setTimeout(step, wait);
    })();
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
