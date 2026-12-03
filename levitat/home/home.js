/* Levitat home — carousels, testimonial focus, project filter, drawer, language menu, count-up. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- carousels ---------- */
  function visibleItems(track) { return $$(':scope > li', track).filter(li => !li.hidden); }
  function nearestIndex(track) {
    const items = visibleItems(track); if (!items.length) return 0;
    const c = track.getBoundingClientRect(); const mid = c.left + c.width / 2;
    let best = 0, d = Infinity;
    items.forEach((it, i) => { const r = it.getBoundingClientRect(); const dd = Math.abs(r.left + r.width / 2 - mid); if (dd < d) { d = dd; best = i; } });
    return best;
  }
  function goTo(track, i) {
    const items = visibleItems(track); if (!items.length) return;
    i = Math.max(0, Math.min(items.length - 1, i));
    const it = items[i];
    const left = it.offsetLeft - (track.clientWidth - it.offsetWidth) / 2;
    track.scrollTo({ left, behavior: reduce ? 'auto' : 'smooth' });
  }
  $$('[data-carousel]').forEach(car => {
    const track = $('[data-track]', car); if (!track) return;
    const section = car.closest('section') || car.parentElement;
    const dots = $('[data-dots]', section);
    const prev = $('[data-dir="-1"]', car), next = $('[data-dir="1"]', car);
    const isTesti = car.hasAttribute('data-active');
    const update = () => {
      const items = visibleItems(track); const i = nearestIndex(track);
      const atStart = track.scrollLeft <= 2, atEnd = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
      if (prev) prev.disabled = atStart || i === 0;
      if (next) next.disabled = atEnd || i === items.length - 1;
      if (dots) $$('button', dots).forEach((b, k) => b.setAttribute('aria-current', k === i ? 'true' : 'false'));
      if (isTesti) items.forEach((it, k) => {
        it.classList.toggle('is-inactive', k !== i);
        const v = $('video', it);
        if (v && k !== i && !v.paused && it.classList.contains('is-sound')) { v.muted = true; it.classList.remove('is-sound'); }
      });
    };
    const buildDots = () => {
      if (!dots) return;
      dots.innerHTML = visibleItems(track).map((_, k) => `<button type="button" aria-label="${k + 1}"></button>`).join('');
      $$('button', dots).forEach((b, k) => b.addEventListener('click', () => goTo(track, k)));
    };
    car._rebuild = () => { buildDots(); update(); };
    prev && prev.addEventListener('click', () => goTo(track, nearestIndex(track) - 1));
    next && next.addEventListener('click', () => goTo(track, nearestIndex(track) + 1));
    let raf; track.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); }, { passive: true });
    addEventListener('resize', update);
    if (isTesti) $$(':scope > li', track).forEach((li, k) => li.addEventListener('click', e => {
      if (li.classList.contains('is-inactive')) { e.preventDefault(); e.stopPropagation(); goTo(track, visibleItems(track).indexOf(li)); }
    }, true));
    buildDots(); update();
  });

  /* ---------- project filter ---------- */
  const form = $('#lv-search'), opps = $('#proyectos');
  if (form && opps) {
    const es = document.documentElement.lang.startsWith('es');
    const status = $('.lv-opps__status', opps);
    const car = $('[data-carousel]', opps); const track = $('[data-track]', car);
    const items = $$(':scope > li', track);
    const apply = (scroll) => {
      const f = Object.fromEntries(new FormData(form));
      let n = 0;
      items.forEach(li => {
        const ok = (!f.dev || li.dataset.dev.split(' ').includes(f.dev)) &&
          (!f.tipo || li.dataset.tipo.split(' ').includes(f.tipo)) &&
          (!f.uso || li.dataset.uso.split(' ').includes(f.uso));
        li.hidden = !ok; if (ok) n++;
      });
      const any = f.dev || f.tipo || f.uso;
      if (!n) { items.forEach(li => { li.hidden = false; }); }
      if (any) {
        status.hidden = false;
        status.innerHTML = (n ? (es ? `${n} ${n === 1 ? 'resultado' : 'resultados'} para tu búsqueda.` : `${n} ${n === 1 ? 'result' : 'results'} for your search.`)
          : (es ? 'No hay coincidencias exactas; te mostramos todo.' : 'No exact matches; showing everything.')) +
          `<button type="button">${es ? 'Ver todos' : 'See all'}</button>`;
        $('button', status).addEventListener('click', () => { form.reset(); apply(false); });
      } else { status.hidden = true; status.textContent = ''; }
      track.scrollLeft = 0; car._rebuild && car._rebuild();
      if (scroll) opps.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    };
    form.addEventListener('submit', e => { e.preventDefault(); apply(true); });
    $$('select', form).forEach(s => s.addEventListener('change', () => apply(false)));
  }

  /* ---------- mobile drawer ---------- */
  const menuBtn = $('.lv-header__menu'), drawer = $('#lv-drawer');
  if (menuBtn && drawer) {
    const open = v => { drawer.hidden = !v; menuBtn.setAttribute('aria-expanded', String(v)); document.body.style.overflow = v ? 'hidden' : ''; if (v) $('.lv-drawer__close', drawer).focus(); };
    menuBtn.addEventListener('click', () => open(true));
    drawer.addEventListener('click', e => { if (e.target === drawer || e.target.closest('.lv-drawer__close') || e.target.closest('a')) open(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !drawer.hidden) open(false); });
  }

  /* ---------- language menu ---------- */
  const lang = $('.lv-lang');
  if (lang) document.addEventListener('click', e => { if (lang.open && !lang.contains(e.target)) lang.open = false; });

  /* ---------- interactive map on request (static schematic stays underneath) ---------- */
  $$('.lv-map').forEach(m => {
    const b = $('[data-map-load]', m); if (!b) return;
    b.addEventListener('click', () => {
      const f = document.createElement('iframe');
      f.src = m.dataset.mapSrc; f.title = m.dataset.mapTitle; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
      m.insertBefore(f, m.firstChild); m.classList.add('is-live');
    });
  });

  /* ---------- count-up stats ---------- */
  const nums = $$('[data-count]');
  if (nums.length && 'IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting) return; io.unobserve(en.target);
      const el = en.target, end = parseFloat(el.dataset.count), pre = el.dataset.prefix || '', dec = (el.dataset.count.split('.')[1] || '').length;
      const t0 = performance.now(), dur = 1400;
      const step = now => { const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = pre + (end * e).toFixed(dec); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }), { threshold: .5 });
    nums.forEach(n => io.observe(n));
  }
})();
