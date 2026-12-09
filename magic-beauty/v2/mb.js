// Magic Beauty · landing de activación. Todos los CTA abren la activación: datos → llamada (Calendly) → WhatsApp.
(function () {
  const WA = '527771926310';
  const CAL = 'https://calendly.com/magic-beauty-mexico/50min';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const dl = (event, extra) => { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event }, extra)); };
  if (/[?&]static\b/.test(location.search)) document.documentElement.classList.add('static');

  /* menú */
  const menu = $('#menu'), hdr = $('#hdr');
  const toggle = v => menu.classList.toggle('visible', v);
  $('#menuBtn').addEventListener('click', () => toggle(true));
  $('#menuBtn').addEventListener('keydown', e => { if (e.key === 'Enter') toggle(true); });
  $('#menuClose').addEventListener('click', () => toggle(false));
  const solid = () => hdr.classList.toggle('solid', scrollY > 60);
  addEventListener('scroll', solid, { passive: true }); solid();

  /* navegación */
  document.addEventListener('click', e => {
    const go = e.target.closest('[data-go]'), href = e.target.closest('[data-href]'), act = e.target.closest('[data-act]');
    if (act) { e.preventDefault(); toggle(false); return openAct(act.dataset.act); }
    if (go) { e.preventDefault(); toggle(false); const t = $(go.dataset.go); if (t) t.scrollIntoView({ behavior: 'smooth' }); }
    if (href) { e.preventDefault(); window.open(href.dataset.href, '_blank', 'noopener'); }
  });

  /* animaciones de entrada */
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: 0.15 });
  $$('[data-rv], #reveal').forEach(el => io.observe(el));

  /* video de resultados: versión vertical en móvil */
  const mq = matchMedia('(max-width: 800px)');
  const setVid = () => $$('video[data-d]').forEach(v => { const src = mq.matches ? v.dataset.m : v.dataset.d; if (v.getAttribute('src') !== src) { v.src = src; v.poster = src.replace('.mp4', '.jpg'); v.play().catch(() => {}); } });
  mq.addEventListener('change', setVid); setVid();

  /* ---------- activación ---------- */
  const act = $('#act'), steps = $$('.act-steps li', act), secs = $$('.act-s', act);
  let lead = {}; try { lead = JSON.parse(localStorage.getItem('mb-lead') || '{}'); } catch (e) {}
  let lastFocus = null, booked = false;
  const show = n => {
    secs.forEach(s => { s.hidden = s.dataset.s !== String(n); });
    steps.forEach((li, i) => li.classList.toggle('on', i < n));
    const f = $(`[data-s="${n}"] input, [data-s="${n}"] .act-btn, [data-s="${n}"] .act-link`, act); if (f) f.focus({ preventScroll: true });
  };
  const save = o => { lead = Object.assign(lead, o, { ts: new Date().toISOString() }); try { localStorage.setItem('mb-lead', JSON.stringify(lead)); } catch (e) {} };
  const first = () => (lead.name || '').trim().split(/\s+/)[0] || '';
  const waUrl = () => {
    const t = `Hola Magic Beauty, soy ${lead.name || ''}.` + (lead.interest ? ` Me interesa: ${lead.interest}.` : '') + (lead.city ? ` Estoy en ${lead.city}.` : '') +
      (booked ? ' Acabo de agendar mi llamada desde su página.' : ' Prefiero que me contacten por aquí.') + (lead.message ? ` ${lead.message}` : '');
    return `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
  };

  function openAct(source) {
    lead.source = source || lead.source || 'CTA';
    lastFocus = document.activeElement;
    const f = $('#aForm');
    ['name', 'email', 'phone'].forEach(k => { if (lead[k]) f[k].value = lead[k]; });
    if (lead.interest) f.interest.value = lead.interest;
    act.hidden = false; document.body.style.overflow = 'hidden';
    show(1); dl('mb_activation_open', { source: lead.source });
  }
  function closeAct() { act.hidden = true; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus({ preventScroll: true }); }
  act.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeAct(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !act.hidden) closeAct(); });

  const validate = (f, err) => {
    let bad = null;
    const name = f.name.value.trim(), email = f.email.value.trim(), phone = f.phone.value.replace(/\D/g, '');
    $$('input', f).forEach(i => i.classList.remove('bad'));
    if (name.length < 2) bad = [f.name, 'Escribe tu nombre.'];
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) bad = [f.email, 'Revisa tu correo.'];
    else if (phone.length < 10) bad = [f.phone, 'Escribe tu teléfono a 10 dígitos.'];
    err.textContent = bad ? bad[1] : '';
    if (bad) { bad[0].classList.add('bad'); bad[0].focus(); return null; }
    return { name, email, phone };
  };

  function toCalendar() {
    const p = new URLSearchParams({ name: lead.name, email: lead.email, a1: lead.phone, hide_gdpr_banner: '1', embed_type: 'Inline', embed_domain: location.hostname || 'localhost' });
    $('#actCal').innerHTML = `<iframe title="Agenda tu llamada con Magic Beauty" src="${CAL}?${p}"></iframe>`;
    show(2); dl('mb_lead', { source: lead.source, interest: lead.interest || '' });
  }
  function toWhatsApp() {
    $('#actName').textContent = first().toUpperCase();
    $('#actDone').textContent = booked ? 'Tu llamada quedó agendada. Confirma por WhatsApp con tu asesor de Magic Beauty.' : 'Te escribimos por WhatsApp para darte tu cotización.';
    $('#actWa').href = waUrl();
    show(3);
  }

  $('#aForm').addEventListener('submit', e => {
    e.preventDefault(); const f = e.target, ok = validate(f, $('#aErr')); if (!ok) return;
    save(Object.assign(ok, { interest: f.interest.value })); toCalendar();
  });
  $('#cForm').addEventListener('submit', e => {
    e.preventDefault(); const f = e.target, ok = validate(f, $('#cErr')); if (!ok) return;
    save(Object.assign(ok, { city: f.city.value.trim(), message: f.message.value.trim(), interest: f.message.value.trim(), source: 'Formulario de contacto' }));
    lastFocus = document.activeElement; act.hidden = false; document.body.style.overflow = 'hidden'; toCalendar();
  });
  $('#skipCal').addEventListener('click', () => { booked = false; toWhatsApp(); window.open(waUrl(), '_blank', 'noopener'); dl('mb_whatsapp', { booked: false }); });
  $('#actWa').addEventListener('click', () => dl('mb_whatsapp', { booked }));
  addEventListener('message', e => {
    if (!/calendly\.com$/.test((() => { try { return new URL(e.origin).hostname; } catch (x) { return ''; } })())) return;
    if (e.data && e.data.event === 'calendly.event_scheduled') { booked = true; dl('mb_call_booked', { source: lead.source }); toWhatsApp(); }
  });
  window.MBAct = { open: openAct, close: closeAct };
})();
