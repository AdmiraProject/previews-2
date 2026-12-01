/* Shared media helpers: play muted videos only while on screen; UGC cards tap-for-sound. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function lazyPlay(v) {
    v.muted = true; v.playsInline = true; v.setAttribute('playsinline', '');
    if (v.dataset.src && !v.src) { v.preload = 'none'; }
  }
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) {
        if (v.dataset.src && !v.getAttribute('src')) { v.src = v.dataset.src; }
        if (!reduce || v.hasAttribute('data-force')) { var p = v.play(); p && p.catch(function () { }); }
      } else if (!v.paused) { v.pause(); }
    });
  }, { rootMargin: '200px 0px', threshold: 0.01 }) : null;
  function scan(rootEl) {
    (rootEl || document).querySelectorAll('video[data-auto]').forEach(function (v) { lazyPlay(v); io ? io.observe(v) : v.play(); });
  }
  // UGC: [data-ugc] wrapper containing a video; tap toggles sound (only one unmuted at a time)
  document.addEventListener('click', function (e) {
    var card = e.target.closest('[data-ugc]'); if (!card) return;
    var v = card.querySelector('video'); if (!v) return;
    var unmute = v.muted;
    document.querySelectorAll('[data-ugc] video').forEach(function (o) { o.muted = true; o.closest('[data-ugc]').classList.remove('is-sound'); });
    if (unmute) { v.muted = false; v.currentTime = v.currentTime < 0.5 ? 0 : v.currentTime; v.play(); card.classList.add('is-sound'); }
  });
  if (document.readyState !== 'loading') scan(); else document.addEventListener('DOMContentLoaded', function () { scan(); });
  window.RivieriMedia = { scan: scan };
})();
