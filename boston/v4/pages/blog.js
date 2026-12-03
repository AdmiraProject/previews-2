/* Colegio Universitario Boston — blog index filters/search + article TOC scrollspy, mobile TOC toggle and share links. */
(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  /* ---------- index: category filter + search ---------- */
  const posts = $('.bl-posts');
  if (posts) {
    const sections = $$('.bl-cat', posts);
    const chips = $$('.bl-chip[data-filter]');
    const input = $('.bl-search__input');
    const empty = $('.bl-empty', posts);
    let active = null;
    const apply = () => {
      const q = (input && input.value || '').trim().toLowerCase();
      let shown = 0;
      sections.forEach(s => {
        let n = 0;
        $$('.bl-item', s).forEach(it => {
          const ok = !q || (it.dataset.search || '').includes(q);
          it.hidden = !ok; if (ok) n++;
        });
        const vis = n > 0 && (!active || s.dataset.cat === active);
        s.hidden = !vis; if (vis) shown++;
      });
      posts.classList.toggle('is-filtered', !!(active || q));
      chips.forEach(c => c.classList.toggle('is-active', c.dataset.filter === active));
      if (empty) empty.hidden = shown > 0;
    };
    const setFilter = (id, scroll) => {
      active = active === id ? null : id;
      apply();
      try { history.replaceState(null, '', active ? '#cat-' + active : location.pathname + location.search); } catch (e) {}
      if (scroll) { const f = $('.bl-filters'); if (f) window.scrollTo({ top: f.getBoundingClientRect().top + scrollY - 100, behavior: 'smooth' }); }
    };
    document.addEventListener('click', e => {
      const a = e.target.closest('[data-filter]');
      if (!a) return;
      e.preventDefault();
      setFilter(a.dataset.filter, a.classList.contains('bl-cat__btn'));
    });
    if (input) input.addEventListener('input', apply);
    const reset = $('.bl-empty__reset');
    if (reset) reset.addEventListener('click', () => { active = null; if (input) input.value = ''; apply(); });
    const m = location.hash.match(/^#cat-([\w-]+)/);
    if (m && sections.some(s => s.dataset.cat === m[1])) { active = m[1]; apply(); }
  }

  /* ---------- article: TOC scrollspy ---------- */
  const rich = $('.bp-rich');
  if (rich) {
    const heads = $$('h2[id]', rich);
    const items = $$('.bp-right .bp-toc__item');
    if (heads.length && items.length && 'IntersectionObserver' in window) {
      const mark = id => items.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + id));
      const io = new IntersectionObserver(entries => {
        const top = heads.filter(h => h.getBoundingClientRect().top < window.innerHeight * 0.35).pop();
        mark((top || heads[0]).id);
      }, { rootMargin: '0px 0px -60% 0px', threshold: [0, 1] });
      heads.forEach(h => io.observe(h));
      window.addEventListener('scroll', () => {
        const top = heads.filter(h => h.getBoundingClientRect().top < window.innerHeight * 0.35).pop();
        mark((top || heads[0]).id);
      }, { passive: true });
    }
    const mt = $('.bp-toc--m');
    const plus = mt && $('.bp-toc__plus', mt);
    if (plus) plus.addEventListener('click', () => {
      const open = mt.classList.toggle('is-open');
      plus.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  /* ---------- share ---------- */
  const share = $('.bp-share__links');
  if (share) {
    const url = location.href.split('#')[0];
    const title = share.dataset.shareTitle || document.title;
    const u = encodeURIComponent(url), t = encodeURIComponent(title);
    const map = { x: `https://x.com/intent/post?url=${u}&text=${t}`, in: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, fb: `https://www.facebook.com/sharer/sharer.php?u=${u}` };
    $$('[data-share]', share).forEach(a => {
      const k = a.dataset.share;
      if (map[k]) a.href = map[k];
      if (k === 'copy') a.addEventListener('click', () => {
        const done = () => { a.classList.add('is-copied'); setTimeout(() => a.classList.remove('is-copied'), 1400); };
        if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, done); else done();
      });
    });
  }
})();
