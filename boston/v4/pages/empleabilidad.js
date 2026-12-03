/* Colegio Universitario Boston — Empleabilidad page: hero marquee (60 px/s linear), sliders (arrows, dots, swipe), session reactions. */
(function () {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = () => innerWidth < 768;

  /* hero marquee */
  const mq = document.querySelector('[data-hero-marquee]');
  if (mq && !reduce) {
    const track = mq.firstElementChild;
    let x = 0, last = 0, vis = true;
    new IntersectionObserver(es => { vis = es[0].isIntersecting; }).observe(mq);
    const step = t => {
      const dt = last ? Math.min(64, t - last) / 1000 : 0; last = t;
      if (vis && !mobile()) {
        const half = (track.scrollWidth + 16) / 2;
        x -= 60 * dt; if (x <= -half) x += half;
        track.style.transform = `translate3d(${x}px,0,0)`;
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* sliders */
  $$('[data-slider]').forEach(root => {
    const vp = root.querySelector('[data-viewport]'), track = root.querySelector('[data-track]');
    if (!vp || !track) return;
    const slides = $$('[data-slide]', track), prev = $$('[data-prev]', root), next = $$('[data-next]', root), dots = $$('.em-dot', root);
    let i = 0;
    const max = () => Math.max(0, track.scrollWidth - vp.clientWidth);
    const offs = () => { const m = max(); const o = []; for (const s of slides) { const v = Math.min(s.offsetLeft - slides[0].offsetLeft, m); if (!o.length || v > o[o.length - 1] + 1) o.push(v); } return o; };
    function go(n) {
      const o = offs(); i = Math.max(0, Math.min(n, o.length - 1));
      track.style.transform = o[i] ? `translate3d(${-o[i]}px,0,0)` : '';
      prev.forEach(b => b.disabled = i === 0); next.forEach(b => b.disabled = i >= o.length - 1);
      const d = Math.round(i * (dots.length - 1) / Math.max(1, o.length - 1));
      dots.forEach((x, k) => x.classList.toggle('is-on', k === d));
    }
    prev.forEach(b => b.addEventListener('click', () => go(i - 1)));
    next.forEach(b => b.addEventListener('click', () => go(i + 1)));
    let sx = null, sy = 0;
    vp.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    vp.addEventListener('touchend', e => {
      if (sx == null) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(i + (dx < 0 ? 1 : -1));
    });
    addEventListener('resize', () => go(i));
    go(0);
  });

  /* live-session reactions when in view */
  const ses = document.querySelector('[data-reactions]');
  if (ses) new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { ses.classList.add('is-in'); o.disconnect(); } }, { threshold: .4 }).observe(ses);
})();
