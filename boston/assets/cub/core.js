/* Colegio Universitario Boston — shared activation + media engine (all versions).
   Hooks (any element):
     data-enroll[="<career-slug>"]  open the activation flow: 1) form popup (career, name, email, WhatsApp)
                                    → 2) book a call (Calendly embed if CUB.calendly is set, else built-in slot picker)
                                    → 3) confirmation + countdown redirect to WhatsApp with a prefilled message.
                                    EVERY CTA (Inscribite, WhatsApp, Hablá con un asesor, Book a call…) uses data-enroll.
     data-enroll-inline              on a <form>: inline form (name/email/phone fields named name/email/phone, optional select[name=career])
                                    submitting it jumps straight to step 2 of the same flow.
     data-video="assets/vid/full/x.mp4" [data-video-title]   lightbox player (path is site-root relative, no {{R}})
     data-reveal [data-reveal-delay="120"]                    fade-up on scroll (.is-in)
     data-countup="70" [data-prefix] [data-suffix]            animated number when visible
     video[data-autoplay]                                     muted inline loops that only play while visible
   Test mode: ?test=1 → no navigation; the final destination is stored in window.__cubLast and logged.
   Theme with CSS variables on :root: --cub-font --cub-ink --cub-bg --cub-accent --cub-accent-ink --cub-radius --cub-btn-radius --cub-line */
