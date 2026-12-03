/* Career page layout B: fade slider for the "real experience" card (image + text panes move together). */
(function () {
  document.querySelectorAll('[data-cbb-slider]').forEach(function (root) {
    var panes = [].slice.call(root.querySelectorAll('.block-cta-2-slider-2__swiper-wrapper'));
    var dots = [].slice.call(root.querySelectorAll('[data-dot]'));
    var prev = root.querySelector('[data-prev]'), next = root.querySelector('[data-next]');
    var n = dots.length, i = 0;
    function go(k) {
      i = Math.max(0, Math.min(n - 1, k));
      panes.forEach(function (p) { [].slice.call(p.children).forEach(function (s, j) { s.classList.toggle('swiper-slide-thumb-active', j === i); }); });
      dots.forEach(function (d, j) { d.classList.toggle('swiper-pagination-bullet-active', j === i); });
      prev.classList.toggle('swiper-button-disabled', i === 0);
      next.classList.toggle('swiper-button-disabled', i === n - 1);
    }
    prev.addEventListener('click', function () { go(i - 1); });
    next.addEventListener('click', function () { go(i + 1); });
    dots.forEach(function (d, j) { d.addEventListener('click', function () { go(j); }); });
    go(0);
  });
})();
