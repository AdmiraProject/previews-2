/* Colegio Universitario Boston — Reseñas page: program filter, sort, pagination (10 per page), "Leer más". */
(function () {
  const list = document.querySelector('[data-rv-list]');
  if (!list) return;
  const PER = +list.dataset.per || 10;
  const all = [...list.querySelectorAll('.rv-review')];
  const nav = document.querySelector('[data-rv-pages]');
  const sortSel = document.querySelector('[data-rv-sort]');
  const tags = [...document.querySelectorAll('[data-rv-filter]')];
  const NEXT = nav ? nav.querySelector('[data-page="next"]').outerHTML : '';
  let filter = '', page = 1;

  function sorted() {
    const k = sortSel ? sortSel.value : 'useful';
    const rows = all.filter(r => !filter || r.dataset.school === filter);
    return rows.sort((a, b) => k === 'date' ? b.dataset.date.localeCompare(a.dataset.date)
      : k === 'stars' ? (b.dataset.stars - a.dataset.stars) || (b.dataset.useful - a.dataset.useful)
      : (b.dataset.useful - a.dataset.useful) || (a.dataset.i - b.dataset.i));
  }
  function render(scroll) {
    const rows = sorted();
    const pages = Math.max(1, Math.ceil(rows.length / PER));
    page = Math.min(page, pages);
    all.forEach(r => { r.hidden = true; });
    rows.forEach((r, i) => { list.appendChild(r); r.hidden = !(i >= (page - 1) * PER && i < page * PER); });
    const vis = rows.filter(r => !r.hidden);
    all.forEach(r => { const l = r.querySelector('.rv-review__line'); if (l) l.style.display = ''; });
    if (vis.length) { const l = vis[vis.length - 1].querySelector('.rv-review__line'); if (l) l.style.display = 'none'; }
    if (nav) {
      let h = '';
      for (let p = 1; p <= pages; p++) h += `<a href="#resenas" data-page="${p}"${p === page ? ' class="is-active" aria-current="page"' : ''}>${p === page ? '<span class="rv-pagination__line"></span>' : ''}<span>${p}</span></a>`;
      nav.innerHTML = h + NEXT;
      const nx = nav.querySelector('[data-page="next"]');
      if (page >= pages) nx.setAttribute('aria-disabled', 'true');
      nav.hidden = pages < 2 && false;
    }
    if (scroll) document.getElementById('resenas').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  tags.forEach(t => t.addEventListener('click', () => {
    tags.forEach(x => x.classList.toggle('is-active', x === t));
    filter = t.dataset.rvFilter; page = 1; render(false);
  }));
  if (sortSel) sortSel.addEventListener('change', () => { page = 1; render(false); });
  if (nav) nav.addEventListener('click', e => {
    const a = e.target.closest('[data-page]'); if (!a) return;
    e.preventDefault();
    page = a.dataset.page === 'next' ? page + 1 : +a.dataset.page;
    render(true);
  });
  list.addEventListener('click', e => {
    const b = e.target.closest('.rv-more'); if (!b) return;
    const r = b.closest('.rv-review'); r.classList.add('is-open');
    const h = r.querySelector('.rv-text-hidden'); if (h) h.hidden = false;
  });
  render(false);
})();