(function () {
  const CUB = window.CUB || {};
  const LANG = (document.documentElement.lang || 'es').slice(0, 2) === 'en' ? 'en' : 'es';
  const ROOT = (document.currentScript && document.currentScript.src.replace(/assets\/cub\/core\.js.*$/, '')) || '/';
  const TEST = /[?&]test=1/.test(location.search);
  const WA = CUB.whatsapp || '50672004176';
  const T = {
    es: {
      s1: 'Inscripciones 2027', h1: 'Empezá tu ruta en Boston', p1: 'Dejanos tus datos y elegí un horario para hablar con una persona asesora. Te confirmamos todo por WhatsApp.',
      career: 'Carrera que te interesa', pick: 'Elegí una carrera…', unsure: 'Todavía no sé, quiero orientación',
      name: 'Nombre completo', email: 'Correo electrónico', phone: 'WhatsApp', cont: 'Continuar', consent: 'Al continuar aceptás que el Colegio Universitario Boston te contacte por WhatsApp, llamada o correo sobre tu inscripción.',
      errName: 'Escribí tu nombre', errEmail: 'Revisá tu correo', errPhone: 'Revisá tu número', errCareer: 'Elegí una opción',
      s2: 'Paso 2 de 3 · Agendá tu llamada', h2: 'Elegí día y hora', p2: 'Llamada de 15 min con una persona asesora de admisiones. Sin costo.', tz: 'Hora de Costa Rica (GMT-6)', book: 'Confirmar llamada', skip: 'Prefiero que me escriban por WhatsApp', back: 'Atrás',
      s3: 'Paso 3 de 3', h3: '¡Listo, {n}!', p3: 'Tu llamada quedó para {d}. Ahora te llevamos a WhatsApp para confirmar tu inscripción con tu asesor.', p3b: 'Te llevamos a WhatsApp para que tu asesor te acompañe en la inscripción.',
      go: 'Abrir WhatsApp', in: 'Abriendo WhatsApp en', steps: ['Tus datos', 'Llamada', 'WhatsApp'],
      days: ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'], months: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
      msg: 'Hola, soy {n}. Quiero inscribirme en {c} en el Colegio Universitario Boston.{d}', msgD: ' Agendé una llamada para {d}.', close: 'Cerrar', step: 'Paso'
    },
    en: {
      s1: 'Enrollment 2027', h1: 'Start your path at Boston', p1: 'Leave your details and pick a time to talk with an admissions advisor. We confirm everything on WhatsApp.',
      career: 'Program you are interested in', pick: 'Choose a program…', unsure: "I'm not sure yet, I'd like guidance",
      name: 'Full name', email: 'Email', phone: 'WhatsApp', cont: 'Continue', consent: 'By continuing you agree that Colegio Universitario Boston may contact you by WhatsApp, phone or email about your enrollment.',
      errName: 'Enter your name', errEmail: 'Check your email', errPhone: 'Check your number', errCareer: 'Choose an option',
      s2: 'Step 2 of 3 · Book your call', h2: 'Pick a day and time', p2: '15-minute call with an admissions advisor. Free.', tz: 'Costa Rica time (GMT-6)', book: 'Confirm call', skip: "I'd rather get a WhatsApp message", back: 'Back',
      s3: 'Step 3 of 3', h3: "You're all set, {n}!", p3: 'Your call is booked for {d}. Next, we take you to WhatsApp to confirm your enrollment with your advisor.', p3b: 'We are taking you to WhatsApp so your advisor can guide your enrollment.',
      go: 'Open WhatsApp', in: 'Opening WhatsApp in', steps: ['Your details', 'Call', 'WhatsApp'],
      days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      msg: 'Hi, I am {n}. I want to enroll in {c} at Colegio Universitario Boston.{d}', msgD: ' I booked a call for {d}.', close: 'Close', step: 'Step'
    }
  }[LANG];
  const CAREERS = CUB.careers || [];
  const tr = v => (v && typeof v === 'object' && 'es' in v) ? v[LANG] : v;
  const byId = s => CAREERS.find(c => c.slug === s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const el = h => { const d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstChild; };
  const lock = on => document.documentElement.classList.toggle('cub-lock', on);
  const fill = (s, o) => s.replace(/\{(\w)\}/g, (_, k) => o[k] == null ? '' : o[k]);

  /* ---------- modal shell ---------- */
  let modal = null, timer = null;
  function closeAll() {
    clearInterval(timer);
    document.querySelectorAll('.cub-modal').forEach(m => { m.classList.remove('is-open'); setTimeout(() => m.remove(), 250); });
    lock(false);
  }
  function shell(cls) {
    closeAll();
    const m = el(`<div class="cub-modal ${cls || ''}" role="dialog" aria-modal="true"><div class="cub-scrim" data-x></div>
      <div class="cub-card"><button class="cub-x" type="button" aria-label="${T.close}" data-x>×</button><div class="cub-body"></div></div></div>`);
    document.body.appendChild(m); lock(true);
    requestAnimationFrame(() => m.classList.add('is-open'));
    m.addEventListener('click', e => { if (e.target.closest('[data-x]')) closeAll(); });
    return m;
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });

  const stepper = n => `<ol class="cub-stepper">${T.steps.map((s, i) => `<li class="${i + 1 < n ? 'is-done' : i + 1 === n ? 'is-on' : ''}"><i>${i + 1 < n ? '✓' : i + 1}</i><span>${s}</span></li>`).join('')}</ol>`;

  /* ---------- step 1: form ---------- */
  const lead = {};
  function careerSelect(sel) {
    const groups = {};
    CAREERS.forEach(c => { const g = tr(c.levelLabel) || c.level || ''; (groups[g] = groups[g] || []).push(c); });
    return `<select name="career"><option value="">${T.pick}</option>${Object.keys(groups).map(g => `<optgroup label="${esc(g)}">${groups[g].map(c => `<option value="${c.slug}" ${c.slug === sel ? 'selected' : ''}>${esc(tr(c.title))}</option>`).join('')}</optgroup>`).join('')}<option value="orientacion" ${sel === 'orientacion' ? 'selected' : ''}>${T.unsure}</option></select>`;
  }
  function validate(f) {
    let ok = true;
    f.querySelectorAll('.cub-f').forEach(x => x.classList.remove('is-bad'));
    const bad = (n, m) => { const i = f.querySelector(`[name=${n}]`); if (!i) return; ok = false; const w = i.closest('.cub-f') || i.parentElement; w.classList.add('is-bad'); w.dataset.err = m; };
    const v = Object.fromEntries(new FormData(f).entries());
    if (f.querySelector('[name=career]') && !v.career) bad('career', T.errCareer);
    if (!v.name || v.name.trim().length < 3) bad('name', T.errName);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email || '')) bad('email', T.errEmail);
    if ((v.phone || '').replace(/\D/g, '').length < 8) bad('phone', T.errPhone);
    return ok ? v : null;
  }
  function enroll(slug) {
    modal = shell('cub-flow');
    const body = modal.querySelector('.cub-body');
    const c = byId(slug);
    body.innerHTML = `${stepper(1)}<p class="cub-eyebrow">${T.s1}</p><h3 class="cub-h">${c ? esc(tr(c.title)) : T.h1}</h3><p class="cub-p">${T.p1}</p>
      <form class="cub-form" novalidate>
        <label class="cub-f cub-f--sel"><span>${T.career}</span>${careerSelect(slug || '')}</label>
        <label class="cub-f"><span>${T.name}</span><input name="name" autocomplete="name" required></label>
        <label class="cub-f"><span>${T.email}</span><input name="email" type="email" autocomplete="email" required></label>
        <label class="cub-f cub-f--tel"><span>${T.phone}</span><b>🇨🇷 +506</b><input name="phone" type="tel" inputmode="tel" autocomplete="tel" required></label>
        <button class="cub-btn" type="submit">${T.cont} <i>→</i></button>
        <p class="cub-legal">${T.consent}</p>
      </form>`;
    const f = body.querySelector('form');
    f.addEventListener('submit', e => { e.preventDefault(); const v = validate(f); if (!v) return; Object.assign(lead, v); save(); step2(); });
    setTimeout(() => { const i = f.querySelector(slug ? '[name=name]' : '[name=career]'); i && i.focus({ preventScroll: true }); }, 300);
  }
  function save() { try { localStorage.setItem('cub_lead', JSON.stringify({ ...lead, lang: LANG, page: location.pathname, t: Date.now() })); } catch (e) {} }

  /* ---------- step 2: Calendly / slot picker ---------- */
  function step2() {
    if (!modal || !document.body.contains(modal)) modal = shell('cub-flow');
    const body = modal.querySelector('.cub-body');
    const first = (lead.name || '').trim().split(/\s+/)[0];
    if (CUB.calendly) {
      const u = CUB.calendly + (CUB.calendly.includes('?') ? '&' : '?') + `name=${encodeURIComponent(lead.name || '')}&email=${encodeURIComponent(lead.email || '')}&hide_gdpr_banner=1`;
      body.innerHTML = `${stepper(2)}<p class="cub-eyebrow">${T.s2}</p><h3 class="cub-h">${T.h2}</h3><iframe class="cub-cal" src="${u}" title="Calendly"></iframe><button class="cub-link" type="button" data-skip>${T.skip}</button>`;
      window.addEventListener('message', function onMsg(e) { if (e.data && e.data.event === 'calendly.event_scheduled') { window.removeEventListener('message', onMsg); step3('✓'); } });
    } else {
      const days = []; const d0 = new Date(); let d = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + 1);
      while (days.length < 7) { if (d.getDay() !== 0) days.push(new Date(d)); d.setDate(d.getDate() + 1); }
      const slots = ['09:00', '10:00', '11:30', '13:00', '14:30', '16:00', '17:30', '19:00'];
      body.innerHTML = `${stepper(2)}<p class="cub-eyebrow">${T.s2}</p><h3 class="cub-h">${T.h2}</h3><p class="cub-p">${T.p2}</p>
        <div class="cub-days">${days.map((x, i) => `<button type="button" class="cub-day${i === 0 ? ' is-on' : ''}" data-i="${i}"><small>${T.days[x.getDay()]}</small><b>${x.getDate()}</b><small>${T.months[x.getMonth()]}</small></button>`).join('')}</div>
        <div class="cub-slots">${slots.map(s => `<button type="button" class="cub-slot" data-s="${s}">${s}</button>`).join('')}</div>
        <p class="cub-tz">${T.tz}</p>
        <button class="cub-btn" type="button" data-book disabled>${T.book} <i>→</i></button>
        <button class="cub-link" type="button" data-skip>${T.skip}</button>`;
      let di = 0, slot = null;
      body.querySelectorAll('.cub-day').forEach(b => b.onclick = () => { body.querySelectorAll('.cub-day').forEach(x => x.classList.remove('is-on')); b.classList.add('is-on'); di = +b.dataset.i; });
      body.querySelectorAll('.cub-slot').forEach(b => b.onclick = () => { body.querySelectorAll('.cub-slot').forEach(x => x.classList.remove('is-on')); b.classList.add('is-on'); slot = b.dataset.s; body.querySelector('[data-book]').disabled = false; });
      body.querySelector('[data-book]').onclick = () => { const x = days[di]; lead.call = `${T.days[x.getDay()]} ${x.getDate()} ${T.months[x.getMonth()]}, ${slot}`; save(); step3(lead.call); };
    }
    body.querySelector('[data-skip]').onclick = () => step3(null);
  }

  /* ---------- step 3: WhatsApp redirect ---------- */
  function step3(when) {
    const body = modal.querySelector('.cub-body');
    const first = (lead.name || '').trim().split(/\s+/)[0] || '';
    const c = byId(lead.career);
    const cname = c ? tr(c.title) : (LANG === 'en' ? 'a program' : 'una carrera');
    const text = fill(T.msg, { n: lead.name || '', c: cname, d: when && when !== '✓' ? fill(T.msgD, { d: when }) : '' });
    const url = `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
    let n = 4;
    body.innerHTML = `${stepper(3)}<div class="cub-done"><div class="cub-check">✓</div><p class="cub-eyebrow">${T.s3}</p><h3 class="cub-h">${fill(T.h3, { n: esc(first) })}</h3>
      <p class="cub-p">${when && when !== '✓' ? fill(T.p3, { d: esc(when) }) : T.p3b}</p>
      <a class="cub-btn cub-btn--wa" href="${url}" target="_blank" rel="noopener" data-go>${T.go} <i>→</i></a>
      <p class="cub-count">${T.in} <b>${n}</b> s</p></div>`;
    const go = () => { clearInterval(timer); window.__cubLast = { url, lead: { ...lead } }; console.log('[cub] redirect →', url); if (!TEST) location.href = url; };
    body.querySelector('[data-go]').addEventListener('click', e => { e.preventDefault(); go(); });
    timer = setInterval(() => { n--; const b = body.querySelector('.cub-count b'); if (b) b.textContent = n; if (n <= 0) go(); }, 1000);
  }

  /* ---------- video lightbox ---------- */
  function video(src, title) {
    const m = shell('cub-video');
    m.querySelector('.cub-body').innerHTML = `<video src="${ROOT + src}" controls autoplay playsinline></video>${title ? `<p class="cub-vt">${esc(title)}</p>` : ''}`;
  }

  /* ---------- delegation ---------- */
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-enroll],[data-video]');
    if (!a) return;
    e.preventDefault();
    if (a.hasAttribute('data-video')) return video(a.dataset.video, a.dataset.videoTitle);
    enroll(a.dataset.enroll || document.body.dataset.career || '');
  });
  document.addEventListener('submit', e => {
    const f = e.target.closest('form[data-enroll-inline]');
    if (!f) return;
    e.preventDefault();
    const v = validate(f); if (!v) return;
    Object.assign(lead, v); if (!lead.career) lead.career = document.body.dataset.career || 'orientacion'; save();
    modal = shell('cub-flow'); step2();
  });

  /* ---------- reveal / countup / visible-only loops ---------- */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(x => {
    if (!x.isIntersecting) return;
    const t = x.target; io.unobserve(t);
    if (t.hasAttribute('data-countup')) countup(t); else setTimeout(() => t.classList.add('is-in'), +(t.dataset.revealDelay || 0));
  }), { rootMargin: '0px 0px -8% 0px' }) : null;
  function countup(n) {
    const to = parseFloat(n.dataset.countup), pre = n.dataset.prefix || '', suf = n.dataset.suffix || '', dur = 1400, t0 = performance.now();
    const f = t => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); n.textContent = pre + Math.round(to * e).toLocaleString(LANG === 'en' ? 'en-US' : 'es-CR') + suf; if (p < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-reveal],[data-countup]').forEach(n => { if (reduce || !io) { n.classList.add('is-in'); if (n.dataset.countup) n.textContent = (n.dataset.prefix || '') + n.dataset.countup + (n.dataset.suffix || ''); } else io.observe(n); });
  const vio = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(x => { const v = x.target; if (x.isIntersecting) { const p = v.play(); p && p.catch(() => {}); } else v.pause(); }), { threshold: 0.15 }) : null;
  document.querySelectorAll('video[data-autoplay]').forEach(v => { v.muted = true; v.playsInline = true; v.loop = true; if (reduce) return; vio ? vio.observe(v) : v.play(); });

  window.CUBflow = { enroll, step2, video, closeAll };
})();
