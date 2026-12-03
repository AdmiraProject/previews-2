/* Travelu v3 — UI behaviour (carousels, menus, tabs, filters, reveals). Activation flow lives in ../../assets/engine. */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var store = { get: function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };

  /* carousels: one slide per arrow click, 300ms ease (reference behaviour) */
  $$('[data-car]').forEach(function (car) {
    var vp = $('.car-vp', car), tr = $('.car-track', car), prev = $('.prev', car), next = $('.next', car), i = 0;
    function step() { var k = tr.children[0]; if (!k) return 0; var g = parseFloat(getComputedStyle(tr).columnGap || getComputedStyle(tr).gap) || 0; return k.getBoundingClientRect().width + g; }
    function maxI() { var n = tr.children.length, per = Math.max(1, Math.round((vp.clientWidth + (parseFloat(getComputedStyle(tr).gap) || 0)) / step())); return Math.max(0, n - per); }
    function go(n) { i = Math.max(0, Math.min(maxI(), n)); tr.style.transform = 'translate3d(' + (-i * step()) + 'px,0,0)'; if (prev) prev.disabled = i === 0; if (next) next.disabled = i >= maxI(); }
    if (prev) prev.addEventListener('click', function () { go(i - 1); });
    if (next) next.addEventListener('click', function () { go(i + 1); });
    window.addEventListener('resize', function () { if (window.innerWidth < 768) { tr.style.transform = ''; } else go(i); });
    if (window.innerWidth >= 768) go(0);
    // momentum drag: track follows the pointer (rubber-band at ends), release projects velocity and snaps
    var sx = null, st = 0, lx = 0, lt = 0, v = 0, moved = false;
    vp.addEventListener('pointerdown', function (e) { if (window.innerWidth < 768 || e.pointerType === 'touch' || e.button) return; sx = lx = e.clientX; lt = performance.now(); st = i; v = 0; moved = false; tr.style.transition = 'none'; });
    window.addEventListener('pointermove', function (e) { if (sx === null) return; var d = e.clientX - sx; if (Math.abs(d) > 4) moved = true; var now = performance.now(); v = (e.clientX - lx) / Math.max(1, now - lt); lx = e.clientX; lt = now; var base = -st * step(), x = base + d, min = -maxI() * step(); if (x > 0) x = x * .35; if (x < min) x = min + (x - min) * .35; tr.style.transform = 'translate3d(' + x + 'px,0,0)'; });
    window.addEventListener('pointerup', function (e) { if (sx === null) return; var d = e.clientX - sx; sx = null; tr.style.transition = ''; var proj = d + v * 220; go(st - Math.round(proj / step())); });
    vp.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    vp.addEventListener('dragstart', function (e) { e.preventDefault(); });
  });

  /* mega menu: click to open, page dims, region flyouts on hover */
  var dim = $('.dim');
  function closeMega() { $$('.mainnav>li.open').forEach(function (l) { l.classList.remove('open'); var b = $('button', l); if (b) b.setAttribute('aria-expanded', 'false'); }); if (dim) dim.classList.remove('on'); }
  $$('.mainnav>li>button').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.stopPropagation(); var li = b.parentNode, was = li.classList.contains('open'); closeMega();
      if (!was) { li.classList.add('open'); b.setAttribute('aria-expanded', 'true'); if (dim) dim.classList.add('on'); }
    });
  });
  $$('.mega li').forEach(function (li) {
    if (!$('.sub', li)) return;
    li.addEventListener('mouseenter', function () { $$('.on', li.parentNode).forEach(function (o) { o.classList.remove('on'); }); li.classList.add('on'); });
    $('button', li).addEventListener('click', function (e) { e.stopPropagation(); li.classList.toggle('on'); });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.mega')) closeMega(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeMega(); closeDrawer(); } });
  if (dim) dim.addEventListener('click', function () { closeMega(); closeDrawer(); });

  /* mobile drawer */
  var drawer = $('.drawer');
  function closeDrawer() { if (drawer) drawer.classList.remove('on'); if (dim) dim.classList.remove('on'); }
  $$('.burger').forEach(function (b) { b.addEventListener('click', function () { drawer.classList.add('on'); dim.classList.add('on'); }); });
  $$('.drawer .x button').forEach(function (b) { b.addEventListener('click', closeDrawer); });

  /* footer accordions: open on desktop, collapsed on phones (reference behaviour) */
  var mqD = window.matchMedia('(min-width: 768px)');
  function ftrAcc() { $$('.ftr-cols details').forEach(function (d) { d.open = mqD.matches; }); }
  ftrAcc(); if (mqD.addEventListener) mqD.addEventListener('change', ftrAcc);

  /* momentum drag */
  /* hero entrance */
  $$('.hero-in').forEach(function (h) { if (!reduce) { h.classList.add('anim'); h.parentNode.classList.add('go'); } });

  /* trip-card media: cycle photos on hover (dots), destination loop while hovered */
  $$('.tcard .ph').forEach(function (ph) {
    var s = $$('.s', ph), dots = $$('.dots span', ph), v = $('video', ph), k = 0, t = null;
    function show(n) { k = n % s.length; s.forEach(function (x, j) { x.classList.toggle('on', j === k); }); dots.forEach(function (x, j) { x.classList.toggle('on', j === k); }); }
    dots.forEach(function (d, j) { d.addEventListener('mouseenter', function () { show(j); }); });
    ph.parentNode.addEventListener('mouseenter', function () {
      if (reduce) return;
      if (v) { if (!v.src) { v.src = v.getAttribute('data-hover-src'); } v.muted = true; var p = v.play(); if (p && p.then) p.then(function () { v.classList.add('on'); }).catch(function () { }); }
      else if (s.length > 1) { t = setInterval(function () { show(k + 1); }, 1200); }
    });
    ph.parentNode.addEventListener('mouseleave', function () { clearInterval(t); if (v) { v.classList.remove('on'); v.pause(); } show(0); });
  });

  /* favourites (local only) */
  var favs = store.get('tv3-favs') || [];
  $$('[data-fav]').forEach(function (b) {
    var id = b.getAttribute('data-fav');
    if (favs.indexOf(id) > -1) b.classList.add('saved');
    b.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      var k = favs.indexOf(id); if (k > -1) favs.splice(k, 1); else favs.push(id);
      store.set('tv3-favs', favs); $$('[data-fav="' + id + '"]').forEach(function (x) { x.classList.toggle('saved', k === -1); });
    });
  });
  $$('[data-share]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.preventDefault();
      if (navigator.share) navigator.share({ title: document.title, url: location.href }).catch(function () { });
      else if (navigator.clipboard) { navigator.clipboard.writeText(location.href); var l = $('span', b); if (l) { var o = l.textContent; l.textContent = b.getAttribute('data-copied') || 'OK'; setTimeout(function () { l.textContent = o; }, 1600); } }
    });
  });

  /* trip page: tabs + video play */
  var tabs = $$('.tabs [data-pane]');
  function openPane(id, scroll) {
    tabs.forEach(function (t) { t.classList.toggle('on', t.getAttribute('data-pane') === id); t.setAttribute('aria-selected', t.getAttribute('data-pane') === id); });
    $$('.pane').forEach(function (p) { p.classList.toggle('on', p.id === 'p-' + id); });
    if (scroll) { var bar = $('.tabsbar'); window.scrollTo({ top: bar.getBoundingClientRect().top + scrollY - (bar.offsetTop ? 0 : 0) + 1, behavior: reduce ? 'auto' : 'smooth' }); }
  }
  tabs.forEach(function (t) { t.addEventListener('click', function () { openPane(t.getAttribute('data-pane'), true); history.replaceState(null, '', '#' + t.getAttribute('data-pane')); }); });
  $$('[data-open-pane]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); openPane(b.getAttribute('data-open-pane'), true); }); });
  if (tabs.length && location.hash && $('#p-' + location.hash.slice(1))) openPane(location.hash.slice(1), false);
  $$('.trip-media .play').forEach(function (p) {
    p.addEventListener('click', function () {
      var m = p.parentNode, v = $('video', m); if (!v) return;
      if (!v.src) v.src = v.getAttribute('data-full') || v.getAttribute('data-src');
      v.muted = true; v.loop = true; v.playsInline = true; v.play(); m.classList.add('playing');
    });
  });

  /* accordions: animated height */
  $$('.acc details').forEach(function (d) {
    var s = $('summary', d), b = $('.ab', d);
    s.addEventListener('click', function (e) {
      if (reduce) return; e.preventDefault();
      if (d.open) { b.style.height = b.scrollHeight + 'px'; requestAnimationFrame(function () { b.style.height = '0px'; }); setTimeout(function () { d.open = false; b.style.height = ''; }, 300); }
      else { d.open = true; var h = b.scrollHeight; b.style.height = '0px'; requestAnimationFrame(function () { b.style.height = h + 'px'; }); setTimeout(function () { b.style.height = ''; }, 300); }
    });
  });

  /* listing filters */
  var grid = $('[data-grid]');
  if (grid) {
    var state = {}; var q = new URLSearchParams(location.search);
    ['region', 'tipo', 'dur', 'para', 'mes', 'pais', 'plat'].forEach(function (k) { if (q.get(k)) state[k] = q.get(k); });
    var cards = $$('[data-item]', grid), count = $('[data-count]'), empty = $('.empty', grid);
    function fits(c) {
      return Object.keys(state).every(function (k) {
        var v = state[k]; if (!v) return true; var d = c.getAttribute('data-' + k) || '';
        if (k === 'dur') { var n = +c.getAttribute('data-days'); return v === 's' ? n <= 6 : v === 'm' ? n > 6 && n <= 11 : n > 11; }
        return (' ' + d + ' ').indexOf(' ' + v + ' ') > -1;
      });
    }
    function apply() {
      var n = 0; cards.forEach(function (c) { var ok = fits(c); c.hidden = !ok; if (ok) n++; });
      if (count) count.textContent = count.getAttribute(n === 1 ? 'data-one' : 'data-many').replace('{n}', n);
      if (empty) empty.hidden = n > 0;
      if (window.__tvCountGrids) window.__tvCountGrids();
      $$('.dd[data-k]').forEach(function (dd) {
        var k = dd.getAttribute('data-k'); dd.classList.toggle('act', !!state[k]);
        $$('.menu button', dd).forEach(function (b) { b.classList.toggle('on', (b.getAttribute('data-v') || '') === (state[k] || '')); });
        var lab = $('.lab', dd), on = $('.menu button.on', dd); if (lab) lab.textContent = state[k] && on ? on.textContent : lab.getAttribute('data-def');
      });
    }
    $$('.dd>button').forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); var dd = b.parentNode, o = dd.classList.contains('open'); $$('.dd.open').forEach(function (x) { x.classList.remove('open'); }); if (!o) dd.classList.add('open'); }); });
    $$('.dd .menu button').forEach(function (b) { b.addEventListener('click', function () { var dd = b.closest('.dd'); state[dd.getAttribute('data-k')] = b.getAttribute('data-v') || ''; dd.classList.remove('open'); apply(); }); });
    document.addEventListener('click', function () { $$('.dd.open').forEach(function (x) { x.classList.remove('open'); }); });
    var sort = $('[data-sort]');
    if (sort) sort.addEventListener('change', function () {
      var v = sort.value, arr = cards.slice();
      arr.sort(function (a, b) { var pa = +a.getAttribute('data-price') || 99999, pb = +b.getAttribute('data-price') || 99999, da = +a.getAttribute('data-days'), db = +b.getAttribute('data-days'); return v === 'pa' ? pa - pb : v === 'pd' ? pb - pa : v === 'd' ? da - db : (+a.getAttribute('data-ord')) - (+b.getAttribute('data-ord')); });
      arr.forEach(function (c) { grid.insertBefore(c, empty || null); });
    });
    var vbtn = $$('[data-view]');
    vbtn.forEach(function (b) { b.addEventListener('click', function () { vbtn.forEach(function (x) { x.classList.toggle('on', x === b); }); var dv = b.getAttribute('data-view') === 'dates'; grid.hidden = dv; var dl = $('[data-dates]'); if (dl) dl.hidden = !dv; }); });
    apply();
  }

  /* blog hero: crossfade 800ms, autoplay 6s, arrows + dots */
  $$('.bhero').forEach(function (h) {
    var sl = $$('.bslide', h), dots = $$('.bdots button', h), k = 0, t;
    function go(n) { k = (n + sl.length) % sl.length; sl.forEach(function (x, i) { x.classList.toggle('on', i === k); }); dots.forEach(function (x, i) { x.classList.toggle('on', i === k); }); }
    function auto() { clearInterval(t); if (!reduce) t = setInterval(function () { go(k + 1); }, 6000); }
    var p = $('.barr.prev', h), n = $('.barr.next', h);
    if (p) p.addEventListener('click', function () { go(k - 1); auto(); });
    if (n) n.addEventListener('click', function () { go(k + 1); auto(); });
    dots.forEach(function (d, i) { d.addEventListener('click', function () { go(i); auto(); }); });
    auto();
  });

  /* testimonial video: tap to unmute */
  $$('.unmute').forEach(function (b) {
    var v = b.parentNode.querySelector('video'), l = b.querySelector('span');
    b.addEventListener('click', function () { v.muted = !v.muted; if (!v.muted) { v.currentTime = 0; v.play(); } l.textContent = v.muted ? b.getAttribute('data-off') : b.getAttribute('data-on'); });
  });

  /* benchmark-style mobile truncation: overview, highlights, day text get "Leer más" */
  if (window.matchMedia('(max-width: 767px)').matches) {
    var MORE = document.documentElement.getAttribute('data-more') || 'Leer más', LESS = document.documentElement.getAttribute('data-less') || 'Leer menos';
    $$('.ov-inner > p, .dblock .tx > p:first-of-type, .hl ul').forEach(function (el) {
      var isList = el.tagName === 'UL';
      if (isList ? el.children.length <= 3 : false) return;
      el.classList.add('clampable', 'clamped');
      if (!isList && el.scrollHeight <= el.clientHeight + 2) { el.classList.remove('clampable', 'clamped'); return; }
      var b = document.createElement('button'); b.type = 'button'; b.className = 'more-t'; b.textContent = MORE;
      b.addEventListener('click', function () { var c = el.classList.toggle('clamped'); b.textContent = c ? MORE : LESS; });
      el.parentNode.insertBefore(b, el.nextSibling);
    });
  }

  /* segmented toggles (gallery source, scheduled/private dates) */
  $$('.seg').forEach(function (sg) {
    var bs = $$('button', sg);
    bs.forEach(function (b) { b.addEventListener('click', function () { bs.forEach(function (x) { x.classList.toggle('on', x === b); var p = document.getElementById(x.getAttribute('data-seg')); if (p) p.hidden = x !== b; }); }); });
  });

  /* balanced grids: expose visible card count for count-aware layouts */
  function countGrids() { $$('.grid3, .revgrid').forEach(function (g) { var n = 0; Array.prototype.forEach.call(g.children, function (c) { if (!c.hidden && !c.classList.contains('empty')) n++; }); g.setAttribute('data-n', n); }); }
  countGrids(); window.__tvCountGrids = countGrids;

  /* scroll reveal — section heads and card rows fade up 24px, 700ms, 80ms stagger */
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { var el = e.target; setTimeout(function () { el.classList.add('in'); }, (+el.getAttribute('data-rv') || 0) * 70); io.unobserve(el); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.rv').forEach(function (el) { io.observe(el); });
  } else { $$('.rv').forEach(function (el) { el.classList.add('in'); }); }
})();
