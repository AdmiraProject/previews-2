/* Colegio Universitario Boston — v3 interactions: header, mega panels, mobile menu, catalogue filters,
   school selector, recap "more", sub-nav + scroll-spy, success-story tabs, FAQ accordion, 101 tabs, form helpers. */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const hdr = $('#hdr');
  const blur = $('[data-blur]');

  /* ---- header: translucent on the hero, solid once scrolled ---- */
  const onScroll = () => { if (hdr) hdr.classList.toggle('is-solid', scrollY > 40); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---- mega panels (open on click) ---- */
  let open = null;
  function closePanel() {
    if (!open) return;
    $(`.mega[data-panel="${open}"]`).hidden = true;
    $$('.nav-i[data-dd]').forEach(b => { b.classList.remove('is-on'); b.setAttribute('aria-expanded', 'false'); });
    blur.hidden = true; hdr.classList.remove('is-open'); open = null;
  }
  $$('.nav-i[data-dd]').forEach(b => {
    b.setAttribute('aria-expanded', 'false');
    b.addEventListener('click', e => {
      e.stopPropagation();
      const k = b.dataset.dd, was = open === k;
      closePanel();
      if (was) return;
      $(`.mega[data-panel="${k}"]`).hidden = false; b.classList.add('is-on'); b.setAttribute('aria-expanded', 'true');
      blur.hidden = false; hdr.classList.add('is-open'); open = k;
    });
  });
  document.addEventListener('click', e => { if (open && !e.target.closest('.mega')) closePanel(); if (open && e.target.closest('.mega a')) closePanel(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closePanel(); closeMenu(); closeSel(); } });

  /* ---- mobile menu ---- */
  const mm = $('[data-mm]');
  function closeMenu() { if (mm && !mm.hidden) { mm.hidden = true; document.documentElement.style.overflow = ''; } }
  $$('[data-menu]').forEach(b => b.addEventListener('click', () => {
    if (mm.hidden) { mm.hidden = false; document.documentElement.style.overflow = 'hidden'; } else closeMenu();
  }));
  $$('[data-mm-close], .mm [data-enroll]').forEach(a => a.addEventListener('click', closeMenu));

  /* ---- catalogue: level tabs × school selector × show more ---- */
  const rows = $$('[data-rows] .row');
  const LIMIT = 6;
  let tab = 'a', school = '', expanded = false;
  const more = $('[data-more]'), empty = $('[data-empty]');
  function render() {
    const vis = rows.filter(r => r.dataset.t === tab && (!school || r.dataset.s === school));
    rows.forEach(r => r.hidden = true);
    vis.forEach((r, i) => r.hidden = !expanded && i >= LIMIT);
    if (more) { more.hidden = vis.length <= LIMIT; more.classList.toggle('is-open', expanded); more.firstChild.textContent = expanded ? more.dataset.less : more.dataset.moreL; }
    if (empty) empty.hidden = vis.length > 0;
    const last = vis.filter(r => !r.hidden).pop(); rows.forEach(r => r.classList.toggle('is-last', r === last));
  }
  if (rows.length) {
    if (more) { more.dataset.moreL = more.firstChild.textContent; more.dataset.less = document.documentElement.lang === 'en' ? 'Show Less' : 'Mostrar menos'; more.addEventListener('click', () => { expanded = !expanded; render(); }); }
    $$('.tab[data-tab]').forEach(t => t.addEventListener('click', () => {
      $$('.tab[data-tab]').forEach(x => { x.classList.toggle('is-on', x === t); x.setAttribute('aria-selected', x === t); });
      tab = t.dataset.tab; expanded = false; render();
    }));
    render();
  }
  /* school selector (inline dropdown in the heading) */
  const sel = $('[data-csel]');
  function closeSel() { if (sel) $('.csel-m', sel).hidden = true; }
  if (sel) {
    const menu = $('.csel-m', sel), lbl = $('[data-csel-l]', sel), dot = $('.csel-b .dot', sel);
    $('.csel-b', sel).addEventListener('click', e => { e.stopPropagation(); menu.hidden = !menu.hidden; });
    $$('[data-school]', sel).forEach(b => b.addEventListener('click', () => {
      $$('[data-school]', sel).forEach(x => x.classList.toggle('is-on', x === b));
      school = b.dataset.school; lbl.textContent = b.textContent.trim(); dot.style.setProperty('--dc', $('.dot', b).style.getPropertyValue('--dc'));
      menu.hidden = true;
      // jump to the tab that has rows of this school
      if (school && !rows.some(r => r.dataset.t === tab && r.dataset.s === school)) {
        const other = rows.find(r => r.dataset.s === school); if (other) { const t = $(`.tab[data-tab="${other.dataset.t}"]`); t && t.click(); return; }
      }
      expanded = false; render();
    }));
    document.addEventListener('click', e => { if (!e.target.closest('[data-csel]')) closeSel(); });
  }

  /* ---- recent events: view more ---- */
  const rm = $('[data-rec-more]');
  if (rm) rm.addEventListener('click', () => { $$('.rcp.is-more').forEach(x => x.hidden = false); rm.hidden = true; });

  /* ---- event cards: hover reveals the photo; keep the first one on ---- */
  $$('.evs-l .evc').forEach(c => c.addEventListener('mouseenter', () => $$('.evs-l .evc').forEach(x => x.classList.toggle('is-on', x === c))));

  /* ---- career page: sub-nav after the hero, scroll-spy, main header returns on scroll up ---- */
  const snav = $('[data-snav]');
  if (snav) {
    const hero = $('.phero'); let lastY = scrollY;
    const links = $$('.snav-tabs a');
    const secs = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
    const tick = () => {
      const y = scrollY, past = y > hero.offsetHeight - 82, down = y > lastY;
      if (!past) snav.classList.remove('is-on');
      else if (down) snav.classList.add('is-on');
      else if (y < lastY - 4) snav.classList.remove('is-on');
      lastY = y;
      let cur = null; secs.forEach(s => { if (s.getBoundingClientRect().top < 140) cur = s.id; });
      links.forEach(a => a.classList.toggle('is-on', a.getAttribute('href') === '#' + cur));
    };
    addEventListener('scroll', tick, { passive: true }); tick();
    links.forEach(a => a.addEventListener('click', () => setTimeout(() => snav.classList.add('is-on'), 600)));
    const jb = $('[data-jump]');
    if (jb) {
      const menu = document.createElement('div'); menu.className = 'csel-m'; menu.hidden = true;
      menu.innerHTML = links.map(a => `<button type="button" data-href="${a.getAttribute('href')}">${a.textContent}</button>`).join('');
      jb.appendChild(menu);
      jb.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-href]'); if (b) { menu.hidden = true; $(b.dataset.href).scrollIntoView({ behavior: 'smooth' }); return; } menu.hidden = !menu.hidden; });
      document.addEventListener('click', () => menu.hidden = true);
    }
  }

  /* ---- success stories tabs ---- */
  const sp = $$('[data-suc]'), st = $$('[data-suc-tab]');
  if (sp.length) {
    let i = 0;
    const go = n => { i = (n + sp.length) % sp.length; sp.forEach((p, k) => p.classList.toggle('is-on', k === i)); st.forEach((t, k) => t.classList.toggle('is-on', k === i)); };
    st.forEach(t => t.addEventListener('click', () => go(+t.dataset.sucTab)));
    const p = $('[data-suc-prev]'), n = $('[data-suc-next]');
    p && p.addEventListener('click', () => go(i - 1)); n && n.addEventListener('click', () => go(i + 1));
  }

  /* ---- FAQ accordion ---- */
  $$('.acc-q').forEach(q => q.addEventListener('click', () => {
    const it = q.closest('.acc-i'), on = !it.classList.contains('is-open');
    it.classList.toggle('is-open', on); q.setAttribute('aria-expanded', on);
  }));

  /* ---- 101 explainer tabs ---- */
  const xt = $$('[data-x]'), xp = $$('[data-xp]');
  if (xt.length) {
    let i = 0;
    const go = n => { i = (n + xt.length) % xt.length; xt.forEach((t, k) => t.classList.toggle('is-on', k === i)); xp.forEach((p, k) => p.classList.toggle('is-on', k === i)); };
    xt.forEach(t => t.addEventListener('click', () => go(+t.dataset.x)));
    const p = $('[data-x-prev]'), n = $('[data-x-next]');
    p && p.addEventListener('click', () => go(i - 1)); n && n.addEventListener('click', () => go(i + 1));
  }

  /* ---- inline forms: first + last name → name; floating labels on selects ---- */
  $$('form[data-enroll-inline]').forEach(f => {
    const first = $('[name=first]', f), last = $('[name=last]', f), full = $('[name=name]', f);
    const sync = () => { full.value = [first.value.trim(), last.value.trim()].filter(Boolean).join(' '); };
    [first, last].forEach(x => x && x.addEventListener('input', sync));
    f.addEventListener('submit', sync, true);
    $$('select', f).forEach(s => { const upd = () => s.closest('.fl').classList.toggle('is-filled', !!s.value); s.addEventListener('change', upd); upd(); });
  });
})();
