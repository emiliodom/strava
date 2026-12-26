/* resumen.js — la portada: un tablero con todo lo importante a la mano. Cada ficha abre un modal con el detalle. */
(function (global) {
  'use strict';
  var App = global.App, U = App.ui, F = App.fmt, M = App.metrics, esc = App.esc;

  function ficha(id, lbl, val, sub, nivel, ancho) {
    return "<button type='button' class='tile" + (nivel ? ' ' + nivel : '') + (ancho ? ' ' + ancho : '') + "' data-modal='" + id + "'>" +
      "<span class='lbl'>" + esc(lbl) + "</span><span class='val'>" + val + "</span>" +
      (sub ? "<span class='sub'>" + sub + "</span>" : '') + "<span class='mas' aria-hidden='true'>ver más ›</span></button>";
  }
  function plantilla(id, titulo, cuerpo) {
    return "<template data-modal-t='" + id + "' data-titulo='" + esc(titulo) + "'>" + cuerpo + '</template>';
  }

  function render(D) {
    var H = App.hoy.partes(D), n = H.n, T = H.talla;
    var sem = D.semanas.filter(function (w) { return w.completa; });
    var ult = sem[sem.length - 1] || {};
    var hoyAct = D.dias[D.dias.length - 1] || {};
    var it = D.intensidad, hb = D.habitos;
    var largoRun = Math.max.apply(null, D.runs.map(function (a) { return a.km; }).concat([0]));
    var p15 = M.predecir(D.vdot, 15000, largoRun);
    var dias15 = App.date.diffDays(new Date(), App.date.d('2026-11-21'));
    // Tras el 21 nov la cuenta atrás pasa al siguiente evento A/B (o al siguiente de cualquier prioridad).
    var hoyISO0 = H.hoyISO;   // fecha local (toISOString daría mañana a partir de las 18:00 en Guatemala)
    var futuros = App.plan.EVENTOS.filter(function (e) { return e.fecha >= hoyISO0; }).sort(function (a, b) { return a.fecha < b.fecha ? -1 : 1; });
    var meta0 = futuros.filter(function (e) { return e.prioridad === 'A' || e.prioridad === 'B'; })[0] || futuros[0];
    var diasMeta = meta0 ? Math.max(0, App.date.diffDays(App.date.d(hoyISO0), App.date.d(meta0.fecha))) : null;
    var g15 = D.runs.filter(function (a) { return a.fechaISO === '2026-11-21' && a.km >= 14; })[0];
    var acwrOk = M.clasifAcwr(hoyAct.acwrEwma) === 'ok', monoOk = M.clasifMonotonia(ult.monotonia) === 'ok';

    var fichas = [], modales = [];

    /* ---- Hoy ---- */
    var pausa = !!(H.hoyDia && H.hoyDia.pausa), PZ = App.plan.PAUSA || {};
    if (pausa) {
      var dp = H.hoyDia;
      modales.push(plantilla('hoy', 'Entrenamiento en pausa',
        U.note('El plan está guardado, no borrado', esc(PZ.motivo || '') + ' Se retoma cuando lo autorices.', 'warn') +
        '<ul><li><b>Hoy:</b> no se entrena. Pie en alto, hielo 10–15 min varias veces al día, calzado de suela firme y apoyar sólo lo que no duela.</li>' +
        '<li><b>Radiografía:</b> pídela cuanto antes; con un dedo golpeado, hinchado o morado no se «camina» el diagnóstico.</li>' +
        '<li><b>Racha:</b> la decisión es tuya y del médico; correr con una posible fractura puede desplazarla. Síntomas, analgésicos y cómo volver: <a href="#prevencion">Pie, espalda y equilibrio</a> (Cuerpo y ciencia).</li>' +
        '<li><b>Comida:</b> sin déficit mientras sana el hueso (la energía baja retrasa la curación) y con la proteína intacta.</li></ul>' +
        U.acc('Plan original de hoy (en pausa)', U.note(esc(H.tipo.nom || 'Sesión') + ' · ' + esc(App.hoy.fecha(H.hoyISO)), '<b>' + esc(dp.sesion) + '</b>', '') + H.detalleHtml)));
    } else if (H.hoyDia) {
      var d = H.hoyDia, cp = H.comp || {}, pendM = (cp.faltan || []).concat(cp.faltanCom || []);
      var compHtml = H.realHoy && H.realHoy !== 'nada'
        ? U.note('Strava hoy vs. Calendario',
          '<b>Registrado en Strava:</b> ' + esc(H.realHoy) +
          '<br><b>Plan del calendario:</b> ' + esc((cp.plan && cp.plan.length ? cp.plan.join(' · ') : H.resumenTxt || 'día mínimo de la racha')) +
          (cp.hechos && cp.hechos.length ? '<br><b>✓ Cumplido:</b> ' + esc(cp.hechos.join(' · ')) : '') +
          (cp.extras && cp.extras.length ? '<br><b>Extra al plan:</b> ' + esc(cp.extras.join(' · ')) : '') +
          (cp.exceso && cp.exceso.length ? '<br><b>↪ Precio:</b> ' + esc(cp.exceso.join(' · ')) : '') +
          (pendM.length ? '<br><b>Falta / sin registro en Strava:</b> ' + esc(pendM.join(' · ')) : ''),
          H.hecho === '✓' ? 'ok' : 'warn')
        : '';
      var hoyPdfBar = App.pdfs
        ? "<div class='cal-pdf-row'><button type='button' class='secondary outline' data-hoy-pdf='dia' data-hoy-f='" + esc(H.hoyISO) + "' data-hoy-p='" + esc(H.pid) + "'>PDF de hoy</button>" +
          "<button type='button' class='secondary outline' data-hoy-pdf='semana' data-hoy-f='" + esc(H.hoyISO) + "' data-hoy-p='" + esc(H.pid) + "'>PDF de esta semana</button>" +
          "<a href='#entrenos'>Buscar entrenos ›</a> · <a href='#pdfs'>Más PDFs ›</a></div>"
        : '';
      /* la sesión de hoy se pinta en el hero */
      modales.push(plantilla('hoy', 'Lo que te toca hoy',
        compHtml +
        U.note(esc(H.tipo.nom || 'Sesión') + ' · ' + esc(App.hoy.fecha(H.hoyISO)),
          (H.resumenTxt ? esc(H.resumenTxt) + '. ' : '') +
          (H.obj ? 'Objetivo: <b>' + esc(H.obj) + '</b>. ' : '') + 'Ventana: ' + esc(H.ventana) + '.', d.tipo === 'C' ? 'warn' : 'ok') +
        H.detalleHtml + hoyPdfBar));
    } else {
      modales.push(plantilla('hoy', 'Lo que te toca hoy',
        U.note('Hoy no hay sesión en el plan', H.sig ? 'Lo siguiente es el ' + esc(App.hoy.fecha(H.sig.fecha)) + ': ' + esc(H.sig.sesion) + '.' :
          'Pide el bloque de diciembre y lo armamos con lo que pase en la Guatemágica.', 'warn')));
    }

    /* ---- Comer hoy ---- */
    if (n) {
      fichas.push(ficha('comer', 'Comer hoy', F.num(n.kcal, 0) + ' kcal', 'P ' + F.num(n.prot, 0) + ' g · C ' + F.num(n.carbG, 0) + ' g', ''));
      modales.push(plantilla('comer', 'Comer hoy: calorías y macros', U.kpis([
        U.kpi('Comer hoy', F.num(n.kcal, 0) + ' kcal', esc(n.modo)),
        U.kpi('Proteína', F.num(n.prot, 0) + ' g', '4 tomas de ' + F.num(n.prot / 4, 0) + ' g'),
        U.kpi('Carbohidrato', F.num(n.carbG, 0) + ' g', esc(n.carbTxt))
      ], 'k3') + '<p><small>' + esc(n.nota) + '</small></p>' + (T ? T.html : '')));
    }

    /* ---- Talla ---- */
    if (T) {
      fichas.push(ficha('talla', 'Cintura', F.num(T.cintura, 0) + ' → ' + F.num(T.meta, 0) + ' cm',
        T.pausa ? 'pausa: sin déficit mientras sana el hueso' : T.brutal ? 'mantenimiento hasta el 24 nov' : '≈ −' + F.num(T.cm, 1) + ' cm al 15 nov', 'warn'));
      modales.push(plantilla('talla', 'Meta de talla: cintura, pecho, costados y panza', T.html));
    }

    /* ---- V-taper ---- */
    if (App.vtaper) {
      var VT = App.vtaper, vts = VT.semana(), vhoy = (H.hoyDia && H.hoyDia.vt) || null, vh = VT.hechos(), vOk = !!vh[H.hoyISO];
      var vr = vhoy ? App.plan.RUTINAS[vhoy] : null;
      fichas.push(ficha('vtaper', 'V-taper', vts.hechos + ' / ' + vts.dias.length, vr ? (vOk ? 'hoy hecho ✓' : 'hoy: ' + esc(vr.min + ' min')) : 'hoy libre', vhoy && !vOk ? 'warn' : vOk ? 'ok' : ''));
      modales.push(plantilla('vtaper', 'V-taper de hoy', (vr ? '<p><b>' + esc(vr.nom) + ' · ' + vr.min + ' min</b></p>' +
        ((App.pictos && App.pictos.tira(vr.items)) || '<ol>' + vr.items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ol>') +
        "<p><button type='button' data-vt-hecho='" + esc(H.hoyISO) + "' class='" + (vOk ? 'secondary' : '') + "'>" + (vOk ? 'Quitar la marca de hoy' : 'Marcar como hecho') + '</button></p>' : '<p>Hoy no hay V-taper programado.</p>') +
        "<p><small>Las medidas y el avance están en <a href='#vtaper'>Cuerpo y ciencia → V-taper</a>.</small></p>"));
    }

    /* ---- Semana en curso ---- */
    var chipSem = H.semana.map(function (x) {
      var hv = /^hoy./.test(x.estado) ? x.estado.slice(3) : null;   // hoy ya hecho (✓) o en parte (≈)
      var s = hv || (x.estado === 'hoy' ? '●' : x.estado === 'pend' ? '○' : x.estado === 'pausa' ? '‖' : x.estado);
      var c = hv ? 'hoy ' + (hv === '✓' ? 'ok' : 'warn') : x.estado === 'hoy' ? 'hoy' : x.estado === 'pausa' ? 'pausa' : x.estado === '✓' ? 'ok' : x.estado === '✗' ? 'bad' : x.estado === '≈' ? 'warn' : '';
      return "<span class='dia " + c + "' title='" + esc(x.sesion) + "'><b>" + x.dow + '</b><i>' + esc(x.tipo) + '</i><u>' + s + '</u></span>';
    }).join('');
    var pendientes = H.semana.filter(function (x) { return x.estado === 'pend' || x.estado === 'hoy'; }).length;
    var hecho = !pausa && !(H.hoyDia && H.hoyDia.saltado) && H.hecho;   // ✓: la portada pasa a «hecho» y enseña mañana; ≈: lo que llevas y lo que falta
    /* la tira semanal se pinta dentro del hero */
    modales.push(plantilla('semana', 'Esta semana y los últimos días',
      U.tabla([{ t: 'Día' }, { t: 'Tipo' }, { t: 'Plan' }, { t: '' }], H.semana.map(function (x) {
        return [esc(App.hoy.fecha(x.iso)), esc(x.tipo), esc(x.sesion), x.estado === 'pend' ? '○' : x.estado === 'hoy' ? '●' : x.estado === 'pausa' ? '‖' : x.estado];
      }), { pie: '✓ cumplido · ≈ a medias · ✗ no · ● hoy · ○ pendiente.' }) +
      (H.tablaHtml ? '<h4>Últimos días: plan contra Strava</h4>' + H.tablaHtml : '')));

    /* ---- Strava hoy ---- */
    fichas.push(ficha('strava', 'Strava hoy', esc(H.realHoy),
      H.stravaAlDia ? (H.nFilas ? H.buenos + ' de ' + H.nFilas + ' días cumplidos' : 'al día') : 'sin sincronizar desde ' + esc(H.ultimoDato || '—'),
      H.stravaAlDia ? '' : 'warn'));
    modales.push(plantilla('strava', 'Cumplimiento contra Strava',
      (H.stravaAlDia ? '' : U.note('Strava aún no trae datos de hoy', 'La última actividad sincronizada es del ' + esc(H.ultimoDato) +
        '. Corre <code>npm run actualizar</code> en <code>connector/</code> para compararlo.', 'warn')) +
      '<p>Hasta ahora hoy: <b>' + esc(H.realHoy) + '</b>.</p>' + H.tablaHtml));

    /* ---- Guatemágica ---- */
    fichas.push(g15 ? ficha('meta', 'Guatemágica 15K', F.hms(g15.min * 60), 'hecha · ' + F.paceKm(g15.min * 60 / g15.km) + ' · tu mejor 15K', 'ok') :
      ficha('meta', 'Guatemágica 15K', dias15 + ' días', 'predicción ' + F.hms(p15.real) + ' · ' + F.paceKm(p15.real / 15), 'warn'));
    modales.push(plantilla('meta', g15 ? 'Guatemágica 15K (completada) y metas a pie' : 'Metas de carrera a pie',
      (g15 ? U.note('Guatemágica 15K completada: ' + F.hms(g15.min * 60) + ' (' + F.paceKm(g15.min * 60 / g15.km) + ')',
        'Tu mejor 15K hasta hoy (21 nov). En Charlotte se construye la resistencia a pie con tiradas largas crecientes de cara a 2027 (Medio Maratón de Cobán el 30 may).', 'ok') :
        U.note('Referencia de 15K', 'Predicción actual para 15K: ' + F.hms(p15.real) + ' (' + F.paceKm(p15.real / 15) + ').', 'warn')) +
      U.coach('Las tres metas a pie, con fecha realista',
        '<p><b>15K a 5:00/km</b> — cuatro a seis meses con entrenamiento estructurado tras subir la tirada larga a 16–18 km.</p>' +
        '<p><b>10K a 5:00/km</b> — tres a nueve meses. Con tu 5K de 23:56 (VDOT ≈ 40) ya estás cerca.</p>' +
        '<p><b>5K a 4:00/km</b> — dos a cuatro años. Exige un VDOT de 49,8 y hoy estás en ' + F.num(D.vdot, 1) + '. Es un proyecto de varias temporadas.</p>')));

    /* ---- Próximo evento ---- */
    var prox = App.plan.EVENTOS.filter(function (e) { return e.fecha >= H.hoyISO; }).sort(function (a, b) { return a.fecha < b.fecha ? -1 : 1; });
    if (prox.length) {
      var e0 = prox[0], dd = App.date.diffDays(new Date(H.hoyISO + 'T00:00:00'), new Date(e0.fecha + 'T00:00:00'));
      fichas.push(ficha('eventos', 'Próximo evento', dd === 0 ? 'hoy' : 'en ' + dd + ' días', esc(e0.nombre), ''));
      modales.push(plantilla('eventos', 'Próximos eventos', U.tabla([{ t: 'Fecha' }, { t: 'Evento' }, { t: 'Prio' }, { t: 'Nota' }],
        prox.map(function (e) { return [esc(F.fechaLarga ? F.fechaLarga(e.fecha) : e.fecha), esc(e.nombre), esc(e.prioridad), esc(e.nota || '')]; }),
        { pie: 'Cómo prepararte a 15, 10 y 5 días de cada una: módulo «Preparación».' }).replace("<div class='tw'>", "<div class='tw ev-tbl'>")));
    }

    /* ---- Forma ---- */
    fichas.push(ficha('forma', 'Forma · VDOT', F.num(D.vdot, 1), 'carga reciente (sin veredicto) · días duros cuentan, no ACWR', ''));
    modales.push(plantilla('forma', 'Dónde estás hoy', U.kpis([
      U.kpi('VDOT', F.num(D.vdot, 1), esc(D.vdotFuente)),
      U.kpi('Carga reciente', F.num(hoyAct.acwrEwma, 2), 'referencia, no veredicto', ''),
      U.kpi('Monotonía', F.num(ult.monotonia, 2), monoOk ? 'variada' : 'semana plana', monoOk ? 'ok' : 'bad'),
      U.kpi('Salida más larga', F.km(largoRun), 'tope de resistencia corriendo')
    ]) +
      U.note('Tienes un motor que la mayoría no tiene', F.num(D.extra.horas_totales, 0) + ' horas de entrenamiento en ' + D.dias.length + ' días, ' +
        F.m(D.bici.maxElev) + ' de desnivel en una sola salida y ' + F.km(D.bici.maxKm, 0) + ' como salida más larga. La base aeróbica está construida.', 'ok') +
      U.note('Pero no estás entrenando, estás acumulando', 'El ' + F.pct(it.pct.z1, 0) + ' de tus minutos de carrera son fáciles y sólo el ' + F.pct(it.pct.z3, 1) +
        ' es trabajo duro. Con ' + F.num(hb.maxRachaSinDescanso, 0) + ' días seguidos sin descansar y ' + F.num(hb.diasMinimos, 0) +
        ' días de menos de 20 minutos, el calendario está lleno y el estímulo vacío.', 'bad')));

    var cambios = App.calExport && App.calExport.cambios ? App.calExport.cambios(H.pid) : [];
    var saltadoHoy = !!(H.hoyDia && H.hoyDia.saltado);
    var puedeSaltar = !!(H.hoyDia && (saltadoHoy || H.hoyDia.tipo !== 'D')) && H.hecho !== '✓';   // si ya está hecho, no hay nada que reorganizar
    if (cambios.length) {
      modales.push(plantilla('ajustes', 'Plan reorganizado',
        '<p>Reglas fijas, sin IA: la calidad bloqueada y el largo nunca se mueven ni se recuperan; lo flexible se reparte con tope de +25 % por día y la fuerza nunca entra en la protección de 48 h.</p>' +
        '<ul class="ajustes-l">' + cambios.map(function (x) {
          return "<li class='" + esc(x.nivel) + "'><b>" + esc(App.hoy.fecha(x.fecha)) + '</b> ' + esc(x.texto) + '</li>';
        }).join('') + '</ul>' +
        "<button type='button' class='secondary outline' data-reset-saltos>Restablecer plan original</button>"));
    }

    /* Divide por un separador ignorando lo que va entre paréntesis. */
    function partir(s, sep) {
      var out = [], prof = 0, ini = 0;
      for (var i = 0; i < s.length; i++) {
        var ch = s.charAt(i);
        if (ch === '(') prof++; else if (ch === ')') prof = Math.max(0, prof - 1);
        else if (!prof && s.substr(i, sep.length) === sep) { out.push(s.slice(ini, i)); ini = i + sep.length; i += sep.length - 1; }
      }
      out.push(s.slice(ini));
      return out.map(function (x) { return x.trim(); }).filter(Boolean);
    }
    /* La sesión (texto corrido) como mini tablero: fichas, pasos, complemento, avisos y techo. */
    function sesionDash(sesion, obj, x, bici) {
      if (!sesion) return '';
      var tags = [], pasos = [], compl = [], avisos = [], techos = [], notas = [], ventana = '', ventanaSub = '';
      partir(sesion, ' · ').forEach(function (s) {
        var partes = partir(s, ' + ');
        if (partes.length >= 2 && !pasos.length) {
          var m = /^(\d{1,2}:\d{2}\s*[–-]\s*\d{1,2}:\d{2})\s*(?:\(([^)]*)\))?:\s+/.exec(partes[0]);
          if (m) { ventana = m[1]; ventanaSub = m[2] || ''; partes[0] = partes[0].slice(m[0].length); }
          partes.forEach(function (p) { (/v-taper|fuerza|boxeo|core\b|banda|pesas|movilidad|estiramiento/i.test(p) ? compl : pasos).push(p); });
        } else partes.forEach(function (p) {
          if (/v-taper|fuerza|boxeo|core\b|banda|pesas|movilidad|estiramiento/i.test(p)) compl.push(p);
          else if (/^si\s/i.test(p)) avisos.push(p);
          else if (/^(techo|tope|límite|no pases)/i.test(p)) techos.push(p);
          else if (p.length <= 34) tags.push(p);
          else notas.push(p);
        });
      });
      if (!pasos.length && !compl.length) return '';
      var tarj = function (k, v, sub) {
        return "<div class='hd-k'><span>" + k + '</span><b>' + v + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>';
      };
      var kp = '';
      if (obj) kp += tarj('Ritmo objetivo', esc(obj.replace(/\/km$/, '')), 'min/km');
      if (tags.length) kp += tarj('Enfoque', esc(tags[0].replace(/\s+de la semana$/i, '')), esc(tags.slice(1).join(' · ')));
      if (ventana) kp += tarj('Horario', esc(ventana.replace(/\s/g, '')), esc(ventanaSub.replace(/^[^;]*;\s*/, '')) || 'hora local');
      if (x) {
        var sub = [];
        if (x.am) sub.push('6–10 h ' + F.num(x.am.t, 0) + ' °C');
        if (x.md) sub.push('viento ' + F.num(x.md.v, 0) + ' km/h');
        if (x.md && x.md.pp >= 40) sub.push('lluvia ' + x.md.pp + ' %');
        if (bici && x.md) sub.push(App.clima.veredictoBici(x));
        kp += tarj('Clima', F.num(x.d.min, 0) + '–' + F.num(x.d.max, 0) + ' °C', esc(sub.join(' · ')));
      }
      var paso = function (p, i) {
        var m = /^(\d+\s*(?:×\s*\d+\s*)?(?:min|s|km|m|rectas|series|reps)\b)\s*(.*)$/i.exec(p);
        var fuerte = /×|\d:\d\d.*\/km/.test(p) && i > 0;
        return '<li' + (fuerte ? " class='main'" : '') + '><i>' + (i + 1) + "</i><span class='hd-dur'>" + (m ? esc(m[1]) : '') + "</span><span class='hd-tx'>" + esc(m ? m[2] : p) + '</span></li>';
      };
      var sec = function (t, cls, cuerpo) { return "<section class='hd-s " + cls + "'><h4>" + t + '</h4>' + cuerpo + '</section>'; };
      var lista = function (a) { return a.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join(''); };
      var cola = '';
      if (compl.length) cola += sec('Complemento', 'compl', '<ul>' + compl.map(function (t) { return '<li>' + esc(t.replace(/^\+\s*/, '')) + '</li>'; }).join('') + '</ul>');
      if (techos.length) cola += sec('Techo', 'techo', techos.map(function (t) {
        var i = t.search(/:\s/);
        return i > 0 ? '<p><b>' + esc(t.slice(0, i)) + '</b> ' + esc(t.slice(i + 1).trim()) + '</p>' : '<p>' + esc(t) + '</p>';
      }).join(''));
      if (avisos.length) cola += sec('Si algo avisa', 'aviso', lista(avisos.map(function (t) { return t.charAt(0).toUpperCase() + t.slice(1); })));
      if (notas.length) cola += sec('Nota', 'nota', lista(notas));
      return "<div class='hd'>" + (kp ? "<div class='hd-kpis'>" + kp + '</div>' : '') +
        "<div class='hd-grid'>" + (pasos.length ? sec('Sesión · ' + pasos.length + ' pasos', 'pasos', '<ol>' + pasos.map(paso).join('') + '</ol>') : '') +
        (cola ? "<div class='hd-col'>" + cola + '</div>' : '') + '</div></div>';
    }

    var c = H.comp || {}, pendHero = (c.faltan || []).concat(c.faltanCom || []);
    var heroSub = '';
    if (pausa) heroSub = esc(PZ.motivo || '');
    else if (saltadoHoy) heroSub = 'Queda registrada como no hecha; la calidad bloqueada no se reprograma.';
    else if (hecho) {
      /* libro del día: una fila por concepto en vez de una frase corrida */
      var fila = function (k, v, cls) { return v ? "<div class='hl-f" + (cls ? ' ' + cls : '') + "'><dt>" + k + '</dt><dd>' + esc(v) + '</dd></div>' : ''; };
      heroSub = "<dl class='hero-ledger'>" +
        fila('Plan', c.plan && c.plan.length ? c.plan.join(' · ') : H.resumenTxt || 'día mínimo de la racha') +
        fila('Hecho', c.hechos && c.hechos.length ? c.hechos.join(' · ') : '', 'ok') +
        fila('Extra', c.extras && c.extras.length ? c.extras.join(' · ') : '') +
        fila('Pendiente', pendHero.join(' · '), 'pend') +
        fila('Mañana', H.manana ? H.manana.sesion : '') + '</dl>';
    } else if (H.hoyDia) {
      heroSub = sesionDash(H.hoyDia.sesion, H.obj, App.clima && App.clima.dia ? App.clima.dia(H.hoyISO) : null, H.hoyDia.minBici > 0) ||
        esc((H.obj ? 'Objetivo ' + H.obj + ' · ' : '') + H.hoyDia.sesion);
    } else {
      heroSub = H.sig ? 'Sigue: ' + esc(H.sig.sesion) : 'revisa el marco en docs/framework.md';
    }

    var heroHtml = "<div class='hero" + (pausa ? ' pausa' : '') + "' data-tipo='" + esc(H.hoyDia ? H.hoyDia.tipo : '-') + "'>" +
      "<div class='hero-top'><span class='hero-fecha'>" + esc(App.hoy.fecha(H.hoyISO)) + "</span>" +
      (pausa ? "<span class='hero-chip'>En pausa</span>" : H.hoyDia ? "<span class='hero-chip'>" + esc(H.tipo.nom || 'Sesión') + "</span>" : '') +
      (H.racha ? "<span class='hero-chip'>Racha día " + H.racha.dia + (H.racha.faltan ? ' · faltan ' + H.racha.faltan + ' para el hito 365' : ' · hito 365 ✓') + ' · la racha sigue</span>' : '') +
      (H.framework ? "<span class='hero-chip'>Semana " + esc(H.framework.horasSemana) + ' h · protagonista ' + esc(H.framework.protagonista || '') + '</span>' : '') +
      (H.techo ? "<span class='hero-chip'>Techo " + esc(H.techo) + '/km · no objetivo</span>' : '') +
      (H.generado ? "<span class='hero-chip'>Datos " + esc(H.generado) + '</span>' : '') + '</div>' +
      (H.viaje && H.viaje.length ? "<p class='hero-clima'><b>Utah 18–22 dic:</b> " + H.viaje.map(function (v) { return esc(App.hoy.fecha(v.fecha)) + ' ' + esc(v.tipo); }).join(' · ') + ' · aventura 20 dic, suelo de racha 21 dic</p>' : '') +
      "<p class='hero-k'>" + (pausa ? 'Hasta nuevo aviso' : saltadoHoy ? 'Hoy' : hecho === '✓' ? 'Hoy · hecho' : hecho ? 'Hoy · en curso' : 'Hoy toca') + '</p>' +
      "<h2 class='hero-t'>" + (pausa ? 'Pausa' : saltadoHoy ? 'Sesión saltada' : hecho ? esc(H.realHoy) : H.hoyDia ? esc(H.resumenTxt || 'Día mínimo de la racha') : 'Sin sesión') + '</h2>' +
      (/^<(dl|div)/.test(heroSub) ? heroSub : "<p class='hero-s'>" + heroSub + '</p>') +
      (function () {   // clima de hoy (Open-Meteo / NWS) y regla del frío para la bici
        var x = App.clima && App.clima.dia(H.hoyISO); if (!x || pausa || /^<div class='hd'/.test(heroSub)) return '';
        var bici = H.hoyDia && H.hoyDia.minBici > 0 && !hecho;
        return "<p class='hero-clima'>" + App.clima.lineaDia(x) + (bici && x.md ? ' · <b>' + esc(App.clima.veredictoBici(x)) + '</b>' : '') + '</p>';
      })() +
      "<div class='hero-row'><button type='button' class='hero-cta' data-modal='hoy'>" + (pausa ? 'Qué hacer ›' : hecho ? 'Ver lo de hoy ›' : 'Ver sesión ›') + "</button>" +
      (meta0 ? "<div class='hero-race'><b>" + (diasMeta === 0 ? 'hoy' : diasMeta) + "</b><span>" + (diasMeta === 0 ? 'es el día:' : 'días a') + '<br>' + esc(meta0.nombre.replace(/\s*\(.*\)$/, '')) + '</span></div>' : '') + '</div>' +
      (!pausa && (puedeSaltar || cambios.length) ? "<div class='hero-acts'>" +
        (puedeSaltar ? "<button type='button' class='hero-skip' data-saltar='" + esc(H.hoyISO) + "'>" + (saltadoHoy ? 'Sí la hice · deshacer' : 'No la hice · reorganizar') + '</button>' : '') +
        (cambios.length ? "<button type='button' class='hero-chg' data-modal='ajustes'>Plan reorganizado · " + cambios.length + ' cambios ›</button>' : '') + '</div>' : '') +
      "<button type='button' class='hero-week' data-modal='semana' aria-label='Ver la semana'>" +
      "<span class='hero-wl'>Esta semana · " + (pausa ? 'entrenamiento en pausa' : pendientes + ' días por delante') + "</span><span class='strip'>" + chipSem + '</span></button>' +
      '</div>';

    return "<div class='port'>" + heroHtml + (App.hoy.mananaHtml ? App.hoy.mananaHtml(H) : '') + (App.hoy.semaforoHtml ? App.hoy.semaforoHtml(H) : '') +
      "<div class='port-top'><div><h3>Tu tablero</h3><p class='lede'>Desliza las fichas · plan activo</p></div>" +
      App.hoy.botonesPlan(H.pid) + '</div>' +
      "<div class='tiles slider' id='slider'>" + fichas.join('') + "</div><div class='dots' id='dots' aria-hidden='true'></div>" + modales.join('') +
      "<dialog id='portDlg' class='port-dlg'><article><header><b id='portDlgT'></b>" +
      "<button type='button' class='close-x' aria-label='Cerrar' data-cerrar>✕</button></header><div id='portDlgB'></div></article></dialog>" +
      "<p class='lede'>Navega arriba o en la barra inferior para ver el calendario por meses, rendimiento, guía de resistencia, metas 2027, comida y horarios.</p></div>";
  }

  function montar(el) {
    if (App.hoy) App.hoy.montar(el);
    var sl = el.querySelector('#slider'), dots = el.querySelector('#dots');
    if (sl && dots) {
      var cards = sl.children;
      dots.innerHTML = Array.prototype.map.call(cards, function () { return '<i></i>'; }).join('');
      var pintarDots = function () {
        var w = cards[0] ? cards[0].offsetWidth + 12 : 1, k = Math.round(sl.scrollLeft / w);
        Array.prototype.forEach.call(dots.children, function (d, i) { d.className = i === k ? 'on' : ''; });
      };
      sl.addEventListener('scroll', function () { requestAnimationFrame(pintarDots); }, { passive: true });
      pintarDots();
    }
    var dlg = el.querySelector('#portDlg');
    if (!dlg) return;
    function abrir(id) {
      var t = el.querySelector("template[data-modal-t='" + id + "']");
      if (!t) return;
      el.querySelector('#portDlgT').textContent = t.getAttribute('data-titulo') || '';
      el.querySelector('#portDlgB').innerHTML = t.innerHTML;
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    }
    Array.prototype.forEach.call(el.querySelectorAll('[data-modal]'), function (b) {
      b.addEventListener('click', function () { abrir(b.getAttribute('data-modal')); });
    });
    var CE = App.calExport;
    dlg.addEventListener('click', function (ev) {
      var b = ev.target.closest && ev.target.closest('[data-vt-hecho]');
      if (!b) return;
      dlg.close();
      App.vtaper.marcar(b.getAttribute('data-vt-hecho'));
    });
    var sk = el.querySelector('[data-saltar]');
    if (sk && CE) sk.addEventListener('click', function () {
      var f = sk.getAttribute('data-saltar');
      if (!CE.estaSaltado(f) && !confirm('¿Marcar la sesión de hoy como no hecha? El plan se reorganiza con reglas fijas y puedes deshacerlo.')) return;
      CE.alternarSalto(f);
      ['resumen', 'dia', 'calendario', 'cuerpo', 'proyeccion'].forEach(function (id) { App.refrescar(id); });
    });
    dlg.addEventListener('click', function (ev) {
      var pb = ev.target.closest && ev.target.closest('button[data-hoy-pdf]');
      if (pb && App.pdfs) {
        var alc = pb.getAttribute('data-hoy-pdf'), fPdf = pb.getAttribute('data-hoy-f'), pPdf = pb.getAttribute('data-hoy-p');
        dlg.close();
        App.pdfs.vistaPrevia({ alcance: alc, valor: fPdf, plan: pPdf });
        return;
      }
      if (ev.target === dlg || ev.target.closest('[data-cerrar]') || ev.target.closest('a[href^="#"]')) dlg.close();
      if (CE && ev.target.closest('[data-reset-saltos]')) {
        CE.restablecerSaltos(); dlg.close();
        ['resumen', 'dia', 'calendario', 'cuerpo', 'proyeccion'].forEach(function (id) { App.refrescar(id); });
      }
    });
  }

  App.mods.push({ id: 'resumen', nom: 'Resumen', tab: 'Inicio', icono: 'M3 11l9-8 9 8M5 10v10h14V10', render: render, montar: montar });
})(this);
