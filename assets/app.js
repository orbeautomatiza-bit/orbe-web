/* ===== Orbe Automatiza · funciones de la página ===== */
(function () {
  'use strict';
  var C = window.ORBE || {};
  var HOOKS = C.webhooks || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function wa(text) {
    return 'https://wa.me/' + (C.whatsapp || '') + (text ? '?text=' + encodeURIComponent(text) : '');
  }
  function store(key, val) {
    try {
      if (val === undefined) return JSON.parse(localStorage.getItem(key) || 'null');
      if (val === null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(val));
    } catch (e) { return null; }
  }
  function params() {
    var out = {};
    try { new URLSearchParams(location.search).forEach(function (v, k) { out[k] = v; }); } catch (e) {}
    return out;
  }
  var P = params();

  /* ---------- Píxel de Meta (solo si hay número en config.js) ---------- */
  function px() {
    if (!window.fbq) return;
    try { window.fbq.apply(null, arguments); } catch (e) {}
  }
  if (C.pixelMeta && /^\d{8,20}$/.test(String(C.pixelMeta))) {
    /* Código oficial de Meta */
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');
    px('init', String(C.pixelMeta));
    px('track', 'PageView');
  }
  function pxForm(form) {
    var tipo = form.dataset.form || '';
    if (tipo === 'prueba') px('track', 'Lead', { content_name: 'Prueba gratis 7 dias' });
    else if (tipo === 'montaje') px('track', 'CompleteRegistration', { content_name: 'Planilla de montaje' });
    else px('trackCustom', 'FormularioCliente', { tipo: tipo });
  }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href*="wa.me/"]') : null;
    if (a) px('track', 'Contact', { content_name: 'WhatsApp' });
  }, true);

  /* ---------- Enlaces de WhatsApp, año, contacto ---------- */
  $$('[data-wa]').forEach(function (a) {
    a.href = wa(a.getAttribute('data-wa'));
    a.target = '_blank'; a.rel = 'noopener';
  });
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
  $$('[data-wa-visible]').forEach(function (el) { el.textContent = C.whatsappVisible || ''; });

  /* ---------- Barra superior ---------- */
  var top = $('.top');
  function onScrollTop() { if (top) top.classList.toggle('solid', window.scrollY > 24); }
  window.addEventListener('scroll', onScrollTop, { passive: true });
  onScrollTop();

  /* ---------- Menú móvil ---------- */
  var drawer = $('.drawer');
  function setDrawer(open) {
    if (!drawer) return;
    drawer.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    document.body.classList.toggle('lock', open);
    $$('.burger').forEach(function (b) { b.setAttribute('aria-expanded', open ? 'true' : 'false'); });
  }
  $$('.burger').forEach(function (b) { b.addEventListener('click', function () { setDrawer(true); }); });
  $$('[data-close]').forEach(function (b) { b.addEventListener('click', function () { setDrawer(false); }); });
  if (drawer) $$('a', drawer).forEach(function (a) { a.addEventListener('click', function () { setDrawer(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setDrawer(false); });

  /* ---------- Aparición al hacer scroll ---------- */
  var once = document.body.hasAttribute('data-once');
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); if (once) io.unobserve(e.target); }
        else if (!once) e.target.classList.remove('in');
      });
    }, { threshold: 0.12 });
    $$('.rv').forEach(function (el) {
      if (el.dataset.d) el.style.transitionDelay = el.dataset.d + 'ms';
      io.observe(el);
    });
  } else {
    $$('.rv').forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Video de fondo ---------- */
  var video = $('.bg video');
  if (video) {
    var mode = document.body.getAttribute('data-bg') || 'loop';
    video.muted = true; video.playsInline = true;
    video.setAttribute('muted', ''); video.setAttribute('playsinline', '');
    video.addEventListener('error', function () { video.remove(); });
    if (reduced) {
      video.remove();
    } else if (mode === 'scrub') {
      var seeking = false, seekStart = 0, smoothed = 0;
      video.preload = 'auto';
      video.addEventListener('seeked', function () { seeking = false; });
      var primed = video.play();
      if (primed && primed.then) primed.then(function () { video.pause(); }).catch(function () {});
      var loop = function () {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        var target = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        smoothed += (target - smoothed) * 0.1;
        if (seeking && performance.now() - seekStart > 1200) seeking = false;
        if (video.readyState >= 1 && video.duration && !seeking) {
          var t = smoothed * (video.duration - 0.05);
          if (Math.abs(video.currentTime - t) > 0.02) {
            seeking = true; seekStart = performance.now();
            try { video.currentTime = t; } catch (e) { seeking = false; }
          }
        }
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    } else {
      video.loop = true; video.autoplay = true;
      var p = video.play();
      if (p && p.then) p.then(function () { video.playbackRate = 1; }).catch(function () {});
    }
  }

  /* ---------- Video de portada (arriba) ---------- */
  $$('.topvid video').forEach(function (v) {
    if (reduced) { v.remove(); return; }
    v.muted = true; v.playsInline = true;
    v.addEventListener('error', function () { v.remove(); });
    var tp = v.play(); if (tp && tp.catch) tp.catch(function () {});
  });

  /* ---------- Compartir ---------- */
  $$('[data-share]').forEach(function (b) {
    b.addEventListener('click', function () {
      var data = { title: document.title, text: 'Orbe Automatiza: automatización con IA para tu negocio', url: location.origin + location.pathname };
      if (navigator.share) navigator.share(data).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(data.url).then(function () { b.setAttribute('aria-label', 'Enlace copiado'); }).catch(function () {});
    });
  });

  /* =====================================================
     FORMULARIOS
     ===================================================== */
  function clean(t) { return (t || '').replace(/\*/g, '').replace(/\s+/g, ' ').trim(); }
  function labelOf(el) {
    if (el.dataset.label) return el.dataset.label;
    var fs = el.closest('.fs');
    if (fs) { var lg = fs.querySelector('legend'); if (lg) return clean(lg.textContent); }
    var f = el.closest('.f');
    if (f) { var sp = f.querySelector(':scope > span'); if (sp) return clean(sp.textContent); }
    return el.name;
  }
  function fieldEls(scope) {
    return $$('input,select,textarea', scope).filter(function (el) {
      return el.name && !el.disabled && el.type !== 'submit' && el.type !== 'button' && !el.closest('.hidden');
    });
  }
  // La opción "Otro" sale con lo que la persona escribió en su casilla
  function otro(form, el) {
    if (el.value !== 'Otro') return el.value;
    var t = $('[name="_' + el.name + '_otro"]', form);
    return t && t.value.trim() ? t.value.trim() : 'Otro';
  }
  // Devuelve [{name,label,value,files}] en el orden de la página
  function collect(form) {
    var scopes = [form];
    if (form.dataset.include) { var inc = $(form.dataset.include); if (inc) scopes.unshift(inc); }
    var map = {}, order = [];
    scopes.forEach(function (scope) {
      fieldEls(scope).forEach(function (el) {
        var n = el.name;
        if (n.charAt(0) === '_') return;
        if (!map[n]) { map[n] = { name: n, label: labelOf(el), values: [], files: [] }; order.push(n); }
        if (el.type === 'checkbox' || el.type === 'radio') { if (el.checked) map[n].values.push(otro(form, el)); }
        else if (el.type === 'file') { for (var i = 0; i < el.files.length; i++) map[n].files.push(el.files[i]); }
        else if (el.value.trim() !== '') map[n].values.push(el.value.trim());
      });
    });
    return order.map(function (n) {
      var m = map[n];
      return { name: n, label: m.label, value: m.values.join(', '), files: m.files };
    });
  }
  function formData(form) {
    var fd = new FormData();
    collect(form).forEach(function (f) {
      if (f.files.length) f.files.forEach(function (file) { fd.append(f.name, file, file.name); });
      else fd.append(f.name, f.value);
    });
    fd.append('tipo', form.dataset.form || 'formulario');
    fd.append('pagina', location.pathname);
    fd.append('enviado', new Date().toISOString());
    return fd;
  }
  function summary(form) {
    var title = form.dataset.title || 'Formulario de la web';
    var lines = ['*' + title + '*', ''];
    var hasFiles = false;
    collect(form).forEach(function (f) {
      if (f.name.charAt(0) === '_') return;
      if (f.files.length) { hasFiles = true; lines.push('• ' + f.label + ': ' + f.files.map(function (x) { return x.name; }).join(', ')); }
      else if (f.value) lines.push('• ' + f.label + ': ' + f.value);
    });
    if (hasFiles) lines.push('', 'Les envío los archivos en este chat.');
    var text = lines.join('\n');
    if (text.length > 3600) text = text.slice(0, 3550) + '\n…(sigo por aquí con el resto)';
    return text;
  }
  function markBad(el, bad) {
    var box = el.closest('.fs') || el.closest('.f') || el.closest('.check');
    if (box) box.classList.toggle('bad', bad);
  }
  function validate(scope) {
    var first = null;
    fieldEls(scope).forEach(function (el) {
      var ok = el.checkValidity();
      if (el.type !== 'radio' && el.type !== 'checkbox') markBad(el, !ok);
      if (!ok && !first) first = el;
    });
    $$('.fs', scope).forEach(function (fs) {
      if (fs.closest('.hidden')) return;
      var min = parseInt(fs.dataset.min || (fs.querySelector('.opts [required]') ? '1' : '0'), 10);
      var n = $$('input:checked', fs).length;
      var bad = n < min;
      fs.classList.toggle('bad', bad);
      if (bad && !first) first = fs.querySelector('input');
    });
    $$('.check input[required]', scope).forEach(function (el) { markBad(el, !el.checked); });
    // tamaño de archivos (máx. 20 MB en total)
    var total = 0;
    $$('input[type=file]', scope).forEach(function (el) { for (var i = 0; i < el.files.length; i++) total += el.files[i].size; });
    var sizeMsg = $('[data-size-msg]', scope);
    if (total > 20 * 1024 * 1024) {
      if (sizeMsg) sizeMsg.classList.remove('hidden');
      if (!first) first = $('input[type=file]', scope);
    } else if (sizeMsg) sizeMsg.classList.add('hidden');
    if (first) {
      var target = first.closest('.fs') || first.closest('.f') || first.closest('.check') || first;
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
      setTimeout(function () { try { first.focus({ preventScroll: true }); } catch (e) {} }, 350);
      if (first.reportValidity && first.type !== 'radio' && first.type !== 'checkbox') first.reportValidity();
      return false;
    }
    return true;
  }
  document.addEventListener('input', function (e) { if (e.target.name) markBad(e.target, false); });
  document.addEventListener('change', function (e) {
    if (e.target.name) { markBad(e.target, false); var fs = e.target.closest('.fs'); if (fs) fs.classList.remove('bad'); }
  });

  // Borrador guardado en el dispositivo (sin archivos). Incluye lo que está en bloques ocultos: si no, se perdía al volver.
  function draftEls(form) {
    return $$('input,select,textarea', form).filter(function (el) { return el.name && ['file', 'hidden', 'submit', 'button'].indexOf(el.type) < 0; });
  }
  function saveDraft(form) {
    if (!form.dataset.draft) return;
    var data = {};
    draftEls(form).forEach(function (el) {
      if (el.type === 'checkbox' || el.type === 'radio') { if (el.checked) (data[el.name] = data[el.name] || []).push(el.value); }
      else data[el.name] = el.value;
    });
    store('orbe_' + form.dataset.draft, data);
  }
  function loadDraft(form) {
    if (!form.dataset.draft) return;
    var data = store('orbe_' + form.dataset.draft);
    if (!data) return;
    draftEls(form).forEach(function (el) {
      if (!(el.name in data)) return;
      if (el.type === 'checkbox' || el.type === 'radio') el.checked = data[el.name].indexOf(el.value) > -1;
      else el.value = data[el.name];
    });
  }

  function setBusy(btn, busy) {
    if (!btn) return;
    if (busy) { btn.dataset.txt = btn.innerHTML; btn.innerHTML = 'Enviando…'; btn.disabled = true; }
    else if (btn.dataset.txt) { btn.innerHTML = btn.dataset.txt; btn.disabled = false; }
  }
  function showDone(form, via, waText) {
    var done = form.dataset.done ? $(form.dataset.done) : null;
    if (!done) return;
    $$('[data-via]', done).forEach(function (el) { el.classList.toggle('hidden', el.dataset.via !== via); });
    $$('[data-wa-send]', done).forEach(function (a) { a.href = wa(waText); a.target = '_blank'; a.rel = 'noopener'; });
    var hide = form.dataset.hideOnDone ? $(form.dataset.hideOnDone) : form;
    hide.classList.add('hidden');
    done.classList.remove('hidden');
    done.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }
  function postForm(form) {
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 30000);
    return fetch(HOOKS.formularios, { method: 'POST', body: formData(form), signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { clearTimeout(timer); if (!r.ok) throw new Error('HTTP ' + r.status); return r; });
  }

  $$('form[data-form]').forEach(function (form) {
    loadDraft(form);
    form.addEventListener('input', function () { saveDraft(form); });
    form.addEventListener('change', function () { saveDraft(form); });
    form.setAttribute('novalidate', '');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var inc = form.dataset.include ? $(form.dataset.include) : null;
      if (inc && !validate(inc)) return;
      if (!validate(form)) return;
      var text = summary(form);
      var btn = $('button[type=submit]', form);
      if (HOOKS.formularios) {
        setBusy(btn, true);
        postForm(form).then(function () {
          store('orbe_' + form.dataset.draft, null);
          pxForm(form);
          showDone(form, 'web', text);
        }).catch(function () {
          showDone(form, 'fallo', text);
        }).then(function () { setBusy(btn, false); });
      } else {
        // Sin webhook: se envía por WhatsApp
        var win = window.open(wa(text), '_blank');
        if (win) { try { win.opener = null; } catch (err) {} }
        store('orbe_' + form.dataset.draft, null);
        pxForm(form);
        showDone(form, 'wa', text);
      }
    });
  });

  /* ---------- Planilla por pasos ---------- */
  $$('[data-wizard]').forEach(function (wz) {
    var steps = $$('.wstep', wz);
    var bar = $('.progress', wz);
    var name = $('[data-stepname]', wz);
    var count = $('[data-stepcount]', wz);
    var i = 0;
    function vis(k) { return steps[k] && !steps[k].classList.contains('hidden'); }
    function near(k, d) { while (steps[k] && !vis(k)) k += d; return steps[k] ? k : i; }
    function show(n) {
      i = Math.max(0, Math.min(steps.length - 1, n));
      steps.forEach(function (s, k) { s.classList.toggle('on', k === i); });
      var ord = steps.map(function (s, k) { return k; }).filter(vis);
      if (bar) bar.innerHTML = ord.map(function (k) { return '<i' + (k <= i ? ' class="on"' : '') + '></i>'; }).join('');
      if (name) name.textContent = steps[i].dataset.name || '';
      if (count) count.textContent = 'Paso ' + (ord.indexOf(i) + 1) + ' de ' + ord.length;
      var rev = $('[data-review]', steps[i]);
      if (rev) {
        rev.innerHTML = '';
        collect(wz.closest('form')).forEach(function (f) {
          if (f.name.charAt(0) === '_' || f.name === 'planilla') return;
          var v = f.files.length ? f.files.map(function (x) { return x.name; }).join(', ') : f.value;
          if (!v) return;
          var row = document.createElement('div');
          var b = document.createElement('b'); b.textContent = f.label;
          var s = document.createElement('span'); s.textContent = v;
          row.appendChild(b); row.appendChild(s); rev.appendChild(row);
        });
      }
    }
    $$('[data-next]', wz).forEach(function (b) {
      b.addEventListener('click', function () {
        if (!validate(steps[i])) return;
        show(near(i + 1, 1));
        wz.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      });
    });
    $$('[data-prev]', wz).forEach(function (b) {
      b.addEventListener('click', function () { show(near(i - 1, -1)); wz.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); });
    });
    // Si falla la validación final, volver al paso donde está el error
    var form = wz.closest('form');
    if (form) form.addEventListener('submit', function () {
      for (var k = 0; k < steps.length; k++) {
        var bad = fieldEls(steps[k]).some(function (el) { return !el.checkValidity(); }) ||
          $$('.fs[data-min]', steps[k]).some(function (fs) { return !fs.closest('.hidden') && $$('input:checked', fs).length < parseInt(fs.dataset.min, 10); });
        if (bad) { show(k); break; }
      }
    }, true);
    wz.addEventListener('orbe:pasos', function () { show(i); });
    show(0);
  });

  /* ---------- Rellenar desde la URL (?servicio=orbe-cobra&plan=pro) ---------- */
  if (P.servicio) {
    var wanted = P.servicio.split(',');
    var known = $$('input[name="servicios"]').some(function (el) { return wanted.indexOf(el.dataset.slug) > -1; });
    if (known) $$('input[name="servicios"]').forEach(function (el) { el.checked = false; });
    wanted.forEach(function (v) {
      $$('input[name="servicios"]').forEach(function (el) { if (el.value === v || el.dataset.slug === v) el.checked = true; });
    });
  }
  if (P.plan) $$('select[name="plan_deseado"]').forEach(function (s) {
    $$('option', s).forEach(function (o) { if (o.dataset.slug === P.plan) s.value = o.value; });
  });

  /* ---------- Avisos de la planilla de prueba ---------- */
  var qual = $('[data-qualify]');
  if (qual) {
    var form = qual.closest('form');
    var check = function () {
      var get = function (n) { var el = $('[name="' + n + '"]:checked', form) || $('select[name="' + n + '"]', form); return el ? el.value : ''; };
      var dia = get('clientes_dia'), sedes = get('sedes');
      var msgs = [];
      if (dia === 'Más de 170' || sedes === '2 o más') msgs.push(['ok', 'Por el tamaño de tu negocio te preparamos un plan a la medida, con un asistente por sede o línea de negocio. Llena la planilla igual y te escribimos con la cotización.']);
      if (dia === 'Menos de 5') msgs.push(['warn', 'Con menos de 5 clientes al día quizá te conviene empezar con un catálogo o menú web conectado a tu WhatsApp. Envía la planilla igual y te orientamos.']);
      qual.innerHTML = '';
      msgs.forEach(function (m) { var d = document.createElement('div'); d.className = 'hint ' + m[0]; d.textContent = m[1]; qual.appendChild(d); });
    };
    form.addEventListener('change', check);
    check();
  }

  /* ---------- Pestañas (portal de clientes) ---------- */
  $$('[data-tabs]').forEach(function (box) {
    var btns = $$('.tabs button', box), panes = $$('.tabpane', box);
    function open(id) {
      btns.forEach(function (b) { var on = b.dataset.tab === id; b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
      panes.forEach(function (p) { p.classList.toggle('on', p.id === id); });
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { open(b.dataset.tab); }); });
    var start = (location.hash || '').replace('#', '');
    open(panes.some(function (p) { return p.id === start; }) ? start : (btns[0] && btns[0].dataset.tab));
  });

  /* ---------- Consultar mi suscripción ---------- */
  var est = $('form[data-estado]');
  if (est) {
    est.setAttribute('novalidate', '');
    est.addEventListener('submit', function (e) {
      e.preventDefault();
      var inc = est.dataset.include ? $(est.dataset.include) : null;
      if (inc && !validate(inc)) return;
      var phone = ($('[name="whatsapp"]', inc || est) || {}).value || '';
      var negocio = ($('[name="negocio"]', inc || est) || {}).value || '';
      var out = $('[data-estado-out]');
      var btn = $('button[type=submit]', est);
      var waText = 'Hola Orbe, quiero consultar el estado de mi suscripción.\n• Negocio: ' + negocio + '\n• WhatsApp: ' + phone;
      var fallback = function (msg) {
        out.innerHTML = '';
        var d = document.createElement('div'); d.className = 'hint'; d.textContent = msg;
        var a = document.createElement('a'); a.className = 'btn sm'; a.style.marginTop = '12px'; a.textContent = 'Consultar por WhatsApp';
        a.href = wa(waText); a.target = '_blank'; a.rel = 'noopener';
        out.appendChild(d); out.appendChild(a);
      };
      if (!HOOKS.estado) { fallback('Te respondemos por WhatsApp con tu plan, tu próximo cobro y los cambios que te quedan este mes.'); return; }
      setBusy(btn, true);
      fetch(HOOKS.estado + (HOOKS.estado.indexOf('?') > -1 ? '&' : '?') + 'whatsapp=' + encodeURIComponent(phone) + '&negocio=' + encodeURIComponent(negocio))
        .then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (d) {
          if (!d || (!d.plan && !d.estado)) throw 0;
          var rows = [['Negocio', d.negocio], ['Plan', d.plan], ['Estado', d.estado], ['Próximo cobro', d.proximo_cobro], ['Monto', d.monto],
            ['Cambios del mes', /^\d+$/.test(String(d.cambios_incluidos)) ? (d.cambios_usados || 0) + ' de ' + d.cambios_incluidos : (d.cambios_incluidos || '—')]];
          var g = document.createElement('div'); g.className = 'status';
          rows.forEach(function (r) {
            var c = document.createElement('div'); var b = document.createElement('b'); b.textContent = r[0];
            var s = document.createElement('span'); s.textContent = r[1] != null && r[1] !== '' ? r[1] : '—';
            c.appendChild(b); c.appendChild(s); g.appendChild(c);
          });
          out.innerHTML = ''; out.appendChild(g);
        })
        .catch(function () { fallback('No encontramos tu suscripción con esos datos. Revisa que el nombre del negocio y el WhatsApp sean los mismos con los que te registraste, o consúltanos directo.'); })
        .then(function () { setBusy(btn, false); });
    });
  }

  /* ---------- Conectar Instagram / Facebook (Zernio vía n8n) ---------- */
  $$('[data-connect]').forEach(function (b) {
    b.addEventListener('click', function () {
      var box = $(b.dataset.scope || '#conectar-datos');
      if (box && !validate(box)) return;
      var red = b.dataset.connect;
      var negocio = ($('[name="negocio"]', box) || {}).value || '';
      var phone = ($('[name="whatsapp"]', box) || {}).value || '';
      var nombreRed = red === 'instagram' ? 'Instagram' : 'Facebook';
      var msg = $('[data-connect-msg]');
      var waText = 'Hola Orbe, soy de ' + negocio + ' y quiero conectar mi ' + nombreRed + ' con mi asistente. Mi WhatsApp es ' + phone + '. Me pueden enviar mi enlace?';
      var fallback = function (text) {
        if (msg) {
          msg.innerHTML = '';
          var d = document.createElement('div'); d.className = 'hint'; d.textContent = text;
          var a = document.createElement('a'); a.className = 'btn sm'; a.style.marginTop = '12px'; a.textContent = 'Pedir mi enlace por WhatsApp';
          a.href = wa(waText); a.target = '_blank'; a.rel = 'noopener';
          msg.appendChild(d); msg.appendChild(a);
        }
      };
      if (!HOOKS.conectar) { fallback('Te enviamos por WhatsApp tu enlace personal para conectar tu ' + nombreRed + '. Ábrelo desde el teléfono o la computadora donde tengas la sesión iniciada.'); return; }
      setBusy(b, true);
      var url = HOOKS.conectar + (HOOKS.conectar.indexOf('?') > -1 ? '&' : '?') +
        'plataforma=' + encodeURIComponent(red) + '&negocio=' + encodeURIComponent(negocio) + '&whatsapp=' + encodeURIComponent(phone);
      fetch(url)
        .then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (d) {
          var link = d && (d.url || d.authUrl || (d.handoff && d.handoff.url));
          if (!link || !/^https:\/\//.test(link)) throw 0;
          location.href = link;
        })
        .catch(function () { setBusy(b, false); fallback('No pudimos generar tu enlace en este momento. Pídelo por WhatsApp y te lo mandamos al momento.'); });
    });
  });
  // Al volver de Zernio llegan ?connected=instagram (éxito) o ?error=...&platform=instagram (falla)
  var okRed = P.connected || P.conectado;
  if (okRed || P.error) {
    var cm = $('[data-connect-msg]');
    var red = String(okRed || P.platform || '').toLowerCase() === 'facebook' ? 'Facebook' : 'Instagram';
    if (cm) {
      var d = document.createElement('div');
      var exito = okRed && !P.error;
      d.className = 'hint ' + (exito ? 'ok' : 'err');
      d.textContent = exito
        ? 'Listo, tu ' + red + ' quedó conectado' + (P.username ? ' (@' + P.username + ')' : '') + '. Si también usas ' + (red === 'Instagram' ? 'Facebook' : 'Instagram') + ', conéctalo con el otro botón.'
        : 'La conexión de tu ' + red + ' no se completó. Inténtalo de nuevo y recuerda marcar todas tus páginas y cuentas en cada pantalla. Si vuelve a fallar, pídenos ayuda por WhatsApp.';
      cm.appendChild(d);
      setTimeout(function () { cm.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' }); }, 400);
    }
    try { history.replaceState(null, '', location.pathname); } catch (e) {}
  }
})();
