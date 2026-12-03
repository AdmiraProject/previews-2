/* Travelu Viajes — lead activation engine (shared by v1/v2/v3, ES + EN).
   Any [data-activate] element opens the flow:
     data-activate="<trip slug>"  preselect that trip
     data-activate="grupal"       preselect "Salidas grupales"
     data-activate=""             no preselection
   tel: links (or data-activate-mode="tel") end with a call to +506 6177 7000 instead of WhatsApp.
   Steps: 1 trip/when/travelers · 2 name · 3 email · 4 phone · 5 schedule · 6 done → wa.me redirect.
   Trips: window.TRAVELU_TRIPS, else fetch <script data-trips="..."> (default: trips.min.json next to this file).
   Calendly: window.TRAVELU_CALENDLY = "https://calendly.com/..." → inline embed; otherwise native picker.
   JS API: window.TraveluActivate.open({ trip: 'slug'|'grupal'|'', mode: 'wa'|'tel' }), .close()
   Skin: CSS custom properties --ta-* (see activate.css). */
(function () {
  'use strict';
  if (window.TraveluActivate) return;

  var WA = '50661777000', TEL = '+50661777000', TEL_LABEL = '+506\u00a06177\u00a07000';
  var CR_OFFSET = -6; // Costa Rica, UTC-6, no DST
  var SCRIPT = document.currentScript;
  var BASE = SCRIPT && SCRIPT.src ? SCRIPT.src.replace(/[^\/?#]*([?#].*)?$/, '') : '';

  var I18N = {
    es: {
      step: 'Paso {n} de 5', back: 'Atrás', close: 'Cerrar', next: 'Continuar',
      k1: 'Tu viaje', t1: 'Encuentra tu aventura', d1: 'Elige un viaje o destino, cuándo te gustaría ir y cuántos viajan.',
      search: 'Busca un destino o viaje (ej. Perú, Egipto)', change: 'Cambiar', loading: 'Cargando viajes…', none: 'No encontramos ese destino. Elige “a la medida” y lo diseñamos contigo.',
      custom: 'Aún no sé — quiero un viaje a la medida', customSub: 'Lo diseñamos contigo desde cero',
      grupal: 'Salidas grupales', grupalSub: 'Fechas fijas desde San José, 7–10 salidas al año',
      dest: '{c} — cualquier viaje', destSub: 'Te mostramos las opciones en {c}',
      groupTag: 'Salida grupal', days: '{n} días', from: 'Desde ${p}\u00a0USD', deps: 'Elige tu fecha de salida', depRet: 'regreso {d}', errDep: 'Elige una fecha de salida.',
      when: '¿Cuándo te gustaría viajar?', flex: 'Fechas flexibles',
      trav: '¿Cuántos viajan?', travOpts: ['1 persona', '2 personas', '3-4 personas', '5+ personas'],
      errTrip: 'Elige un viaje o una opción.', errWhen: 'Elige un mes o fechas flexibles.', errTrav: 'Dinos cuántos viajan.',
      k2: 'Nombre', t2: '¿Cómo te llamas?', d2: 'Para que tu asesor sepa con quién va a planear tu viaje.', name: 'Nombre y apellido', errName: 'Escribe tu nombre.',
      k3: 'Correo', t3: '¿A qué correo te escribimos?', d3: 'Lo usamos solo para enviarte información de tu viaje.', email: 'tucorreo@ejemplo.com', errEmail: 'Revisa tu correo, parece incompleto.',
      k4: 'Teléfono', t4: '¿A qué número te contactamos?', d4: 'Tu asesor te escribe por WhatsApp a este número.', phone: 'Número de teléfono', phoneFull: 'Número con código de país (ej. +44 …)', other: 'Otro',
      errPhone: 'Revisa tu número: deben ser {n} dígitos.', errPhoneOther: 'Escribe tu número con código de país.',
      k5: 'Agenda', t5: 'Agenda tu videollamada', d5: 'Videollamada de 30 min con un asesor de viajes', tz: 'Hora de Costa Rica (GMT-6)',
      pickDay: 'Elige el día', pickTime: 'Elige la hora', confirm: 'Confirmar horario', errSlot: 'Elige un horario.', skip: 'Prefiero coordinar por WhatsApp',
      calWait: 'Elige tu horario en el calendario. Al confirmar, seguimos automáticamente.',
      t6: '¡Listo, {name}!', d6wa: 'Te llevamos a WhatsApp para confirmar todo con tu asesor.', d6tel: 'Te comunicamos con un asesor al {tel}.',
      openWa: 'Abrir WhatsApp', call: 'Llamar al {tel}', sumTrip: 'Viaje', sumWhen: 'Fecha', sumTrav: 'Viajeros', sumSlot: 'Videollamada',
      slotWa: 'por coordinar en WhatsApp', slotCal: 'agendada en Calendly',
      msg: 'Hola Travelu, soy {name}.\nViaje: {trip}\nFecha: {when}\nViajeros: {trav}\nVideollamada: {slot}\nCorreo: {email}\nTeléfono: {phone}',
      customMsg: 'Viaje a la medida (aún no sé el destino)', destMsg: 'Destino: {c} (cualquier viaje)', crTime: 'hora de Costa Rica',
      months: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
      mShort: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
      wd: ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], wdShort: ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'],
      dateFmt: '{wd} {d} de {m}', today: 'Hoy', tomorrow: 'Mañana'
    },
    en: {
      step: 'Step {n} of 5', back: 'Back', close: 'Close', next: 'Continue',
      k1: 'Your trip', t1: 'Find your adventure', d1: 'Pick a trip or destination, when you’d like to go and how many are traveling.',
      search: 'Search a destination or trip (e.g. Peru, Egypt)', change: 'Change', loading: 'Loading trips…', none: 'We couldn’t find that destination. Choose “tailor-made” and we’ll design it with you.',
      custom: 'Not sure yet — I want a tailor-made trip', customSub: 'We design it with you from scratch',
      grupal: 'Group departures', grupalSub: 'Fixed dates from San José, 7–10 departures a year',
      dest: '{c} — any trip', destSub: 'We’ll show you the options in {c}',
      groupTag: 'Group departure', days: '{n} days', from: 'From ${p}\u00a0USD', deps: 'Choose your departure date', depRet: 'back {d}', errDep: 'Choose a departure date.',
      when: 'When would you like to travel?', flex: 'Flexible dates',
      trav: 'How many are traveling?', travOpts: ['1 traveler', '2 travelers', '3-4 travelers', '5+ travelers'],
      errTrip: 'Choose a trip or an option.', errWhen: 'Choose a month or flexible dates.', errTrav: 'Tell us how many are traveling.',
      k2: 'Name', t2: 'What’s your name?', d2: 'So your advisor knows who they’re planning with.', name: 'First and last name', errName: 'Please enter your name.',
      k3: 'Email', t3: 'Where should we email you?', d3: 'We only use it to send you information about your trip.', email: 'you@example.com', errEmail: 'Please check your email, it looks incomplete.',
      k4: 'Phone', t4: 'What number can we reach you on?', d4: 'Your advisor will message you on WhatsApp at this number.', phone: 'Phone number', phoneFull: 'Number with country code (e.g. +44 …)', other: 'Other',
      errPhone: 'Please check your number: it should be {n} digits.', errPhoneOther: 'Enter your number with its country code.',
      k5: 'Schedule', t5: 'Book your video call', d5: '30-min video call with a travel advisor', tz: 'Costa Rica time (GMT-6)',
      pickDay: 'Pick a day', pickTime: 'Pick a time', confirm: 'Confirm time', errSlot: 'Please pick a time.', skip: 'I’d rather arrange it on WhatsApp',
      calWait: 'Pick your time in the calendar. Once you confirm, we continue automatically.',
      t6: 'You’re all set, {name}!', d6wa: 'Taking you to WhatsApp to confirm everything with your advisor.', d6tel: 'Connecting you with an advisor at {tel}.',
      openWa: 'Open WhatsApp', call: 'Call {tel}', sumTrip: 'Trip', sumWhen: 'Dates', sumTrav: 'Travelers', sumSlot: 'Video call',
      slotWa: 'to arrange on WhatsApp', slotCal: 'booked on Calendly',
      msg: 'Hi Travelu, this is {name}.\nTrip: {trip}\nDates: {when}\nTravelers: {trav}\nVideo call: {slot}\nEmail: {email}\nPhone: {phone}',
      customMsg: 'Tailor-made trip (destination not decided yet)', destMsg: 'Destination: {c} (any trip)', crTime: 'Costa Rica time',
      months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      mShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      wd: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], wdShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      dateFmt: '{wd}, {m} {d}', today: 'Today', tomorrow: 'Tomorrow'
    }
  };
  var CODES = [['+506', 'CR'], ['+1', 'US/CA'], ['+52', 'MX'], ['+57', 'CO'], ['+34', 'ES'], ['other', '']];
  var LEN = { '+506': [8], '+1': [10], '+52': [10], '+57': [10], '+34': [9] };

  var L, T, trips = null, tripsPromise = null, S, step, root, panel, bodyEl, lastFocus, redirectTimer, calWaiting = false, openFlag = false;

  /* ---------- utils ---------- */
  function fmt(s, o) { return String(s).replace(/\{(\w+)\}/g, function (_, k) { return o && o[k] != null ? o[k] : ''; }); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function track(ev, data) { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event: ev, travelu_lang: L, travelu_mode: S ? S.mode : '' }, data || {})); }
  function $(sel, ctx) { return (ctx || root).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || root).querySelectorAll(sel)); }
  function reduced() { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function crNow() { return new Date(Date.now() + CR_OFFSET * 3600e3); } // read with getUTC*
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  /* ---------- trips ---------- */
  function loadTrips() {
    if (trips) return Promise.resolve(trips);
    if (Array.isArray(window.TRAVELU_TRIPS)) { trips = window.TRAVELU_TRIPS; return Promise.resolve(trips); }
    if (tripsPromise) return tripsPromise;
    var tag = document.querySelector('script[data-trips]');
    var url = tag && tag.getAttribute('data-trips') ? tag.getAttribute('data-trips') : BASE + 'trips.min.json';
    tripsPromise = fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { trips = Array.isArray(d) ? d : (d.trips || []); return trips; })
      .catch(function (e) { console.warn('[travelu] trips not loaded', e); trips = []; return trips; });
    return tripsPromise;
  }
  function tripBy(slug) { return (trips || []).filter(function (t) { return t.slug === slug; })[0]; }
  function tTitle(t) { return (L === 'en' && t.title_en) || t.title_es || t.title || t.slug; }
  function tCountry(t) { return (L === 'en' && t.country_en) || t.country || ''; }
  function countries() {
    var seen = {}, out = [];
    (trips || []).forEach(function (t) { var c = tCountry(t); if (c && !seen[c]) { seen[c] = 1; out.push(c); } });
    return out;
  }
  function tripMeta(t) {
    var bits = [];
    if (tCountry(t)) bits.push(esc(tCountry(t)));
    if (t.days) bits.push(fmt(T.days, { n: t.days }));
    if (t.price) bits.push(fmt(T.from, { p: String(t.price).replace(/[^\d]/g, '') }));
    return bits.join(' · ');
  }
  function choiceLabel(c, forMsg) {
    if (!c) return '';
    if (c === 'custom') return forMsg ? T.customMsg : T.custom;
    if (c === 'grupal') return T.grupal;
    if (c.indexOf('dest:') === 0) return forMsg ? fmt(T.destMsg, { c: c.slice(5) }) : fmt(T.dest, { c: c.slice(5) });
    var t = tripBy(c); return t ? tTitle(t) : c;
  }
  function resolvePreset(v) {
    v = (v || '').trim();
    if (!v) return '';
    if (norm(v) === 'grupal' || norm(v) === 'grupales') return 'grupal';
    if (norm(v) === 'custom' || norm(v) === 'a-la-medida') return 'custom';
    if (tripBy(v)) return v;
    var n = norm(v), hit = (trips || []).filter(function (t) { return norm(t.country) === n || norm(t.country_en) === n; })[0];
    if (hit) return 'dest:' + tCountry(hit);
    return '';
  }

  /* ---------- months / slots ---------- */
  function months() {
    var n = crNow(), y = n.getUTCFullYear(), m = n.getUTCMonth(), out = [];
    for (var i = 0; i < 12; i++) { var mm = (m + i) % 12, yy = y + Math.floor((m + i) / 12); out.push({ key: yy + '-' + (mm < 9 ? '0' : '') + (mm + 1), m: mm, y: yy }); }
    return out;
  }
  function isoDate(iso) { var p = String(iso || '').split('-'); return p.length === 3 ? { y: +p[0], m: +p[1] - 1, d: +p[2] } : null; }
  function longDate(iso) { var x = isoDate(iso); if (!x) return iso; return L === 'en' ? T.months[x.m] + ' ' + x.d + ', ' + x.y : x.d + ' de ' + T.months[x.m] + ' de ' + x.y; }
  function shortDate(iso) { var x = isoDate(iso); return x ? x.d + ' ' + cap(T.mShort[x.m]) : iso; }
  function depsOf(c) { var t = c && tripBy(c); return t && Array.isArray(t.deps) ? t.deps.filter(function (d) { return d && d.d; }) : []; }
  function monthLabel(key) {
    if (key === 'flex') return T.flex;
    if (String(key).indexOf('dep:') === 0) return longDate(key.slice(4));
    var p = key.split('-'); return cap(T.months[+p[1] - 1]) + ' ' + p[0];
  }
  function slotTimes() { var a = []; for (var h = 9; h <= 17; h++) { a.push([h, 0]); a.push([h, 30]); } return a; }
  function businessDays() {
    var now = crNow(), out = [], d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    var minsNow = now.getUTCHours() * 60 + now.getUTCMinutes();
    var i = 0;
    while (out.length < 14 && i < 40) {
      var wd = d.getUTCDay();
      if (wd >= 1 && wd <= 5) {
        var times = slotTimes().filter(function (t) { return i > 0 || t[0] * 60 + t[1] >= minsNow + 60; });
        if (times.length) out.push({ y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), wd: wd, rel: i, times: times });
      }
      d = new Date(d.getTime() + 864e5); i++;
    }
    return out;
  }
  function dayKey(x) { return x.y + '-' + (x.m + 1) + '-' + x.d; }
  function dayLabel(x) { return fmt(T.dateFmt, { wd: T.wd[x.wd], d: x.d, m: T.months[x.m] }); }
  function hhmm(t) { return t[0] + ':' + (t[1] ? '30' : '00'); }
  function slotLabel() {
    if (!S.slot) return S.slotMode === 'cal' ? T.slotCal : T.slotWa;
    return cap(dayLabel(S.slot.day)) + ', ' + S.slot.time + ' (' + T.crTime + ')';
  }

  /* ---------- build ---------- */
  function build() {
    root = document.createElement('div');
    root.className = 'ta';
    root.hidden = true;
    root.innerHTML =
      '<div class="ta-scrim" data-ta-close></div>' +
      '<div class="ta-panel" role="dialog" aria-modal="true" aria-labelledby="ta-title" tabindex="-1">' +
      '<div class="ta-progress" aria-hidden="true"><span></span></div>' +
      '<div class="ta-head">' +
      '<button type="button" class="ta-icon ta-back" data-ta-back><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="ta-sr"></span></button>' +
      '<span class="ta-kicker" aria-live="polite"></span>' +
      '<button type="button" class="ta-icon ta-x" data-ta-close><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg><span class="ta-sr"></span></button>' +
      '</div>' +
      '<div class="ta-body"></div>' +
      '<div class="ta-foot"></div>' +
      '</div>';
    document.body.appendChild(root);
    panel = $('.ta-panel'); bodyEl = $('.ta-body');
    root.addEventListener('click', onClick);
    root.addEventListener('input', onInput);
    root.addEventListener('keydown', onKey);
  }

  /* ---------- render ---------- */
  function render(dir) {
    $('.ta-back .ta-sr').textContent = T.back;
    $('.ta-x .ta-sr').textContent = T.close;
    $('.ta-back').setAttribute('aria-label', T.back);
    $('.ta-x').setAttribute('aria-label', T.close);
    $('.ta-back').style.visibility = step > 1 && step < 6 ? 'visible' : 'hidden';
    $('.ta-kicker').textContent = step < 6 ? fmt(T.step, { n: step }) + ' · ' + T['k' + step] : '';
    $('.ta-progress span').style.transform = 'scaleX(' + (Math.min(step, 6) / 6) + ')';
    root.setAttribute('data-step', step);

    var html = ['', s1, s2, s3, s4, s5, s6][step]();
    var foot = footHtml();
    var prevH = bodyEl.offsetHeight;
    var view = document.createElement('div');
    view.className = 'ta-view' + (dir ? (dir > 0 ? ' ta-in-fwd' : ' ta-in-back') : '');
    view.innerHTML = html;
    bodyEl.innerHTML = '';
    bodyEl.appendChild(view);
    $('.ta-foot').innerHTML = foot;
    $('.ta-foot').hidden = !foot;
    bodyEl.scrollTop = 0;
    // smooth height tween on desktop card
    if (dir && !reduced() && window.innerWidth > 640) {
      var newH = bodyEl.offsetHeight;
      if (Math.abs(newH - prevH) > 2) {
        bodyEl.style.height = prevH + 'px';
        bodyEl.offsetHeight; // reflow
        bodyEl.style.transition = 'height 260ms cubic-bezier(.2,.7,.2,1)';
        bodyEl.style.height = newH + 'px';
        setTimeout(function () { bodyEl.style.height = ''; bodyEl.style.transition = ''; }, 280);
      }
    }
    afterRender();
  }

  function footHtml() {
    if (step === 6) {
      var wa = '<a class="ta-btn' + (S.mode === 'tel' ? ' ta-btn-ghost' : '') + '" data-ta-wa href="' + esc(waUrl()) + '"' + (desktop() ? ' target="_blank" rel="noopener"' : '') + '>' +
        '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4a.5.5 0 0 0 0-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4 5.2 5.2 0 0 0 3.2.6 2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3z"/></svg>' +
        esc(T.openWa) + '</a>';
      if (S.mode === 'tel') return '<a class="ta-btn" data-ta-call href="tel:' + TEL + '">' + esc(fmt(T.call, { tel: TEL_LABEL })) + '</a>' + wa;
      return wa;
    }
    if (step === 5 && S.calendly) return '<button type="button" class="ta-link" data-ta-skip>' + esc(T.skip) + '</button>';
    if (step === 5) return '<button type="button" class="ta-btn" data-ta-next>' + esc(T.confirm) + '</button><button type="button" class="ta-link" data-ta-skip>' + esc(T.skip) + '</button>';
    return '<button type="button" class="ta-btn" data-ta-next>' + esc(T.next) + '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
  }

  function head(n, title, desc) {
    return '<h2 class="ta-title" id="ta-title">' + esc(title) + '</h2>' + (desc ? '<p class="ta-desc">' + esc(desc) + '</p>' : '');
  }
  function err(id) { return '<p class="ta-err" id="ta-err-' + id + '" role="alert"></p>'; }

  function s1() {
    var h = head(1, T.t1, T.d1);
    h += '<div class="ta-field"><div class="ta-trip" data-ta-tripbox>' + tripBox() + '</div>' + err('trip') + '</div>';
    h += '<div data-ta-whenbox>' + whenHtml() + '</div>';
    h += '<fieldset class="ta-field"><legend class="ta-label">' + esc(T.trav) + '</legend><div class="ta-chips ta-trav">';
    ['1', '2', '3-4', '5+'].forEach(function (v, i) {
      h += '<button type="button" class="ta-chip" data-ta-trav="' + v + '" aria-pressed="' + (S.trav === v) + '"><span>' + v + '</span><small>' + esc(T.travOpts[i].replace(/^[\d+-]+\s*/, '')) + '</small></button>';
    });
    h += '</div>' + err('trav') + '</fieldset>';
    return h;
  }
  function whenHtml() {
    var deps = depsOf(S.choice), h = '';
    if (deps.length) {
      h += '<fieldset class="ta-field"><legend class="ta-label">' + esc(T.deps) + '</legend><div class="ta-chips ta-deps">';
      deps.forEach(function (d) {
        var x = isoDate(d.d);
        h += '<button type="button" class="ta-chip ta-chip-wide" data-ta-month="dep:' + d.d + '" aria-pressed="' + (S.month === 'dep:' + d.d) + '"><span>' + esc(shortDate(d.d)) + ' ' + (x ? x.y : '') + '</span><small>' + esc(d.r ? fmt(T.depRet, { d: shortDate(d.r) }) : '') + (d.p ? ' · ' + esc(fmt(T.from, { p: d.p })) : '') + '</small></button>';
      });
      return h + '</div>' + err('when') + '</fieldset>';
    }
    h += '<fieldset class="ta-field"><legend class="ta-label">' + esc(T.when) + '</legend><div class="ta-chips ta-months">';
    months().forEach(function (m) {
      h += '<button type="button" class="ta-chip" data-ta-month="' + m.key + '" aria-pressed="' + (S.month === m.key) + '"><span>' + cap(T.mShort[m.m]) + '</span><small>' + m.y + '</small></button>';
    });
    return h + '<button type="button" class="ta-chip ta-chip-wide" data-ta-month="flex" aria-pressed="' + (S.month === 'flex') + '">' + esc(T.flex) + '</button></div>' + err('when') + '</fieldset>';
  }
  function syncWhen() {
    var deps = depsOf(S.choice), keys = deps.map(function (d) { return 'dep:' + d.d; });
    if (deps.length) { if (keys.indexOf(S.month) < 0) S.month = S.wantDate && keys.indexOf('dep:' + S.wantDate) >= 0 ? 'dep:' + S.wantDate : (keys.length === 1 ? keys[0] : ''); }
    else if (String(S.month).indexOf('dep:') === 0) S.month = '';
    var box = root && $('[data-ta-whenbox]'); if (box) box.innerHTML = whenHtml();
  }
  function tripBox() {
    if (S.choice && !S.picking) {
      var c = S.choice, t = tripBy(c), sub = '';
      if (t) sub = tripMeta(t) + (t.group ? ' · ' + esc(T.groupTag) : '');
      else if (c === 'custom') sub = esc(T.customSub);
      else if (c === 'grupal') sub = esc(T.grupalSub);
      else if (c.indexOf('dest:') === 0) sub = esc(fmt(T.destSub, { c: c.slice(5) }));
      return '<div class="ta-picked"><span class="ta-check" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' +
        '<span class="ta-opt-txt"><strong>' + esc(choiceLabel(c)) + '</strong><small>' + sub + '</small></span>' +
        '<button type="button" class="ta-link ta-change" data-ta-change>' + esc(T.change) + '</button></div>';
    }
    return '<label class="ta-search"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M16 16l4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>' +
      '<input type="search" data-ta-q autocomplete="off" placeholder="' + esc(T.search) + '" aria-label="' + esc(T.search) + '" value="' + esc(S.q || '') + '"></label>' +
      '<div class="ta-list" role="listbox" aria-label="' + esc(T.t1) + '">' + listHtml() + '</div>';
  }
  function opt(val, title, sub, extra) {
    return '<button type="button" role="option" class="ta-opt' + (extra || '') + '" data-ta-choice="' + esc(val) + '" aria-selected="' + (S.choice === val) + '">' +
      '<span class="ta-opt-txt"><strong>' + esc(title) + '</strong>' + (sub ? '<small>' + sub + '</small>' : '') + '</span>' +
      '<span class="ta-radio" aria-hidden="true"></span></button>';
  }
  function listHtml() {
    var q = norm(S.q), h = '';
    if (!q) {
      h += opt('custom', T.custom, esc(T.customSub), ' ta-opt-feature');
      h += opt('grupal', T.grupal, esc(T.grupalSub), ' ta-opt-feature');
    }
    if (!trips) return h + '<p class="ta-empty">' + esc(T.loading) + '</p>';
    var list = trips.filter(function (t) {
      return !q || norm(tTitle(t) + ' ' + t.title_es + ' ' + t.country + ' ' + (t.country_en || '')).indexOf(q) >= 0;
    });
    if (q) {
      countries().filter(function (c) { return norm(c).indexOf(q) >= 0; }).forEach(function (c) {
        h += opt('dest:' + c, fmt(T.dest, { c: c }), esc(fmt(T.destSub, { c: c })), ' ta-opt-feature');
      });
      if (norm(T.grupal).indexOf(q) >= 0 || 'grupal'.indexOf(q) >= 0) h += opt('grupal', T.grupal, esc(T.grupalSub), ' ta-opt-feature');
    }
    list.forEach(function (t) { h += opt(t.slug, tTitle(t), tripMeta(t) + (t.group ? ' · <em>' + esc(T.groupTag) + '</em>' : '')); });
    if (q && !list.length) h += '<p class="ta-empty">' + esc(T.none) + '</p>' + opt('custom', T.custom, esc(T.customSub), ' ta-opt-feature');
    return h;
  }

  function s2() {
    return head(2, T.t2, T.d2) + '<div class="ta-field"><label class="ta-sr" for="ta-name">' + esc(T.name) + '</label>' +
      '<input class="ta-input ta-input-xl" id="ta-name" name="name" autocomplete="name" autocapitalize="words" placeholder="' + esc(T.name) + '" value="' + esc(S.name) + '" aria-describedby="ta-err-name">' + err('name') + '</div>';
  }
  function s3() {
    return head(3, T.t3, T.d3) + '<div class="ta-field"><label class="ta-sr" for="ta-email">Email</label>' +
      '<input class="ta-input ta-input-xl" id="ta-email" name="email" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" placeholder="' + esc(T.email) + '" value="' + esc(S.email) + '" aria-describedby="ta-err-email">' + err('email') + '</div>';
  }
  function s4() {
    var sel = '<select class="ta-cc" id="ta-cc" aria-label="Código de país">' + CODES.map(function (c) {
      var v = c[0], lab = v === 'other' ? T.other : c[1] + ' ' + v;
      return '<option value="' + v + '"' + (S.cc === v ? ' selected' : '') + '>' + esc(lab) + '</option>';
    }).join('') + '</select>';
    return head(4, T.t4, T.d4) + '<div class="ta-field"><div class="ta-phone">' + sel +
      '<label class="ta-sr" for="ta-phone">' + esc(T.phone) + '</label><input class="ta-input ta-input-xl" id="ta-phone" name="tel" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="' + esc(S.cc === 'other' ? T.phoneFull : T.phone) + '" value="' + esc(S.phone) + '" aria-describedby="ta-err-phone"></div>' + err('phone') + '</div>';
  }
  function s5() {
    if (S.calendly) {
      var u = S.calendly, sep = u.indexOf('?') >= 0 ? '&' : '?';
      var src = u + sep + 'embed_type=Inline&hide_gdpr_banner=1&embed_domain=' + encodeURIComponent(location.host || 'localhost') +
        '&name=' + encodeURIComponent(S.name) + '&email=' + encodeURIComponent(S.email) + '&a1=' + encodeURIComponent(phoneFull());
      return head(5, T.t5, T.d5) + '<p class="ta-note">' + esc(T.calWait) + '</p><div class="ta-cal"><iframe title="Calendly" src="' + esc(src) + '" loading="lazy"></iframe></div>';
    }
    var days = businessDays();
    if (!S.day || !days.some(function (d) { return dayKey(d) === S.day; })) S.day = dayKey(days[0]);
    var h = head(5, T.t5, '') + '<p class="ta-desc ta-desc-cal"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="3" y="6" width="13" height="12" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M16 10.5l5-3v9l-5-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>' + esc(T.d5) + '</p>';
    h += '<fieldset class="ta-field"><legend class="ta-label">' + esc(T.pickDay) + '</legend><div class="ta-days" role="listbox">';
    days.forEach(function (d) {
      var top = d.rel === 0 ? T.today : d.rel === 1 ? T.tomorrow : cap(T.wdShort[d.wd]);
      h += '<button type="button" class="ta-day" data-ta-day="' + dayKey(d) + '" aria-pressed="' + (dayKey(d) === S.day) + '" aria-label="' + esc(dayLabel(d)) + '"><small>' + esc(top) + '</small><span>' + d.d + '</span><small>' + esc(T.mShort[d.m]) + '</small></button>';
    });
    h += '</div></fieldset><fieldset class="ta-field"><legend class="ta-label">' + esc(T.pickTime) + ' <span class="ta-tz">' + esc(T.tz) + '</span></legend><div class="ta-times">';
    return h + timesHtml() + '</div>' + err('slot') + '</fieldset>';
  }
  function timesHtml() {
    var cur = businessDays().filter(function (d) { return dayKey(d) === S.day; })[0], h = '';
    (cur ? cur.times : []).forEach(function (t) {
      var lab = hhmm(t), on = S.slot && S.slot.key === S.day + ' ' + lab;
      h += '<button type="button" class="ta-chip ta-time" data-ta-time="' + lab + '" aria-pressed="' + !!on + '">' + lab + '</button>';
    });
    return h;
  }
  function s6() {
    var first = (S.name || '').trim().split(/\s+/)[0];
    var rows = [[T.sumTrip, choiceLabel(S.choice, true)], [T.sumWhen, monthLabel(S.month)], [T.sumTrav, S.trav], [T.sumSlot, slotLabel()]];
    return '<div class="ta-done"><span class="ta-done-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="28" height="28"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' +
      head(6, fmt(T.t6, { name: first }), S.mode === 'tel' ? fmt(T.d6tel, { tel: TEL_LABEL }) : T.d6wa) +
      '<dl class="ta-sum">' + rows.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>' +
      '<div class="ta-redirect" aria-hidden="true"><span></span></div></div>';
  }

  function afterRender() {
    var f = step === 1 ? null : step === 2 ? $('#ta-name') : step === 3 ? $('#ta-email') : step === 4 ? $('#ta-phone') : null;
    try { (f || panel).focus({ preventScroll: true }); } catch (e) { (f || panel).focus(); }
    if (step === 5 && !S.calendly) { var on = $('.ta-day[aria-pressed="true"]'), strip = $('.ta-days'); if (on && strip) strip.scrollLeft = Math.max(0, on.getBoundingClientRect().left - strip.getBoundingClientRect().left + strip.scrollLeft - parseFloat(getComputedStyle(strip).paddingLeft)); }
    if (step === 5 && S.calendly) calWaiting = true;
  }

  /* ---------- validation ---------- */
  function showErr(id, msg) {
    var e = $('#ta-err-' + id); if (e) e.textContent = msg || '';
    var inp = id === 'name' ? $('#ta-name') : id === 'email' ? $('#ta-email') : id === 'phone' ? $('#ta-phone') : null;
    if (inp) { inp.setAttribute('aria-invalid', msg ? 'true' : 'false'); if (msg) inp.focus(); }
    return !msg;
  }
  function digits(s) { return String(s || '').replace(/\D/g, ''); }
  function phoneFull() {
    if (S.cc === 'other') { var d = digits(S.phone); return d ? '+' + d : ''; }
    var d = digits(S.phone);
    if (S.cc === '+506' && d.length === 8) d = d.slice(0, 4) + ' ' + d.slice(4);
    else if ((S.cc === '+1' || S.cc === '+52' || S.cc === '+57') && d.length === 10) d = d.slice(0, 3) + ' ' + d.slice(3, 6) + ' ' + d.slice(6);
    else if (S.cc === '+34' && d.length === 9) d = d.slice(0, 3) + ' ' + d.slice(3, 6) + ' ' + d.slice(6);
    return S.cc + ' ' + d;
  }
  function validate() {
    if (step === 1) {
      var ok = showErr('trip', S.choice ? '' : T.errTrip);
      ok = showErr('when', S.month ? '' : (depsOf(S.choice).length ? T.errDep : T.errWhen)) && ok;
      ok = showErr('trav', S.trav ? '' : T.errTrav) && ok;
      if (!ok) { var first = $('.ta-err:not(:empty)'); if (first) first.parentNode.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' }); }
      return ok;
    }
    if (step === 2) { S.name = ($('#ta-name').value || '').replace(/\s+/g, ' ').trim(); return showErr('name', S.name.length >= 2 && /\p{L}/u.test(S.name) ? '' : T.errName); }
    if (step === 3) { S.email = ($('#ta-email').value || '').trim(); return showErr('email', /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(S.email) ? '' : T.errEmail); }
    if (step === 4) {
      S.phone = $('#ta-phone').value.trim(); S.cc = $('#ta-cc').value;
      var d = digits(S.phone);
      if (S.cc === 'other') return showErr('phone', d.length >= 7 && d.length <= 15 ? '' : T.errPhoneOther);
      // tolerate users typing the country code again
      var code = S.cc.slice(1);
      if (d.length > LEN[S.cc][0] && d.indexOf(code) === 0) { d = d.slice(code.length); }
      if (S.cc === '+52' && d.length === 11 && d[0] === '1') d = d.slice(1);
      var ok4 = LEN[S.cc].indexOf(d.length) >= 0;
      if (ok4) S.phone = d;
      return showErr('phone', ok4 ? '' : fmt(T.errPhone, { n: LEN[S.cc][0] }));
    }
    if (step === 5) return showErr('slot', S.slot ? '' : T.errSlot);
    return true;
  }

  /* ---------- navigation ---------- */
  var STEP_NAMES = ['', 'trip', 'name', 'email', 'phone', 'schedule', 'done'];
  function go(n) {
    var dir = n > step ? 1 : -1;
    step = n;
    render(dir);
    track('travelu_step', { travelu_step: n, travelu_step_name: STEP_NAMES[n] });
  }
  function next() {
    if (!validate()) return;
    if (step === 1) track('travelu_trip', tripData());
    if (step === 4) track('travelu_lead', tripData());
    if (step === 5) { S.slotMode = 'native'; track('travelu_booked', Object.assign(tripData(), { travelu_slot: S.slot ? S.slot.iso : '' })); }
    if (step < 5) return go(step + 1);
    if (step === 5) finish();
  }
  function tripData() { return { travelu_trip: S.choice, travelu_month: S.month, travelu_travelers: S.trav }; }
  function finish() {
    calWaiting = false;
    go(6);
    var url = waUrl();
    window.__traveluLast = { wa: url, tel: S.mode === 'tel' ? 'tel:' + TEL : null };
    clearTimeout(redirectTimer);
    redirectTimer = setTimeout(function () {
      if (!openFlag || step !== 6) return;
      if (S.mode === 'tel') { track('travelu_call', tripData()); location.href = 'tel:' + TEL; }
      else { track('travelu_whatsapp', Object.assign(tripData(), { travelu_auto: true })); if (desktop()) { var w = window.open(url, '_blank', 'noopener'); if (w === null && !window.__traveluNoFallback) { /* popup blocked: the button stays on screen */ } } else location.href = url; }
    }, 1200);
  }
  function desktop() { return window.innerWidth > 768 && !(window.matchMedia && matchMedia('(hover: none)').matches); }
  function waUrl() {
    var msg = fmt(T.msg, {
      name: S.name, trip: choiceLabel(S.choice, true), when: monthLabel(S.month || 'flex'), trav: S.trav,
      slot: slotLabel(), email: S.email, phone: phoneFull()
    });
    return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);
  }

  /* ---------- events ---------- */
  function onClick(e) {
    var t = e.target.closest('button, a'); if (!t || !root.contains(t)) { if (e.target.hasAttribute && e.target.hasAttribute('data-ta-close')) close(); return; }
    if (t.hasAttribute('data-ta-close')) return close();
    if (t.hasAttribute('data-ta-back')) { if (step > 1 && step < 6) { calWaiting = false; go(step - 1); } return; }
    if (t.hasAttribute('data-ta-next')) return next();
    if (t.hasAttribute('data-ta-skip')) { S.slot = null; S.slotMode = 'wa'; track('travelu_booked', Object.assign(tripData(), { travelu_slot: 'whatsapp' })); return finish(); }
    if (t.hasAttribute('data-ta-change')) { S.picking = true; S.q = ''; refreshTrip(true); return; }
    if (t.hasAttribute('data-ta-choice')) { S.choice = t.getAttribute('data-ta-choice'); S.picking = false; showErr('trip', ''); refreshTrip(false); syncWhen(); return; }
    if (t.hasAttribute('data-ta-month')) { S.month = t.getAttribute('data-ta-month'); press(t, '[data-ta-month]'); showErr('when', ''); return; }
    if (t.hasAttribute('data-ta-trav')) { S.trav = t.getAttribute('data-ta-trav'); press(t, '[data-ta-trav]'); showErr('trav', ''); return; }
    if (t.hasAttribute('data-ta-day')) {
      S.day = t.getAttribute('data-ta-day'); if (S.slot && S.slot.key.indexOf(S.day + ' ') !== 0) S.slot = null;
      press(t, '[data-ta-day]'); $('.ta-times').innerHTML = timesHtml(); showErr('slot', ''); return;
    }
    if (t.hasAttribute('data-ta-time')) {
      var day = businessDays().filter(function (d) { return dayKey(d) === S.day; })[0], tm = t.getAttribute('data-ta-time'), hm = tm.split(':');
      S.slot = { key: S.day + ' ' + tm, day: day, time: tm, iso: new Date(Date.UTC(day.y, day.m, day.d, +hm[0] - CR_OFFSET, +hm[1])).toISOString() };
      press(t, '[data-ta-time]'); showErr('slot', ''); return;
    }
    if (t.hasAttribute('data-ta-wa')) { clearTimeout(redirectTimer); track('travelu_whatsapp', Object.assign(tripData(), { travelu_auto: false })); return; }
    if (t.hasAttribute('data-ta-call')) { clearTimeout(redirectTimer); track('travelu_call', tripData()); return; }
  }
  function press(btn, sel) { $$(sel).forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); }); }
  function refreshTrip(focusSearch) {
    var box = $('[data-ta-tripbox]'); if (!box) return;
    box.innerHTML = tripBox();
    if (focusSearch) { var q = $('[data-ta-q]'); if (q) q.focus(); }
    else { var c = $('[data-ta-change]'); if (c) c.focus(); }
  }
  function onInput(e) {
    if (e.target.hasAttribute('data-ta-q')) { S.q = e.target.value; $('.ta-list').innerHTML = listHtml(); $('.ta-list').scrollTop = 0; }
    if (e.target.id === 'ta-cc') { S.cc = e.target.value; $('#ta-phone').placeholder = S.cc === 'other' ? T.phoneFull : T.phone; }
    if (e.target.classList && e.target.classList.contains('ta-input')) e.target.removeAttribute('aria-invalid');
  }
  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); return close(); }
    if (e.key === 'Enter' && e.target.matches && e.target.matches('.ta-input')) { e.preventDefault(); return next(); }
    if (e.key === 'Enter' && e.target.matches && e.target.matches('[data-ta-q]')) {
      e.preventDefault(); var firstOpt = $('.ta-list [data-ta-choice]'); if (firstOpt && S.q) firstOpt.click(); return;
    }
    if (e.key === 'Tab') {
      var f = $$('button:not([disabled]), a[href], input, select, iframe, [tabindex]:not([tabindex="-1"])', panel).filter(function (x) { return x.offsetParent !== null || x === document.activeElement; });
      if (!f.length) return;
      var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === a || document.activeElement === panel)) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  }
  window.addEventListener('message', function (e) {
    if (!calWaiting || !e.data || typeof e.data !== 'object') return;
    if (e.data.event === 'calendly.event_scheduled') {
      S.slot = null; S.slotMode = 'cal';
      track('travelu_booked', Object.assign(tripData(), { travelu_slot: 'calendly' }));
      finish();
    }
  });

  /* ---------- open / close ---------- */
  function lockScroll(on) {
    var de = document.documentElement, b = document.body;
    if (on) {
      var sw = window.innerWidth - de.clientWidth;
      b.dataset.taOverflow = b.style.overflow || ''; b.dataset.taPad = b.style.paddingRight || '';
      b.style.overflow = 'hidden';
      if (sw > 0) { b.style.paddingRight = (parseFloat(getComputedStyle(b).paddingRight) + sw) + 'px'; de.style.setProperty('--ta-sbw', sw + 'px'); }
      de.classList.add('ta-lock');
    } else {
      b.style.overflow = b.dataset.taOverflow || ''; b.style.paddingRight = b.dataset.taPad || '';
      de.style.removeProperty('--ta-sbw'); de.classList.remove('ta-lock');
    }
  }
  function open(opts) {
    opts = opts || {};
    L = (document.documentElement.lang || 'es').slice(0, 2).toLowerCase() === 'en' ? 'en' : 'es';
    T = I18N[L];
    if (!root) build();
    root.setAttribute('lang', L);
    var cal = window.TRAVELU_CALENDLY;
    S = {
      mode: opts.mode === 'tel' ? 'tel' : 'wa', presetRaw: opts.trip || '', wantDate: opts.date || '', choice: '', picking: false, q: '',
      month: '', trav: '', name: S ? S.name : '', email: S ? S.email : '', cc: S ? S.cc : '+506', phone: S ? S.phone : '',
      day: null, slot: null, slotMode: '', calendly: typeof cal === 'string' && /^https?:\/\//.test(cal) ? cal : ''
    };
    step = 1;
    lastFocus = document.activeElement;
    openFlag = true;
    lockScroll(true);
    root.hidden = false;
    root.offsetHeight;
    root.classList.add('ta-open');
    render(0); bodyEl.scrollTop = 0;
    track('travelu_open', { travelu_preset: S.presetRaw });
    track('travelu_step', { travelu_step: 1, travelu_step_name: 'trip' });
    loadTrips().then(function () {
      if (!openFlag) return;
      if (S.presetRaw && !S.choice) S.choice = resolvePreset(S.presetRaw);
      if (step === 1) { refreshTrip(false); syncWhen(); afterRender(); bodyEl.scrollTop = 0; panel.scrollTop = 0; }
    });
  }
  function close() {
    if (!root || !openFlag) return;
    openFlag = false; calWaiting = false; clearTimeout(redirectTimer);
    root.classList.remove('ta-open');
    track('travelu_close', { travelu_step: step });
    setTimeout(function () { if (!openFlag) { root.hidden = true; bodyEl.innerHTML = ''; lockScroll(false); } }, reduced() ? 0 : 260);
    if (lastFocus && lastFocus.focus) try { lastFocus.focus({ preventScroll: true }); } catch (e) { }
  }

  /* ---------- triggers ---------- */
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey) return;
    var a = e.target.closest && e.target.closest('[data-activate]');
    if (!a || (root && root.contains(a))) return;
    e.preventDefault();
    var href = a.getAttribute('href') || '';
    var mode = a.getAttribute('data-activate-mode') || (/^tel:/i.test(href) ? 'tel' : 'wa');
    open({ trip: a.getAttribute('data-activate') || '', mode: mode, date: a.getAttribute('data-activate-date') || '' });
  }, true);

  // warm the trips cache when idle
  (window.requestIdleCallback || function (f) { setTimeout(f, 1200); })(function () { loadTrips(); });

  window.TraveluActivate = { open: open, close: close, waUrl: function () { return S ? waUrl() : ''; }, version: '1.1' };
})();
