/* Colegio Universitario Boston — v3 extra pages (blog, article, reseñas, empleabilidad) */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const EN = document.documentElement.lang === 'en';
  const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  /* ---------- blog bar: search toggle + mobile topics menu ---------- */
  const sform = $('[data-mz-search]');
  if (sform) {
    const inp = $('input', sform);
    $('[data-mz-sbtn]', sform).addEventListener('click', () => {
      if (!sform.classList.contains('is-open')) { sform.classList.add('is-open'); inp.focus(); return; }
      if (inp.value.trim()) sform.requestSubmit ? sform.requestSubmit() : sform.submit(); else sform.classList.remove('is-open');
    });
    inp.addEventListener('keydown', e => { if (e.key === 'Escape') { inp.value = ''; sform.classList.remove('is-open'); } });
  }
  const mob = $('[data-mz-mob]');
  if (mob) {
    let mm = null;
    mob.addEventListener('click', e => {
      e.stopPropagation();
      if (mm) { mm.remove(); mm = null; mob.setAttribute('aria-expanded', 'false'); return; }
      mm = document.createElement('div'); mm.className = 'mzbar-mm';
      mm.innerHTML = $$('[data-mz-topics] a').map(a => `<a href="${a.getAttribute('href')}">${a.textContent}</a>`).join('');
      $('[data-mzbar]').appendChild(mm); mob.setAttribute('aria-expanded', 'true');
    });
    document.addEventListener('click', e => { if (mm && !e.target.closest('.mzbar-mm')) { mm.remove(); mm = null; mob.setAttribute('aria-expanded', 'false'); } });
  }

  /* ---------- blog index: topic filter (#t-<cat>), ?q= search, load more ---------- */
  const grid = $('[data-mz-grid]');
  if (grid) {
    const cards = $$('.mzc', grid), act = $('[data-mz-act]'), more = $('[data-mz-more]');
    const title = $('[data-mz-title]'), bar = $('[data-mz-filter]'), flabel = $('[data-mz-flabel]'), empty = $('[data-mz-empty]');
    const labels = {}; $$('[data-mz-topics] a[data-topic]').forEach(a => labels[a.dataset.topic] = a.textContent);
    // the featured story also belongs to the grid when a filter is active
    const feat = $('.mzh-h a');
    function apply() {
      const m = location.hash.match(/^#t-([\w-]+)/), q = new URLSearchParams(location.search).get('q') || '';
      const topic = m ? m[1] : '', nq = norm(q.trim());
      $$('[data-mz-topics] a').forEach(a => a.classList.toggle('is-on', a.dataset.topic === topic));
      if (!topic && !nq) {
        cards.forEach(c => c.hidden = false); grid.classList.remove('is-all', 'is-filt'); act.hidden = false;
        title.textContent = title.dataset.all; bar.hidden = true; empty.hidden = true; return;
      }
      grid.classList.add('is-all', 'is-filt'); act.hidden = true;
      let n = 0;
      cards.forEach(c => { const ok = (!topic || c.dataset.cat === topic) && (!nq || norm(c.textContent).includes(nq)); c.hidden = !ok; if (ok) n++; });
      title.textContent = topic ? labels[topic] : (EN ? 'Results for “' + q + '”' : 'Resultados para “' + q + '”');
      flabel.textContent = n + (EN ? (n === 1 ? ' story' : ' stories') : (n === 1 ? ' historia' : ' historias'));
      bar.hidden = false; empty.hidden = n > 0;
      if (sform && nq) { sform.classList.add('is-open'); $('input', sform).value = q; }
    }
    more && more.addEventListener('click', () => { grid.classList.add('is-all'); act.hidden = true; });
    $('[data-mz-clear]').addEventListener('click', () => { history.replaceState(null, '', location.pathname); apply(); });
    addEventListener('hashchange', () => { apply(); const s = $('#historias'); s && s.scrollIntoView({ behavior: 'smooth' }); });
    apply();
    if (/^#t-/.test(location.hash) || /[?&]q=/.test(location.search)) setTimeout(() => $('#historias').scrollIntoView(), 50);
  }

  /* ---------- topic showcase: hovering a topic swaps the background photo ---------- */
  const show = $('[data-mz-show]');
  if (show) {
    const bgs = $$('.mzs-bg', show);
    $$('[data-hover]', show).forEach(a => a.addEventListener('mouseenter', () => {
      bgs.forEach(b => b.classList.toggle('is-on', b.dataset.bg === a.dataset.hover));
      $$('[data-hover]', show).forEach(x => x.classList.toggle('is-on', x === a));
    }));
  }

  /* ---------- article: share links + copy link + TOC scroll-spy ---------- */
  $$('[data-share]').forEach(a => {
    const u = encodeURIComponent(location.href.split('#')[0]), t = encodeURIComponent(document.title);
    const map = { fb: 'https://www.facebook.com/sharer/sharer.php?u=' + u, x: 'https://twitter.com/intent/tweet?url=' + u + '&text=' + t, in: 'https://www.linkedin.com/sharing/share-offsite/?url=' + u, wa: 'https://wa.me/?text=' + t + '%20' + u };
    a.href = map[a.dataset.share]; a.target = '_blank'; a.rel = 'noopener';
  });
  $$('[data-copy]').forEach(b => b.addEventListener('click', () => {
    const done = () => { b.classList.add('is-ok'); setTimeout(() => b.classList.remove('is-ok'), 1600); };
    navigator.clipboard ? navigator.clipboard.writeText(location.href.split('#')[0]).then(done, done) : done();
  }));
  function spy(links, offset) {
    const items = links.map(a => [a, document.getElementById(decodeURIComponent(a.getAttribute('href').split('#')[1] || ''))]).filter(x => x[1]);
    if (!items.length) return;
    const tick = () => {
      let cur = items[0][0];
      items.forEach(([a, h]) => { if (h.getBoundingClientRect().top < offset) cur = a; });
      links.forEach(a => a.classList.toggle('is-on', a === cur));
    };
    addEventListener('scroll', tick, { passive: true }); tick();
  }
  const toc = $$('.rail-toc a'); if (toc.length) spy(toc, 220);

  /* ---------- career-guide sidebar: collapsible groups, scroll-spy, mobile sheet ---------- */
  const side = $('[data-cg-side]');
  if (side) {
    $$('.cg-grp', side).forEach(g => {
      const sub = $('.cg-sub', g); sub.style.height = sub.scrollHeight + 'px';
      $('.cg-tg', g).addEventListener('click', () => { g.classList.toggle('is-closed'); $('.cg-tg', g).setAttribute('aria-expanded', !g.classList.contains('is-closed')); });
    });
    spy($$('.cg-sub a', side), 160);
    const mb = $('[data-cg-menu]');
    mb && mb.addEventListener('click', e => { e.stopPropagation(); side.classList.toggle('is-open'); });
    side.addEventListener('click', e => { if (e.target.closest('a')) side.classList.remove('is-open'); });
    document.addEventListener('click', e => { if (!e.target.closest('[data-cg-side]')) side.classList.remove('is-open'); });
  }
})();
