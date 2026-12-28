/* ===== Orbe Automatiza · lo propio de las dos planillas (prueba.html y completa.html) =====
   - data-show="campo:valor|valor;otro:!valor"  muestra el bloque según lo marcado. "*" es cualquier respuesta.
   - Los campos que empiezan por "_" son internos: con ellos se arma la respuesta final en un campo oculto (data-arma).
   - data-filas: filas que se van abriendo con el botón "Agregar". */
(function () {
  'use strict';
  var f = document.querySelector('form[data-planilla]'); if (!f) return;
  var $ = function (s, r) { return (r || f).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || f).querySelectorAll(s)); };
  var uno = f.dataset.planilla === '1';

  function campos(n) { return $$('[name="' + n + '"]').filter(function (e) { return !e.closest('.hidden'); }); }
  function vs(n) {
    var out = [];
    campos(n).forEach(function (e) {
      if (e.type === 'radio' || e.type === 'checkbox') { if (!e.checked) return; var t = e.value === 'Otro' && $('[name="_' + n.replace(/^_/, '') + '_otro"]'); out.push(t && t.value.trim() ? t.value.trim() : e.value); }
      else if (e.value.trim()) out.push(e.value.trim());
    });
    return out;
  }
  function v(n) { return vs(n).join(', '); }
  function marcado(n) { return $$('[name="' + n + '"]').filter(function (e) { return !e.closest('.hidden') && (/radio|checkbox/.test(e.type) ? e.checked : e.value.trim()); }).map(function (e) { return e.value; }); }

  /* ---------- Mostrar y ocultar ---------- */
  function cumple(regla) {
    return regla.split(';').every(function (r) {
      var i = r.indexOf(':'), m = marcado(r.slice(0, i)), q = r.slice(i + 1), no = q.charAt(0) === '!';
      if (no) q = q.slice(1);
      var si = q === '*' ? m.length > 0 : q.split('|').some(function (x) { return m.indexOf(x) > -1; });
      return no ? !si : si;
    });
  }
  function ver() {
    var antes = $$('.wstep.hidden').length;
    for (var n = 0; n < 3; n++) $$('[data-show]').forEach(function (b) { b.classList.toggle('hidden', !cumple(b.dataset.show)); });
    if ($$('.wstep.hidden').length !== antes) $('[data-wizard]').dispatchEvent(new CustomEvent('orbe:pasos'));
  }

  /* ---------- Filas que se agregan ---------- */
  function filas(caja) {
    var F = $$('.fila', caja), ult = 0;
    F.forEach(function (x, i) { if ($$('input,select,textarea', x).some(function (e) { return e.value.trim(); })) ult = i; });
    var ve = Math.max(ult + 1, +caja.dataset.ve || 1); caja.dataset.ve = ve;
    F.forEach(function (x, i) { x.classList.toggle('hidden', i >= ve); });
    $('[data-mas]', caja).classList.toggle('hidden', ve >= F.length);
  }
  $$('[data-filas]').forEach(function (c) { $('[data-mas]', c).addEventListener('click', function () { c.dataset.ve = (+c.dataset.ve || 1) + 1; filas(c); var x = $$('.fila:not(.hidden)', c).pop(); if (x) $('input,textarea', x).focus(); }); });
  function lee(k, cols) {
    var out = [];
    for (var i = 1; i < 13; i++) { var r = cols.map(function (c) { return v('_' + k + '_' + c + '_' + i); }); if (r.some(Boolean)) out.push(r); }
    return out;
  }

  /* ---------- Armar las respuestas ---------- */
  function fecha(t) { var p = /^(\d{4})-(\d\d)-(\d\d)$/.exec(t || ''); return p ? p[3] + '/' + p[2] + '/' + p[1] : t; }
  function L() { return [].slice.call(arguments).filter(Boolean).join('\n'); }
  function par(e, t) { return t ? e + ': ' + t : ''; }
  function horas(a, b) { return v(a) && v(b) ? v(a) + ' a ' + v(b) : ''; }
  var ARMA = {
    planilla: function () { return uno ? 'prueba' : 'completa'; },
    contacto: function () { return v('_contacto') === 'No, a otro' ? v('_contacto_num') : v('_contacto') ? 'El mismo número' : ''; },
    horario: function () { var d = v('_dias'), h = horas('_abre', '_cierra'), x = v('_horario_mas'); return d ? d + (h ? ' de ' + h : '') + (x ? '. ' + x : '') : ''; },
    minimo: function () { var m = v('_minimo'), n = v('_minimo_n'); return m === 'En dólares' ? (n ? '$' + n.replace(/[^\d.,]/g, '') : '') : m === 'En unidades' ? (n ? n + ' unidades' : '') : m; },
    precios_dependen: function () { return v('_dependen') === 'Sí' ? v('_dependen_de') || 'Sí' : v('_dependen'); },
    promos: function () {
      var t = v('_promo'); if (t !== 'Sí') return t ? 'No hay promociones activas' : '';
      var P = lee('promo', ['que', 'precio', 'cond', 'hasta']).map(function (r) { return L(par('Promoción', r[0]), par('Precio', r[1]), par('Condición', r[2]), par('Vale hasta', fecha(r[3]))); });
      return P.join('\n\n');
    },
    fechas_programadas: function () { var t = v('_fechas'); if (t !== 'Sí, tengo fechas') return t; return lee('fecha', ['dia', 'ciudad', 'lugar']).map(function (r) { return [fecha(r[0]), r[1], r[2]].filter(Boolean).join(', '); }).join('\n'); },
    reserva_unidades: function () { return lee('res', ['que', 'cuantos', 'precio']).map(function (r) { return r[0] + (r[1] ? ': ' + r[1] : ''); }).join('\n'); },
    reserva_precios: function () { return L(lee('res', ['que', 'cuantos', 'precio']).map(function (r) { return r[2] ? r[0] + ': ' + r[2] : ''; }).filter(Boolean).join('\n'), par('Se reserva', v('_res_por')), par('Horas en que se puede reservar', v('_res_horas') === 'Otro horario' ? horas('_res_abre', '_res_cierra') : v('_res_horas'))); },
    delivery_zonas: function () { var t = v('_del'); return t === 'Según la zona' ? lee('zona', ['donde', 'precio']).map(function (r) { return r[0] + (r[1] ? ': ' + r[1] : ''); }).join('\n') : t === 'Un solo precio' ? 'Un solo precio a todas partes: ' + v('_del_precio') : t; },
    zelle_cond: function () { return v('_zelle') === 'Desde un monto' ? (v('_zelle_n') ? 'Zelle o Binance desde $' + v('_zelle_n').replace(/[^\d.,]/g, '') : '') : v('_zelle'); },
    garantias: function () { return [v('_garantia'), v('_garantia_det')].filter(Boolean).join('. '); },
    preguntas_respuestas: function () {
      return $$('[data-q]').filter(function (b) { return !b.closest('.hidden'); }).map(function (b) { var n = b.dataset.n, a = [v(n), v(n + '_d')].filter(Boolean).join('. '); return a ? 'Pregunta: ' + b.dataset.q + '\nRespuesta: ' + a : ''; }).filter(Boolean)
        .concat(lee('faq', ['p', 'r']).filter(function (r) { return r[0]; }).map(function (r) { return 'Pregunta: ' + r[0] + '\nRespuesta: ' + (r[1] || '(falta la respuesta)'); })).join('\n\n');
    },
    humano_horario: function () { var t = v('_hh'); return t === 'Otro horario' ? horas('_hh_abre', '_hh_cierra') : t; },
    facebook: function () { return v('_fb') === 'Sí' ? v('_fb_nombre') : v('_fb'); },
    datos_pago: function () {
      var B = [];
      if (v('_pm_tel')) B.push(L('Pago Móvil', par('Banco', v('_pm_banco')), par('Teléfono', v('_pm_tel')), par('Cédula o RIF', v('_pm_ced')), par('Titular', v('_pm_tit'))));
      if (v('_tr_cuenta')) B.push(L('Transferencia', par('Banco', v('_tr_banco')), par('Cuenta', [v('_tr_tipo'), v('_tr_cuenta')].filter(Boolean).join(' ')), par('Cédula o RIF', v('_tr_ced')), par('Titular', v('_tr_tit'))));
      if (v('_ze_correo')) B.push(L('Zelle', par('Correo o teléfono', v('_ze_correo')), par('Titular', v('_ze_tit'))));
      if (v('_bi_id')) B.push(L('Binance', par('Correo o ID', v('_bi_id')), par('Titular', v('_bi_tit'))));
      if (v('_otra_cuenta')) B.push(v('_otra_cuenta'));
      return B.join('\n\n');
    },
    cashea_inicial: function () { return v('_ca_ini') === 'Tengo mis porcentajes' ? v('_ca_ini_det') : v('_ca_ini'); },
    cashea_minimo: function () { return v('_ca_min') === 'Desde un monto' ? (v('_ca_min_n') ? '$' + v('_ca_min_n').replace(/[^\d.,]/g, '') : '') : v('_ca_min'); },
    cashea_promo: function () { return v('_ca_pro') === 'Sí' ? [v('_ca_pro_det'), v('_ca_pro_hasta') && 'Hasta ' + fecha(v('_ca_pro_hasta'))].filter(Boolean).join('. ') : v('_ca_pro'); },
    saludo: function () { return v('_saludo') === 'Tengo el mío' ? v('_saludo_txt') : ''; },
    reserva_temporadas: function () { return v('_temp') === 'Sí' ? lee('temp', ['cuando', 'precio']).map(function (r) { return r[0] + (r[1] ? ': ' + r[1] : ''); }).join('\n') : v('_temp') ? 'El mismo precio todo el año' : ''; },
    reserva_bloqueos: function () { return v('_bloq') === 'Sí' ? lee('bloq', ['desde', 'hasta', 'que']).map(function (r) { return [fecha(r[0]) + (r[1] ? ' al ' + fecha(r[1]) : ''), r[2]].filter(Boolean).join(': '); }).join('\n') : v('_bloq') ? 'No hay fechas bloqueadas' : ''; },
    sinonimos: function () { return lee('sin', ['calle', 'real']).map(function (r) { return '"' + r[0] + '" = ' + r[1]; }).join('\n'); },
    cambios: function () { return v('_cambio') === 'Sí' ? v('_cambio_det') : v('_cambio'); }
  };
  function arma() { $$('[data-arma]').forEach(function (e) { e.value = e.closest('.hidden') && e.dataset.arma !== 'planilla' ? '' : ARMA[e.dataset.arma]() || ''; }); }

  /* ---------- Lo que ya dijo en la primera planilla (mismo teléfono) ---------- */
  var LLAVE = 'orbe_cliente', PASA = ['negocio', 'nombre', 'whatsapp', 'tipo_negocio', 'pagos', 'cashea', 'entrega'];
  if (!uno) try {
    var dd = JSON.parse(localStorage.getItem(LLAVE) || 'null');
    if (dd && !localStorage.getItem('orbe_' + f.dataset.draft)) PASA.forEach(function (n) { $$('[name="' + n + '"]').forEach(function (e) { if (!dd[n]) return; if (/radio|checkbox/.test(e.type)) e.checked = dd[n].indexOf(e.value) > -1; else e.value = dd[n][0] || ''; }); });
  } catch (x) {}

  /* ---------- Avisos ---------- */
  function avisos() {
    var a = document.getElementById('falta-mandar'); if (!a) return; var X = [];
    if (/WhatsApp/.test(v('lista_donde'))) X.push('tu lista de precios'); if (/audio/.test(v('respuestas_como'))) X.push('el audio con las preguntas de tus clientes'); if (/WhatsApp/.test(v('fotos_como'))) X.push('tus fotos');
    a.classList.toggle('hidden', !X.length); a.querySelector('span').textContent = X.join(', ').replace(/, ([^,]*)$/, ' y $1'); a.querySelector('a').setAttribute('data-wa-txt', 'Hola Orbe, soy de ' + (v('negocio') || 'mi negocio') + ' y les mando ' + X.join(', ').replace(/, ([^,]*)$/, ' y $1'));
    a.querySelector('a').href = 'https://wa.me/' + ((window.ORBE || {}).whatsapp || '') + '?text=' + encodeURIComponent(a.querySelector('a').getAttribute('data-wa-txt'));
  }
  function todo() { ver(); arma(); avisos(); }
  /* Escribir en "Otro" lo marca solo */
  f.addEventListener('input', function (e) { var m = /^_(.+)_otro$/.exec(e.target.name || ''); if (m && e.target.value.trim()) $$('[name="' + m[1] + '"],[name="_' + m[1] + '"]').forEach(function (o) { if (o.value === 'Otro') o.checked = true; }); });
  /* Tocar otra vez una opción que no es obligatoria la quita */
  var estaba = null;
  f.addEventListener('pointerdown', function (e) { var l = e.target.closest && e.target.closest('.opt'), i = l && $('input', l); estaba = i && i.type === 'radio' && i.checked && !i.closest('.fs').querySelector('[required]') ? i : null; });
  f.addEventListener('click', function (e) { if (estaba && e.target === estaba) { estaba.checked = false; estaba = null; f.dispatchEvent(new Event('change', { bubbles: true })); } });
  f.addEventListener('input', todo); f.addEventListener('change', todo);
  f.addEventListener('submit', function () { todo(); if (uno) try { var d = {}; PASA.forEach(function (n) { d[n] = marcado(n); }); localStorage.setItem(LLAVE, JSON.stringify(d)); } catch (x) {} }, true);
  var plan = document.getElementById('plan-caja'); if (plan && $('select', plan).value) plan.classList.remove('hidden');
  if (uno) { var mas = $('[name="_mas"]'); if (mas && $$('[name="servicios"]').some(function (e) { return e.checked && e.value !== 'Orbe Responde'; })) mas.checked = true; }
  ver(); $$('[data-filas]').forEach(filas); todo();
  $('[data-wizard]').dispatchEvent(new CustomEvent('orbe:pasos'));
})();
