/* Amos Sweets · v1 interactions */
(function () {
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ROOT = document.body.getAttribute('data-root') || '';
  var money = function (x) { return '$' + Number(x).toFixed(2); };
  function lock(on) { document.body.classList.toggle('lock', !!on); }

  /* ---------- scroll reveals ---------- */
  var rvEls = $$('[data-rv]');
  if (document.documentElement.classList.contains('rv-on') && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        if (el.hasAttribute('data-track')) {
          $$(':scope > [data-rv]', el).forEach(function (c, i) { c.style.setProperty('--i', Math.min(i, 5)); c.classList.add('is-in'); });
        } else el.classList.add('is-in');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    $$('[data-track]').forEach(function (t) { io.observe(t); });
    rvEls.forEach(function (el) { if (!el.parentElement.hasAttribute('data-track')) io.observe(el); });
  } else rvEls.forEach(function (el) { el.classList.add('is-in'); });

  /* ---------- menu drawer ---------- */
  var burger = $('[data-burger]'), menu = $('#menu');
  function setMenu(on) {
    if (!burger) return;
    burger.setAttribute('aria-expanded', on ? 'true' : 'false');
    burger.setAttribute('aria-label', on ? 'Close menu' : 'Open menu');
    menu.classList.toggle('is-open', on); menu.setAttribute('aria-hidden', on ? 'false' : 'true');
    if (on) window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
    lock(on);
  }
  if (burger) burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });

  /* ---------- search ---------- */
  var search = $('#search'), q = $('[data-q]'), qres = $('[data-q-res]');
  var PL = Object.keys(window.AMOS_P || {}).map(function (h) { var p = AMOS_P[h]; return { h: h, n: p.n, l: p.l, s: p.s, img: p.img, p: p.v[0].p, k: (p.n + ' ' + p.l + ' ' + h).toLowerCase() }; });
  function linkTo(h) { var a = document.querySelector('a[href*="products/"]'); var base = location.pathname.indexOf('/products/') > -1 ? '' : (location.pathname.indexOf('/collections/') > -1 || location.pathname.indexOf('/pages/') > -1 ? '../products/' : (location.pathname.indexOf('/blogs/news/') > -1 ? '../../products/' : 'products/')); return base + h + '.html'; }
  function renderQ() {
    var v = (q.value || '').trim().toLowerCase();
    var words = v.split(/\s+/).filter(Boolean);
    var res = words.length ? PL.filter(function (p) { return words.every(function (w) { return p.k.indexOf(w) > -1; }); }) : PL.slice(0, 0);
    qres.innerHTML = res.slice(0, 8).map(function (p) {
      return '<li><a href="' + linkTo(p.h) + '"><img src="' + ROOT + p.img + '" alt="" width="56" height="56"><span><b>' + p.n + '</b><span>' + p.l + (p.s ? ' · ' + p.s : '') + ' · ' + money(p.p) + '</span></span></a></li>';
    }).join('') + (words.length && !res.length ? '<li class="search__empty">No candy found for “' + v.replace(/</g, '') + '”.</li>' : '');
  }
  function setSearch(on) {
    search.classList.toggle('is-open', on); search.setAttribute('aria-hidden', on ? 'false' : 'true'); lock(on);
    if (on) setTimeout(function () { q.focus(); }, 60);
  }
  $$('[data-search-open]').forEach(function (b) { b.addEventListener('click', function () { setSearch(true); }); });
  $$('[data-search-close]').forEach(function (b) { b.addEventListener('click', function () { setSearch(false); }); });
  if (search) {
    search.addEventListener('click', function (e) { if (e.target === search) setSearch(false); });
    q.addEventListener('input', renderQ);
  }

  /* ---------- cart drawer ---------- */
  var drawer = $('#cart'), itemsEl = $('[data-cart-items]'), emptyEl = $('[data-cart-empty]'), ftEl = $('[data-cart-ft]'), shipEl = $('[data-ship]');
  function vt(t) {
    if (!t) return '';
    t = t.replace(/\b(BAGS|BAGs|Bags)\b/g, 'bags').replace(/\b(BAG|Bag)\b/g, 'bag').replace(/\b(BOXes|Boxes)\b/g, 'boxes').replace(/\b(BOX|Box)\b/g, 'box')
      .replace(/\b(PACKS|PACKs|Packs)\b/g, 'packs').replace(/\b(PACK|Pack)\b/g, 'pack').replace(/\s*\+\s*/g, ', ').replace(/\s*\(/g, ' (')
      .replace(/ - Free Shipping/, '').replace(/Hot Sale /, '').replace(/ - Mix - 2$/, ' - Mix').replace(/^1 bags/, '1 bag').replace(/^1 packs/, '1 pack').replace(/^([23]) box /, '$1 boxes ');
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  function prodHref(h) { return linkTo(h); }
  function renderCart(d) {
    if (!itemsEl) return;
    var items = d.items;
    emptyEl.hidden = !!items.length; ftEl.hidden = !items.length; itemsEl.hidden = !items.length;
    var left = Math.max(0, AmosCart.FREE_SHIP - d.subtotal), pct = Math.min(100, d.subtotal / AmosCart.FREE_SHIP * 100);
    shipEl.innerHTML = (left > 0 ? 'You are <b>' + money(left) + '</b> away from free shipping.' : '<b>You unlocked free shipping!</b>') + '<div class="ship__bar"><i style="width:' + pct + '%"></i></div>';
    var keep = {}; $$('.citem', itemsEl).forEach(function (li) { keep[li.dataset.id] = 1; });
    itemsEl.innerHTML = items.map(function (it) {
      return '<li class="citem" data-id="' + it.id + '"' + (keep[it.id] ? ' style="animation:none"' : '') + '><a href="' + prodHref(it.handle) + '"><img src="' + ROOT + it.img + '" alt="" width="70" height="70"></a>' +
        '<div><a class="citem__n" href="' + prodHref(it.handle) + '">' + it.name + '</a>' + (it.variant ? '<p class="citem__v">' + vt(it.variant) + '</p>' : (it.size ? '<p class="citem__v">' + it.size + '</p>' : '')) +
        '<p class="citem__u">' + money(it.price) + '</p><div class="citem__row"><div class="qty"><button type="button" data-cq="-1" aria-label="Decrease quantity">&minus;</button><span>' + it.qty + '</span><button type="button" data-cq="1" aria-label="Increase quantity">+</button></div>' +
        '<button class="citem__rm" type="button" data-crm aria-label="Remove ' + it.name + '"><svg width="17" height="20" viewBox="0 0 17 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M1 4.5h15M6 4.5V2h5v2.5M3 4.5l1 14h9l1-14M7 8v7M10 8v7" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div></div>' +
        '<p class="citem__lp">' + money(it.price * it.qty) + '</p></li>';
    }).join('');
  }
  function setCart(on) {
    if (!drawer) return;
    drawer.classList.toggle('is-open', on); drawer.setAttribute('aria-hidden', on ? 'false' : 'true'); lock(on);
    if (on) setTimeout(function () { var x = $('.drawer__x', drawer); x && x.focus({ preventScroll: true }); }, 60);
  }
  window.addEventListener('amos:cart', function (e) {
    renderCart(e.detail);
    if (e.detail.added) $$('.hdr__count').forEach(function (c) { c.classList.add('bump'); setTimeout(function () { c.classList.remove('bump'); }, 250); });
  });
  window.addEventListener('amos:open-cart', function () { setCart(true); });
  if (window.AmosCart) renderCart({ items: AmosCart.items(), count: AmosCart.count(), subtotal: AmosCart.subtotal() });
  $$('[data-cart-open]').forEach(function (b) { b.addEventListener('click', function () { setCart(true); }); });
  $$('[data-cart-close]').forEach(function (b) { b.addEventListener('click', function () { setCart(false); }); });
  if (itemsEl) itemsEl.addEventListener('click', function (e) {
    var li = e.target.closest('.citem'); if (!li) return; var id = li.dataset.id;
    var it = AmosCart.items().filter(function (x) { return String(x.id) === id; })[0]; if (!it) return;
    var b = e.target.closest('[data-cq]'); if (b) { AmosCart.set(id, it.qty + parseInt(b.dataset.cq, 10)); return; }
    if (e.target.closest('[data-crm]')) AmosCart.remove(id);
  });
  /* button feedback on add */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-add-to-cart]'); if (!b || b.disabled) return;
    var t = b.textContent; b.classList.add('is-added'); b.textContent = 'Added!';
    setTimeout(function () { b.classList.remove('is-added'); b.textContent = t; }, 1200);
  }, true);

  /* ---------- esc closes overlays ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (lb && lb.classList.contains('is-open')) return closeLb();
    if (drawer && drawer.classList.contains('is-open')) return setCart(false);
    if (search && search.classList.contains('is-open')) return setSearch(false);
    if (menu && menu.classList.contains('is-open')) return setMenu(false);
  });

  /* ---------- carousels ---------- */
  $$('[data-carousel]').forEach(function (sec) {
    var track = $('[data-track]', sec), arrows = $('[data-arrows]', sec); if (!track || !arrows) return;
    var prev = $('[data-prev]', arrows), next = $('[data-next]', arrows);
    function step() { var c = track.children[0]; if (!c) return 300; var g = parseFloat(getComputedStyle(track).columnGap) || 0; return c.getBoundingClientRect().width + g; }
    function upd() {
      var max = track.scrollWidth - track.clientWidth - 2;
      arrows.classList.toggle('is-none', max <= 0);
      prev.disabled = track.scrollLeft <= 2; next.disabled = track.scrollLeft >= max;
    }
    prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: RM ? 'auto' : 'smooth' }); });
    next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: RM ? 'auto' : 'smooth' }); });
    track.addEventListener('scroll', function () { requestAnimationFrame(upd); }, { passive: true });
    window.addEventListener('resize', upd); upd();
  });

  /* ---------- hero slideshow (crossfade + autoplay) ---------- */
  var hero = $('[data-hero]');
  if (hero) {
    var slides = $$('.slide', hero), cur = 0, timer = null, hv = $('[data-hero-video]', hero);
    function go(n) {
      slides[cur].classList.remove('is-on'); slides[cur].setAttribute('aria-hidden', 'true');
      cur = (n + slides.length) % slides.length;
      slides[cur].classList.add('is-on'); slides[cur].removeAttribute('aria-hidden');
      if (hv) { if (slides[cur].contains(hv)) { hv.currentTime = 0; var pp = hv.play(); pp && pp.catch(function () {}); } else hv.pause(); }
    }
    function auto() { if (RM) return; clearInterval(timer); timer = setInterval(function () { go(cur + 1); }, 6500); }
    $('[data-hprev]', hero).addEventListener('click', function () { go(cur - 1); auto(); });
    $('[data-hnext]', hero).addEventListener('click', function () { go(cur + 1); auto(); });
    hero.addEventListener('mouseenter', function () { clearInterval(timer); });
    hero.addEventListener('mouseleave', auto);
    slides.forEach(function (s, i) { if (i) s.setAttribute('aria-hidden', 'true'); });
    auto();
  }

  /* ---------- accordions (smooth height) ---------- */
  $$('details.acc').forEach(function (d) {
    var sum = $('summary', d), body = $('.acc__body', d); if (!body) return;
    sum.addEventListener('click', function (e) {
      if (RM) return; e.preventDefault();
      if (d.open) {
        body.style.height = body.scrollHeight + 'px'; body.offsetHeight;
        body.style.transition = 'height .28s cubic-bezier(.2,.65,.3,1)'; body.style.height = '0px';
        d.classList.remove('is-opening');
        setTimeout(function () { d.open = false; body.style.height = ''; body.style.transition = ''; }, 280);
      } else {
        d.open = true; var h = body.scrollHeight; body.style.height = '0px'; body.offsetHeight;
        body.style.transition = 'height .32s cubic-bezier(.2,.65,.3,1)'; body.style.height = h + 'px';
        setTimeout(function () { body.style.height = ''; body.style.transition = ''; }, 330);
      }
    });
  });

  /* ---------- UGC videos: autoplay muted in view, lightbox with sound ---------- */
  var vids = $$('.ucard__v');
  if (vids.length && 'IntersectionObserver' in window) {
    var vio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; if (!RM) { var p = v.play(); p && p.catch(function () {}); } }
        else if (!v.paused) v.pause();
      });
    }, { threshold: 0.35 });
    vids.forEach(function (v) { vio.observe(v); });
  }
  var lb = $('#lb'), lbv = lb && $('.lb__v', lb);
  function closeLb() { lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true'); lbv.pause(); lbv.removeAttribute('src'); lbv.load(); lock(false); }
  $$('[data-ugc]').forEach(function (b) {
    b.addEventListener('click', function () {
      lbv.poster = b.dataset.ugcPoster; lbv.src = b.dataset.ugc; lbv.muted = b.dataset.ugcSound !== '1';
      lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false'); lock(true);
      var p = lbv.play(); p && p.catch(function () { lbv.muted = true; lbv.play().catch(function () {}); });
    });
  });
  $$('[data-lb-close]').forEach(function (b) { b.addEventListener('click', closeLb); });

  /* ---------- PDP ---------- */
  var pdp = $('[data-pdp]');
  if (pdp) {
    var atc = $('.pdp__atc', pdp), sel = $('[data-variant-selected]', pdp), qty = $('#qty');
    $$('.pdp__pills .pill', pdp).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.pdp__pills .pill', pdp).forEach(function (x) { x.classList.remove('is-on'); x.setAttribute('aria-pressed', 'false'); });
        b.classList.add('is-on'); b.setAttribute('aria-pressed', 'true');
        var pr = parseFloat(b.dataset.p), c = parseFloat(b.dataset.c || 0);
        $('[data-price]', pdp).textContent = money(pr);
        var cs = $('[data-compare]', pdp), off = $('[data-off]', pdp);
        if (c && c > pr) { cs.hidden = false; cs.textContent = money(c); off.hidden = false; off.textContent = Math.round(100 * (1 - pr / c)) + '% off'; }
        else { cs.hidden = true; off.hidden = true; }
        atc.setAttribute('data-variant', b.dataset.v); sel.value = b.dataset.v;
      });
    });
    function setQ(n) { qty.value = Math.max(1, Math.min(99, n || 1)); }
    $('[data-qminus]').addEventListener('click', function () { setQ(parseInt(qty.value, 10) - 1); });
    $('[data-qplus]').addEventListener('click', function () { setQ(parseInt(qty.value, 10) + 1); });
    qty.addEventListener('change', function () { setQ(parseInt(qty.value, 10)); });
    var gal = $('[data-gal]'), gn = $('[data-gn]');
    if (gal && gn) {
      var gi = function () { return Math.round(gal.scrollLeft / gal.clientWidth); };
      gal.addEventListener('scroll', function () { gn.textContent = gi() + 1; }, { passive: true });
      $('[data-gprev]').addEventListener('click', function () { gal.scrollTo({ left: (gi() - 1) * gal.clientWidth }); });
      $('[data-gnext]').addEventListener('click', function () { gal.scrollTo({ left: (gi() + 1) * gal.clientWidth }); });
    }
  }

  /* ---------- reviews list (PDP + wall) ---------- */
  $$('[data-revs]').forEach(function (box) {
    var list = $('[data-rlist]', box), more = $('[data-rmore]', box), sortS = $('[data-rsort]', box), rateS = $('[data-rrate]', box);
    var wall = box.hasAttribute('data-wall'), page = wall ? 24 : 5, shown = page, line = '';
    var all = $$(':scope > li', list), none = $('[data-none]', box);
    all.forEach(function (li, i) { li.dataset.i = i; });
    function apply(anim) {
      var r = rateS ? rateS.value : '', s = sortS ? sortS.value : 'rel';
      var ok = all.filter(function (li) { return (!r || li.dataset.rating === r) && (!line || li.dataset.line === line); });
      ok.sort(function (a, b) {
        if (s === 'new') return b.dataset.date < a.dataset.date ? -1 : 1;
        if (s === 'hi') return b.dataset.rating - a.dataset.rating || a.dataset.i - b.dataset.i;
        if (s === 'lo') return a.dataset.rating - b.dataset.rating || a.dataset.i - b.dataset.i;
        return a.dataset.i - b.dataset.i;
      });
      all.forEach(function (li) { li.hidden = true; });
      ok.forEach(function (li, i) { list.appendChild(li); var was = li.hidden; li.hidden = i >= shown; if (!li.hidden) { li.classList.add('is-in'); if (anim && i >= shown - page) { li.classList.remove('is-new'); void li.offsetWidth; li.classList.add('is-new'); } } });
      if (more) (wall ? more.parentElement : more).hidden = ok.length <= shown;
      if (none) none.hidden = !!ok.length;
    }
    if (more) more.addEventListener('click', function () { shown += page; apply(true); });
    [sortS, rateS].forEach(function (s) { s && s.addEventListener('change', function () { shown = page; apply(true); }); });
    $$('[data-wl]', box).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('[data-wl]', box).forEach(function (x) { x.classList.remove('is-on'); x.setAttribute('aria-pressed', 'false'); });
        b.classList.add('is-on'); b.setAttribute('aria-pressed', 'true'); line = b.dataset.wl; shown = page; apply(true);
      });
    });
    var wr = $('[data-wreset]', box); if (wr) wr.addEventListener('click', function () { line = ''; if (rateS) rateS.value = ''; $$('[data-wl]', box).forEach(function (x, i) { x.classList.toggle('is-on', !i); x.setAttribute('aria-pressed', !i ? 'true' : 'false'); }); shown = page; apply(true); });
    apply(false);
  });

  /* ---------- collection filter pills (match all) ---------- */
  $$('[data-filter-scope]').forEach(function (sc) {
    var cards = $$('[data-grid] > .card', sc), on = [], cnt = $('[data-count]', sc), none = $('[data-none]', sc);
    var pills = $$('[data-f]', sc);
    function apply() {
      var n = 0;
      cards.forEach(function (c) {
        var cats = ' ' + c.dataset.cats + ' ', ok = on.every(function (f) { return cats.indexOf(' ' + f + ' ') > -1; });
        var was = !c.classList.contains('is-hidden');
        c.classList.toggle('is-hidden', !ok);
        if (ok) { n++; c.classList.add('is-in'); if (!was || on.length) { c.classList.remove('is-flt'); void c.offsetWidth; c.classList.add('is-flt'); } }
      });
      cnt.textContent = n; none.hidden = !!n;
    }
    pills.forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.dataset.f, i = on.indexOf(f);
        if (i > -1) on.splice(i, 1); else on.push(f);
        b.setAttribute('aria-pressed', i > -1 ? 'false' : 'true'); b.classList.toggle('is-on', i === -1);
        apply();
      });
    });
    $$('[data-reset]', sc).forEach(function (r) { r.addEventListener('click', function () { on = []; pills.forEach(function (b) { b.classList.remove('is-on'); b.setAttribute('aria-pressed', 'false'); }); apply(); }); });
  });

  /* ---------- blog tag filter ---------- */
  var bgrid = $('[data-bgrid]');
  if (bgrid) $$('[data-tag]').forEach(function (b) {
    if (b.tagName !== 'BUTTON') return;
    b.addEventListener('click', function () {
      $$('button[data-tag]').forEach(function (x) { x.classList.remove('is-on'); x.setAttribute('aria-pressed', 'false'); });
      b.classList.add('is-on'); b.setAttribute('aria-pressed', 'true');
      var t = b.dataset.tag;
      $$('.bcard', bgrid).forEach(function (c) { var ok = !t || c.dataset.tag === t; c.hidden = !ok; if (ok) { c.classList.add('is-in'); c.classList.toggle('bcard--lead', false); } });
      if (!t) { var f = $('.bcard', bgrid); f && f.classList.add('bcard--lead'); }
    });
  });

  /* ---------- newsletter ---------- */
  $$('[data-nl]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var i = $('input', f);
      if (!/^\S+@\S+\.\S+$/.test(i.value)) { i.focus(); i.style.borderColor = '#FF3366'; return; }
      i.style.borderColor = ''; $('.nl__ok', f).hidden = false; i.value = '';
    });
  });
})();
