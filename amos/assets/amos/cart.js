/* Amos shared cart engine (all versions).
   Data: window.AMOS_P (assets/amos/products.js) = {handle:{n,l,s,img,v:[{id,t,p,c}]}}
   API:  AmosCart.add(handle, variantId?, qty=1)   AmosCart.set(variantId, qty)   AmosCart.remove(variantId)
         AmosCart.items() -> [{handle,id,qty,name,line,size,variant,price,compare,img}]   (img is root-relative: prefix with AmosCart.root)
         AmosCart.count()  AmosCart.subtotal()  AmosCart.checkoutUrl()  AmosCart.root
         AmosCart.FREE_SHIP = 30 ; AmosCart.freeShipLeft()
   Events: window 'amos:cart' {detail:{items,count,subtotal,added}} fires on every change (and once on load).
   Checkout: real Shopify cart permalink on amossweets.com -> the store's real checkout.
   Markup helpers (optional, zero-config):
     [data-add-to-cart="<handle>"] (+ optional data-variant="<id>", data-qty-input="<selector>") -> adds, then opens drawer via 'amos:open-cart'
     [data-cart-count] -> textContent = count ; [data-cart-subtotal] -> money ; [data-checkout] -> href/click goes to checkout
   Versions render their own drawer UI by listening to 'amos:cart' and 'amos:open-cart'. */
(function () {
  var KEY = 'amos-cart-v1';
  var root = (document.body && document.body.getAttribute('data-root')) || '';
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function save(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} }
  var cart = load();
  function find(id) { for (var h in AMOS_P) { var vs = AMOS_P[h].v; for (var i = 0; i < vs.length; i++) if (String(vs[i].id) === String(id)) return { h: h, v: vs[i] }; } return null; }
  function money(x) { return '$' + Number(x).toFixed(2); }
  function items() {
    return cart.map(function (l) {
      var f = find(l.id); if (!f) return null; var p = AMOS_P[f.h];
      return { handle: f.h, id: l.id, qty: l.qty, name: p.n, line: p.l, size: p.s, variant: f.v.t === 'Default Title' ? '' : f.v.t, price: f.v.p, compare: f.v.c, img: p.img };
    }).filter(Boolean);
  }
  function count() { return cart.reduce(function (a, l) { return a + l.qty; }, 0); }
  function subtotal() { return items().reduce(function (a, i) { return a + i.price * i.qty; }, 0); }
  function emit(added) {
    save(cart);
    var d = { items: items(), count: count(), subtotal: subtotal(), added: added || null };
    document.querySelectorAll('[data-cart-count]').forEach(function (e) { e.textContent = d.count; e.classList.toggle('is-empty', !d.count); });
    document.querySelectorAll('[data-cart-subtotal]').forEach(function (e) { e.textContent = money(d.subtotal); });
    window.dispatchEvent(new CustomEvent('amos:cart', { detail: d }));
  }
  var API = {
    root: root, FREE_SHIP: 30, money: money,
    add: function (h, vid, qty) {
      var p = AMOS_P[h]; if (!p) return; vid = vid || p.v[0].id; qty = qty || 1;
      var l = cart.filter(function (x) { return String(x.id) === String(vid); })[0];
      if (l) l.qty += qty; else cart.push({ id: vid, qty: qty });
      emit({ handle: h, id: vid, qty: qty });
    },
    set: function (id, qty) { cart = cart.map(function (l) { if (String(l.id) === String(id)) l.qty = qty; return l; }).filter(function (l) { return l.qty > 0; }); emit(); },
    remove: function (id) { API.set(id, 0); },
    clear: function () { cart = []; emit(); },
    items: items, count: count, subtotal: subtotal,
    freeShipLeft: function () { return Math.max(0, API.FREE_SHIP - subtotal()); },
    checkoutUrl: function () { var c = cart.map(function (l) { return l.id + ':' + l.qty; }).join(','); return 'https://www.amossweets.com/cart/' + c; },
    checkout: function () { if (!cart.length) return; if (/[?&]test=1/.test(location.search)) { window.__amosCheckout = API.checkoutUrl(); return; } location.href = API.checkoutUrl(); },
    open: function () { window.dispatchEvent(new CustomEvent('amos:open-cart')); }
  };
  window.AmosCart = API;
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-add-to-cart]');
    if (b) {
      e.preventDefault();
      var q = 1, qi = b.getAttribute('data-qty-input'); if (qi) { var el = document.querySelector(qi); if (el) q = parseInt(el.value || el.textContent, 10) || 1; }
      var vid = b.getAttribute('data-variant') || (document.querySelector('[data-variant-selected]') || {}).value || null;
      if (b.getAttribute('data-variant')) vid = b.getAttribute('data-variant');
      API.add(b.getAttribute('data-add-to-cart'), vid, q); API.open(); return;
    }
    var c = e.target.closest('[data-checkout]'); if (c) { e.preventDefault(); API.checkout(); }
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { emit(); }); else emit();
})();
