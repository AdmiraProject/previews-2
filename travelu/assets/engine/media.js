/* Travelu media helper — lazy-loads <video data-src="..."> (optional data-src-mobile for ≤640px) near the viewport,
   plays muted/looped/inline, pauses offscreen. prefers-reduced-motion: never loads the video, poster stays. */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function prep(v) {
    v.muted = true; v.defaultMuted = true; v.loop = !v.hasAttribute('data-noloop'); v.playsInline = true;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
  }
  function load(v) {
    if (v.dataset.taLoaded) return;
    var mob = v.getAttribute('data-src-mobile'), src = (mob && window.innerWidth <= 640) ? mob : v.getAttribute('data-src');
    if (!src) return;
    v.dataset.taLoaded = '1'; prep(v); v.preload = 'auto'; v.src = src; v.load();
  }
  function play(v) { var p = v.play(); if (p && p.catch) p.catch(function () { }); }
  function init(scope) {
    var vids = Array.prototype.slice.call((scope || document).querySelectorAll('video[data-src]:not([data-ta-media])'));
    vids.forEach(function (v) { v.setAttribute('data-ta-media', ''); prep(v); });
    if (reduce) return; // poster only
    if (!('IntersectionObserver' in window)) { vids.forEach(function (v) { load(v); play(v); }); return; }
    var near = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { load(e.target); near.unobserve(e.target); } });
    }, { rootMargin: '600px 0px' });
    var vis = new IntersectionObserver(function (es) {
      es.forEach(function (e) { var v = e.target; if (e.isIntersecting) { load(v); play(v); } else if (!v.paused) v.pause(); });
    }, { threshold: 0.01 });
    vids.forEach(function (v) { near.observe(v); vis.observe(v); });
  }
  document.addEventListener('visibilitychange', function () {
    document.querySelectorAll('video[data-ta-media]').forEach(function (v) {
      if (document.hidden) { v.pause(); return; }
      var r = v.getBoundingClientRect();
      if (!reduce && v.dataset.taLoaded && r.bottom > 0 && r.top < window.innerHeight) play(v);
    });
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { init(); }); else init();
  window.TraveluMedia = { init: init };
})();
