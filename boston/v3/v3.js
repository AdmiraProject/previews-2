/* Colegio Universitario Boston — v3 interactions: header, mega panels, mobile menu, catalogue filters,
   school selector, recap "more", sub-nav + scroll-spy, success-story tabs, FAQ accordion, 101 tabs, form helpers,
   scroll reveals, marquee speed, smooth wheel scrolling. */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const hdr = $('#hdr');
  const blur = $('[data-blur]');
  const RM = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---- header: translucent on the hero, solid from 15% of the viewport height ---- */
  const onScroll = () => { if (hdr) hdr.classList.toggle('is-solid', scrollY >= innerHeight * 0.15); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---- mega panels (open on click) ---- */
  let open = null;
  function closePanel() {
    if (!open) return;
    $(`.mega[data-panel="${open}"]`).hidden = true;
    $$('.nav-i[data-dd]').forEach(b => { b.classList.remove('is-on'); b.setAttribute('aria-expanded', 'false'); });
    blur.classList.remove('is-on'); hdr.classList.remove('is-open'); open = null;
  }
  $$('.nav-i[data-dd]').forEach(b => {
    b.setAttribute('aria-expanded', 'false');
    b.addEventListener('click', e => {
      e.stopPropagation();
      const k = b.dataset.dd, was = open === k;
      closePanel();
      if (was) return;
      $(`.mega[data-panel="${k}"]`).hidden = false; b.classList.add('is-on'); b.setAttribute('aria-expanded', 'true');
      blur.classList.add('is-on'); hdr.classList.add('is-open'); open = k;
    });
  });
  document.addEventListener('click', e => { if (open && !e.target.closest('.mega')) closePanel(); if (open && e.target.closest('.mega a')) closePanel(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closePanel(); closeMenu(); closeSel(); } });

  /* ---- mobile menu ---- */
  const mm = $('[data-mm]');
  let mmT = 0;
  function closeMenu() {
    if (!mm || mm.hidden || !mm.classList.contains('is-in')) return;
    mm.classList.remove('is-in'); document.documentElement.style.overflow = '';
    clearTimeout(mmT); mmT = setTimeout(() => { if (!mm.classList.contains('is-in')) mm.hidden = true; }, RM.matches ? 0 : 300);
  }
  $$('[data-menu]').forEach(b => b.addEventListener('click', () => {
    if (mm.hidden || !mm.classList.contains('is-in')) {
      clearTimeout(mmT); mm.hidden = false; document.documentElement.style.overflow = 'hidden';
      requestAnimationFrame(() => requestAnimationFrame(() => mm.classList.add('is-in')));
    } else closeMenu();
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

  /* ---- career page: sub-nav after the hero, scroll-spy, main header returns on scroll up ---- */
  const snav = $('[data-snav]');
  if (snav) {
    /* shows once the breadcrumb has scrolled 16px past the top, then stays; one underline slides between tabs */
    const crumb = $('.crumb');
    const links = $$('.snav-tabs a');
    const secs = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
    const tabs = $('.snav-tabs'), ul = document.createElement('i'); ul.className = 'snav-ul'; tabs && tabs.appendChild(ul);
    let cur;
    const tick = () => {
      const at = crumb ? crumb.getBoundingClientRect().bottom + scrollY + 16 : 164;
      snav.classList.toggle('is-on', scrollY >= at);
      let c = null; secs.forEach(s => { if (s.getBoundingClientRect().top < 140) c = s.id; });
      if (c === cur) return; cur = c;
      let on = null; links.forEach(a => { const y = a.getAttribute('href') === '#' + c; a.classList.toggle('is-on', y); if (y) on = a; });
      if (on) { ul.style.left = on.offsetLeft + 'px'; ul.style.width = on.offsetWidth + 'px'; ul.style.opacity = 1; } else ul.style.opacity = 0;
    };
    addEventListener('scroll', tick, { passive: true }); addEventListener('resize', () => { cur = undefined; tick(); }); tick();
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

  /* ---- marquees: every logo/photo strip drifts at 40 px/s ---- */
  const tracks = $$('.wall-t,.lmq-t,.tmq-t,.imq-t');
  function speed() {
    tracks.forEach(t => {
      t.style.animationDuration = '';
      const a = t.getAnimations && t.getAnimations()[0]; if (!a) return;
      const d = a.effect.getTiming().duration, ct = a.currentTime; a.pause();
      a.currentTime = 0; const x0 = new DOMMatrix(getComputedStyle(t).transform).m41;
      a.currentTime = d - 1; const x1 = new DOMMatrix(getComputedStyle(t).transform).m41;
      const dist = Math.abs(x0 - x1), dur = dist / 40;
      a.currentTime = ct * (dur * 1000 / d); a.play();
      if (dist > 0) t.style.animationDuration = dur.toFixed(2) + 's';
    });
  }
  if (tracks.length) { speed(); let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(speed, 250); }); }

  /* ---- scroll reveals: fade (+24px rise by default), .7s cubic-out, .12s stagger per batch,
         triggered when the element's top passes 85% of the viewport; once. data-rv="i" = on load. ---- */
  const EASE = 'cubic-bezier(.33,1,.68,1)', EASE_W = 'cubic-bezier(.25,1,.5,1)';
  const rv = $$('[data-rv]');
  function splitWords(el) {
    const walk = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const f = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(w => {
          if (!w) return;
          if (/^\s+$/.test(w)) { f.appendChild(document.createTextNode(w)); return; }
          const o = document.createElement('span'); o.className = 'rvw'; const i = document.createElement('span'); i.textContent = w; o.appendChild(i); f.appendChild(o);
        });
        c.replaceWith(f);
      } else if (c.nodeType === 1) walk(c);
    });
    walk(el); return $$('.rvw > span', el);
  }
  function play(list) {
    list.forEach((el, k) => {
      el.classList.add('rv-in');
      const y = el.dataset.rv === '0' ? 0 : (parseFloat(el.dataset.rv) || 24);
      const from = y ? { opacity: 0, transform: `translateY(${y}px)` } : { opacity: 0 }, to = y ? { opacity: 1, transform: 'translateY(0)' } : { opacity: 1 };
      el.animate([from, to], { duration: 700, delay: k * 120, easing: EASE, fill: 'backwards' });
      if (el.hasAttribute('data-rv-split')) splitWords(el).forEach((w, j) => w.animate([{ opacity: 0, transform: 'translateY(110%)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 800, delay: j * 50, easing: EASE_W, fill: 'backwards' }));
    });
  }
  if (rv.length) {
    if (RM.matches) rv.forEach(el => el.classList.add('rv-in'));
    else {
      rv.forEach(el => el.setAttribute('data-rv-armed', ''));
      let pend = rv.filter(el => el.dataset.rv !== 'i');
      play(rv.filter(el => el.dataset.rv === 'i'));
      const check = () => {
        const lim = innerHeight * 0.85, go = [];
        pend = pend.filter(el => { if (!el.getClientRects().length) return true; if (el.getBoundingClientRect().top <= lim) { go.push(el); return false; } return true; });
        // anything already scrolled past (e.g. after an anchor jump) just appears; the rest stagger in
        const past = go.filter(el => el.getBoundingClientRect().bottom < 0);
        past.forEach(el => el.classList.add('rv-in'));
        const now = go.filter(el => !past.includes(el));
        if (now.length) play(now);
        if (!pend.length) { removeEventListener('scroll', onS); removeEventListener('resize', onS); }
      };
      let raf = 0; const onS = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; check(); }); };
      addEventListener('scroll', onS, { passive: true }); addEventListener('resize', onS);
      document.addEventListener('click', () => setTimeout(onS, 50));
      check();
    }
  }

  /* ---- smooth wheel scrolling (lerp 0.1 per 60 fps frame); touch, keyboard and scrollbar stay native ---- */
  if (!RM.matches && matchMedia('(pointer: fine)').matches) {
    const root = document.documentElement;
    let target = scrollY, cur = scrollY, running = false, last = 0;
    const max = () => root.scrollHeight - innerHeight;
    const nested = (el, dy) => {
      for (; el && el !== document.body && el !== root; el = el.parentElement) {
        if (el.hasAttribute && el.hasAttribute('data-scroll-native')) return true;
        const cs = getComputedStyle(el);
        if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1) {
          if ((dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) || (dy < 0 && el.scrollTop > 0)) return true;
        }
      }
      return false;
    };
    const step = t => {
      const dt = last ? Math.min(64, t - last) : 16.7; last = t;
      cur += (target - cur) * (1 - Math.exp(-0.1 * 60 * dt / 1000));
      if (Math.abs(target - cur) < 0.5) cur = target;
      window.scrollTo({ top: cur, behavior: 'instant' });
      if (cur !== target) requestAnimationFrame(step); else { running = false; last = 0; }
    };
    addEventListener('wheel', e => {
      if (e.ctrlKey || e.defaultPrevented || root.style.overflow === 'hidden' || document.querySelector('.cub-modal')) return;
      let dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
      if (Math.abs(e.deltaX) > Math.abs(dy) || nested(e.target, dy)) return;
      e.preventDefault();
      if (!running) { cur = target = scrollY; }
      target = Math.max(0, Math.min(max(), target + dy));
      if (!running) { running = true; requestAnimationFrame(step); }
    }, { passive: false });
    addEventListener('scroll', () => { if (!running) cur = target = scrollY; }, { passive: true });
  }
})();
