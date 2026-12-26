/* hoy.js — datos del día para la portada: el plan del día (normal, intermedio o brutal), comida, talla y cumplimiento contra Strava.
   No es un módulo propio: lo consume resumen.js. */
(function (global) {
  'use strict';
  var App = global.App, U = App.ui, F = App.fmt, esc = App.esc, P = App.plan;
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

  function isoLocal(d) {
    var m = d.getMonth() + 1, dd = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (dd < 10 ? '0' : '') + dd;
  }
  function planActivo() { return App.data.pref('calPlan', 'estructurado'); }
  function fecha(iso) { var d = new Date(iso + 'T12:00:00'); return DIAS[d.getDay()] + ' ' + d.getDate(); }

  /* Lo que Strava dice que se hizo ese día (agrupado por deporte para juzgar intensidad) */
  function real(D, iso) {
    var d = D.dias.filter(function (x) { return x.iso === iso; })[0];
    if (!d) return null;
    var g = d.grupos || {}, acts = (d.acts || []).filter(function (a) { return !a.anomalia; });
    var stats = function (fn) {
      var list = acts.filter(fn);
      return {
        re: list.reduce(function (s, a) { return s + (a.re || 0); }, 0),
        elev: list.reduce(function (s, a) { return s + (a.elev || 0); }, 0),
        hr: list.reduce(function (m, a) { return Math.max(m, a.hr || 0); }, 0)
      };
    };
    return {
      kmRun: d.kmRun, minRun: acts.filter(function(a){return a.grupo==='running';}).reduce(function(s,a){return s+(a.min||0);},0), bici: (g.ruta || 0) + (g.mtb || 0), fuerza: g.fuerza || 0, min: d.min,
      run: stats(function (a) { return a.grupo === 'running'; }),
      biciSt: stats(function (a) { return a.grupo === 'ruta' || a.grupo === 'mtb'; })
    };
  }

  function rangoMin(sesion, re) {
    var m = re.exec(sesion || '');
    return m ? parseFloat(m[1].replace(',', '.')) : null;
  }

  function metasDia(dia, r, proxHoras) {
    var ses = dia.sesion || '', fz = (dia.fuerzaPM && [null,'A']) || (dia.fuerzaB && [null,'B']) || /fuerza ([ABCGUKO])/i.exec(ses);
    var esIntenso = function (st) { return !!(st && (st.re >= 30 || st.elev >= 150 || st.hr >= 135)); };
    var out = { plan: [], hechos: [], faltan: [], faltanCom: [], extras: [], exceso: [], vtHecho: false };
    if (dia.km >= 1) {
      var facR = (dia.bloqueada || dia.largoBloqueado) ? 1 : esIntenso(r && r.run) ? 0.7 : 0.75; // parcial bloqueada != cumplida
      var minKm = rangoMin(ses, /(\d+(?:[.,]\d+)?)\s*[–-]\s*\d+(?:[.,]\d+)?\s*km/i);
      var metaKm = (dia.bloqueada || dia.largoBloqueado) ? dia.km : minKm ? Math.min(dia.km * facR, minKm * 0.9) : dia.km * facR;
      var lblR = F.num(dia.km, 1) + ' km';
      out.plan.push(lblR + ' correr');
      if (r && r.kmRun + 1e-6 >= metaKm) out.hechos.push(F.num(r.kmRun, 1) + ' km correr');
      else if (r && r.kmRun >= 0.5) out.faltan.push(F.num(Math.max(0.5, dia.km - r.kmRun), 1) + ' km por correr (llevas ' + F.num(r.kmRun, 1) + ')' + ((dia.bloqueada||dia.largoBloqueado) ? ' — parcial, no cumplida' : ''));
      else out.faltan.push(lblR + ' correr');
    } else if (r && r.kmRun >= 0.5) {
      out.extras.push('+' + F.num(r.kmRun, 1) + ' km correr');
    }
    // Presupuesto (framework A v0.59.0): pasarse no castiga; es sobregasto con precio. Utah 20 dic aventura, exento por ritmo.
    // Precio proporcional (v0.64.0): desviación leve se anota en el coach, no se cobra en Hoy.
    var exentoRitmo = !dia.bloqueada && (dia.fecha === '2026-12-20' || /aventura/i.test(dia.sesion||''));
    if (!exentoRitmo && r && r.kmRun >= 2 && dia.km >= 1 && /^(R|E|D|L)$/.test(dia.tipo || '')) {
      var ritmoHoy = r.minRun > 0 ? r.minRun * 60 / r.kmRun : null;
      var precioHoy = App.coaching && App.coaching._test && App.coaching._test.precioDesviacion
        ? App.coaching._test.precioDesviacion({ planKm: dia.km, realKm: r.kmRun, realMin: r.minRun, paceSpk: ritmoHoy,
            techo: dia.tipo === 'L' ? 400 : 390, horasCalidad: proxHoras != null ? proxHoras : null })
        : null;
      if (precioHoy && precioHoy.hayDesviacion && precioHoy.nivel !== 'leve')
        out.exceso.push(precioHoy.texto + ' (' + F.num(r.kmRun, 1) + ' km en ' + F.num(r.minRun, 0) + ' min vs ' + F.num(dia.km, 1) + ' km escritos)');
    }
    if (dia.minBici >= 20) {
      var facB = esIntenso(r && r.biciSt) ? 0.7 : 0.75;
      var minB = rangoMin(ses, /(\d+)\s*[–-]\s*\d+\s*min/i);
      var metaB = dia.evento ? 0.6 * dia.minBici : minB ? Math.min(dia.minBici * facB, minB * 0.9) : dia.minBici * facB;
      var lblB = dia.minBici + ' min bici';
      out.plan.push(lblB);
      if (r && r.bici + 1e-6 >= metaB) out.hechos.push(F.num(r.bici, 0) + ' min bici');
      else if (r && r.bici >= 5) out.faltan.push(Math.max(5, Math.round(dia.minBici - r.bici)) + ' min bici (llevas ' + F.num(r.bici, 0) + ')');
      else out.faltan.push(lblB);
    } else if (r && r.bici >= 5) {
      out.extras.push('+' + F.num(r.bici, 0) + ' min bici');
    }
    if (fz) {
      var kF = fz[1].toUpperCase(), ruF = P.RUTINAS && P.RUTINAS[kF];
      var lblF = 'Fuerza ' + kF + (ruF ? ' (' + ruF.min + ' min)' : '');
      out.plan.push(lblF);
      if (r && r.fuerza >= 12) out.hechos.push(lblF);
      else out.faltan.push(lblF);
    }
    if (dia.vt) {
      var ruV = P.RUTINAS && P.RUTINAS[dia.vt];
      var lblV = 'V-taper ' + dia.vt + (ruV ? ' (' + ruV.min + ' min)' : '');
      var vh = App.vtaper && App.vtaper.hechos && App.vtaper.hechos();
      out.plan.push(lblV);
      if (vh && vh[dia.fecha]) { out.vtHecho = true; out.hechos.push(lblV); }
      else out.faltanCom.push(lblV);
    }
    if (/prevención lumbar/i.test(ses)) { out.plan.push('Prevención lumbar (12 min)'); out.faltanCom.push('Prevención lumbar (12 min)'); }
    else if (/equilibrio 10 min/i.test(ses)) { out.plan.push('Equilibrio (10 min)'); out.faltanCom.push('Equilibrio (10 min)'); }
    if (dia.nat) out.plan.push('Natación opcional (' + dia.nat + ' min)');
    return out;
  }

  /* ¿Se cumplió? '✓' todo, '≈' parte, '✗' nada, '·' sin requisitos */
  function cumple(dia, r) {
    // Firma/test/cuestas hechos fáciles = parcial/no cumplida, igual que coach y calendario.
    if (dia.bloqueada && r && r.kmRun >= dia.km * 0.9 && r.minRun > 0 && (r.minRun * 60 / r.kmRun) >= 390 &&
        r.run && r.run.hr && r.run.hr < 135 && !/cuestas/i.test(dia.sesion || '')) return '≈';
    var m = metasDia(dia, r), req = m.hechos.filter(function (x) { return !/^V-taper/.test(x); }).length + m.faltan.length;
    if (!req) return !r || !r.min ? '✗' : r.min > 90 ? '≈' : '✓';
    return !m.faltan.length ? '✓' : m.hechos.length ? '≈' : '✗'; // sobregasto futuro, no degrada el día elegido
  }

  function filaReal(r) {
    if (!r || !r.min) return 'nada';
    var p = [];
    if (r.kmRun) p.push(F.num(r.kmRun, 1) + ' km');
    if (r.bici) p.push(F.num(r.bici, 0) + ' min bici');
    if (r.fuerza) p.push(F.num(r.fuerza, 0) + ' min fuerza');
    return p.join(' · ') || F.num(r.min, 0) + ' min';
  }

  /* Piezas del día para la portada: la sesión, la comida, la talla y el cumplimiento contra Strava. */
  function partes(D) {
    var pid = planActivo(), hoyISO = isoLocal(new Date());
    var dias = App.calExport.dias(pid);
    var ultimoDato = D.dias.length ? D.dias[D.dias.length - 1].iso : null;
    var hoyDia = dias.filter(function (d) { return d.fecha === hoyISO; })[0];
    var out = { pid: pid, hoyISO: hoyISO, hoyDia: hoyDia, ultimoDato: ultimoDato, dias: dias };

    var rHoy = real(D, hoyISO);
    out.realHoy = filaReal(rHoy);
    out.stravaAlDia = !(ultimoDato && ultimoDato < hoyISO);
    out.generado = D.meta && D.meta.generado ? String(D.meta.generado).slice(0, 10) : null;
    if (P.RACHA && P.diaRacha) out.racha = { dia: P.diaRacha(hoyISO), hito: 365, faltan: Math.max(0, 365 - P.diaRacha(hoyISO)), hitoFecha: P.RACHA.hito365, sigue: true };
    if (hoyDia && hoyDia.horasSemana) out.framework = { horasSemana: hoyDia.horasSemana, protagonista: hoyDia.protagonista, desnivelSemana: hoyDia.desnivelSemana, distribucion: hoyDia.distribucion };
    if (P.UTAH && hoyISO >= '2026-12-11' && hoyISO <= P.UTAH.vuelta)
      out.viaje = dias.filter(function (d) { return d.fecha >= P.UTAH.ida && d.fecha <= P.UTAH.vuelta; })
        .map(function (d) { return { fecha: d.fecha, tipo: d.tipo, sesion: d.sesion }; });

    // Los últimos siete días contra Strava.
    var filas = dias.filter(function (d) { return d.fecha < hoyISO && d.fecha >= '2026-10-06'; }).slice(-7).map(function (d) {
      var r = real(D, d.fecha), c = d.fecha > (ultimoDato || '') ? '—' : cumple(d, r);
      return [esc(fecha(d.fecha)), esc(d.sesion), esc(filaReal(r)), c];
    });
    out.buenos = filas.filter(function (f) { return f[3] === '✓'; }).length;
    out.nFilas = filas.length;
    out.tablaHtml = filas.length ? U.tabla([{ t: 'Día' }, { t: 'Plan' }, { t: 'Strava' }, { t: '' }], filas,
      { pie: out.buenos + ' de ' + filas.length + ' días cumplidos (✓ todo · ≈ parte · ✗ nada). Cuenta como cumplido el 75 % del volumen previsto (70 % si hubo intensidad o desnivel, o el mínimo del rango) y 12 min de fuerza.' }) : '';

    // La semana en curso (lunes a domingo): hecho, hoy y lo que falta.
    var lun = new Date(hoyISO + 'T12:00:00'); lun.setDate(lun.getDate() - ((lun.getDay() + 6) % 7));
    out.semana = [0, 1, 2, 3, 4, 5, 6].map(function (i) {
      var d = new Date(lun); d.setDate(lun.getDate() + i);
      var iso = isoLocal(d), pd = dias.filter(function (x) { return x.fecha === iso; })[0];
      var rh = iso === hoyISO ? real(D, iso) : null, hechoHoy = pd && rh && rh.min ? cumple(pd, rh) : null;
      var estado = pd && pd.pausa && iso >= hoyISO ? (iso === hoyISO ? 'hoy' : 'pausa') : iso < hoyISO ? (pd ? cumple(pd, real(D, iso)) : '·') : iso === hoyISO ? (hechoHoy === '✓' || hechoHoy === '≈' ? 'hoy' + hechoHoy : 'hoy') : 'pend';
      return { iso: iso, dow: ['D', 'L', 'M', 'X', 'J', 'V', 'S'][d.getDay()], tipo: pd ? pd.tipo : '·', sesion: pd ? pd.sesion : 'sin plan', estado: estado };
    });

    out.manana = dias.filter(function (d) { return d.fecha > hoyISO; })[0] || null;
    if (!hoyDia) {
      out.sig = out.manana;
      return out;
    }

    var tipo = P.TIPOS[hoyDia.tipo] || {}, dow = new Date(hoyISO + 'T12:00:00').getDay();
    var ventana = dow === 6 ? P.HORARIO.sabado : dow === 0 ? P.HORARIO.domingo : P.HORARIO.semana;
    var H = P.horarioDe ? P.horarioDe(hoyISO, hoyDia) : null;
    if (H) {
      ventana = (H.despertar ? 'despierta ' + H.despertar + ' · ' : '') + H.bloques.filter(function (b) { return b.t === 'sesion' || b.t === 'noche'; }).map(function (b) {
        var f = function (x) { var h = Math.floor(x), m = Math.round((x - h) * 60); return h + ':' + (m < 10 ? '0' : '') + m; };
        return f(b.h0) + '–' + f(b.h1) + ' ' + b.txt.toLowerCase();
      }).join(' · ') + (hoyDia.recordatorio ? ' · ⏰ ' + hoyDia.recordatorio : '') + (hoyDia.racha ? ' · mínimo de la racha: 1 milla' : '');
    }
    var partesTxt = [];
    if (hoyDia.km >= 1) partesTxt.push(F.num(hoyDia.km, 1) + ' km');
    if (hoyDia.minBici) partesTxt.push(hoyDia.minBici + ' min de bici');
    out.tipo = tipo; out.ventana = ventana; out.resumenTxt = partesTxt.join(' + ');
    out.obj = App.actividad ? App.actividad.corto(hoyDia, D) : '';
    out.detalleHtml = App.actividad ? App.actividad.detalle(hoyDia, D) : '';
    out.pausa = !!hoyDia.pausa;
    // ¿Ya está hecho? Si Strava trae lo de hoy, la portada pasa a «hecho» y enseña lo de mañana.
    out.hecho = rHoy && rHoy.min ? cumple(hoyDia, rHoy) : null;
    if (out.hecho === '✗') out.hecho = null;
    var proxBloqHoy = dias.filter(function (d) { return d.fecha > hoyISO && d.bloqueada; })[0];
    out.proxBloqueada = proxBloqHoy ? { fecha: proxBloqHoy.fecha, sesion: proxBloqHoy.sesion, horas: Math.round((new Date(proxBloqHoy.fecha) - new Date(hoyISO)) / 36e5) } : null;
    out.comp = metasDia(hoyDia, rHoy, proxBloqHoy ? Math.round((new Date(proxBloqHoy.fecha) - new Date(hoyISO)) / 36e5) : null);
    var mt = /techo\s+(\d:\d{2})/i.exec(hoyDia.sesion || '');
    out.techo = mt ? mt[1] : (/^(R|E|D)$/.test(hoyDia.tipo || '') ? '6:30' : null);
    out.notaHoy = App.notas && App.notas[hoyISO] ? App.notas[hoyISO].t : null;
    out.n = App.cuerpo && App.cuerpo.metaDia ? App.cuerpo.metaDia(pid, hoyDia) : null;
    out.talla = App.cuerpo && App.cuerpo.metaTalla ? App.cuerpo.metaTalla(pid, hoyDia) : null;
    return out;
  }


  /* ---------- semáforo de autorregulación (v0.57.0 · docs/framework.md §11) ---------- */
  var SEMAFORO = [
    { id: 'verde', nom: 'Verde', crit: 'Dormí bien · piernas frescas · sin dolor' },
    { id: 'amarillo', nom: 'Amarillo', crit: 'Algo de fatiga · sueño regular · piernas pesadas' },
    { id: 'rojo', nom: 'Rojo médico', crit: 'Dolor que altera la zancada/agudo · fiebre · mareo · pecho' }
  ];
  function semaforoDe(iso) {
    var m = App.data && App.data.pref ? App.data.pref('semaforo', {}) : {};
    return m && /^(verde|amarillo|rojo)$/.test(m[iso] || '') ? m[iso] : null;
  }
  /* Semáforo = información, no negociación (v0.63.0). Verde/amarillo: la sesión
     escrita tal cual — en calidad bloqueada, exactamente la del registro, sin
     recorte, sin rep extra, sin mover. Rojo sólo con bandera médica estrecha
     (dolor que altera la zancada/agudo, fiebre/enfermedad sistémica, mareo, pecho):
     cancela la ejecución y no se reprograma. Fatiga/sueño regular no es rojo. */
  function guiaSemaforo(color, dia, manana, prox) {
    var bloqueada = !!(dia && dia.bloqueada);
    if (color === 'verde' || color === 'amarillo') return {
      titulo: (color === 'verde' ? 'Verde' : 'Amarillo') + ': la sesión escrita, tal cual',
      items: [
        bloqueada ? '🔒 Calidad bloqueada obligatoria hoy: se ejecuta exactamente como está escrita. Sin recorte, sin repetición extra, sin moverla y sin sustituirla por aventura.'
          : 'Hoy toca lo escrito, con sus techos. El color no añade intensidad ni cambia la sesión.',
        (prox && prox.horas <= 48) || (manana && manana.bloqueada) ? 'Calidad bloqueada dentro de 48 h (' + ((prox && prox.fecha) || 'mañana') + '): hoy fácil de verdad, sin intensidad añadida ni rectas; la fuerza consolidada programada es la única excepción.'
          : 'La aventura y los extras son lo flexible; la calidad bloqueada y el largo no se compran ni se desplazan.'
      ] };
    if (color === 'rojo') return { titulo: 'Rojo médico: se cancela, no se reprograma', items: [
      'Sólo es rojo con dolor que altera la zancada o agudo, fiebre/enfermedad sistémica, mareo o síntomas de pecho. Fatiga o sueño regular no cancelan nada.',
      bloqueada ? 'La calidad bloqueada de hoy queda cancelada médica: no se mueve, no se apila y la siguiente sigue en su fecha.'
        : 'Hoy mínimo caminando de la racha si no duele (la racha sigue, sin intensidad). Nada se recupera mañana.',
      'Si se repite, revisión médica.'] };
    return null;
  }
  /* Tarjeta Mañana: siempre visible en Hoy, haya o no sesión hecha hoy. */
  function mananaHtml(H) {
    var m = H && H.manana;
    if (!m) return '';
    var tipo = (P.TIPOS[m.tipo] || {}).nom || m.tipo;
    var fz = (m.fuerzaPM && [null,'A']) || (m.fuerzaB && [null,'B']) || /fuerza ([ABCGUKO])/i.exec(m.sesion || '');
    var tipoDia = m.tipoDia || (m.bloqueada ? 'entrenamiento' : /aventura/i.test(m.sesion || '') ? 'aventura' : /^(R|D)$/.test(m.tipo || '') ? 'mantenimiento' : 'entrenamiento');
    return "<section class='sem-card manana-card' aria-label='Mañana'>" +
      "<div class='sem-top'><h3>Mañana · " + esc(fecha(m.fecha)) + (m.bloqueada ? ' · 🔒 calidad bloqueada' : '') + '</h3>' +
      '<p><b>' + esc(tipoDia) + '</b> · ' + esc(tipo) + (m.km ? ' · ' + F.num(m.km, 1) + ' km' : '') + (m.minBici ? ' · ' + m.minBici + ' min bici' : '') +
      (fz ? ' · fuerza ' + fz[1].toUpperCase() + (m.fuerzaPM ? ' PM consolidada' : m.fuerzaB ? ' corta' : '') : ' · sin fuerza pesada') + (m.horasSemana ? ' · semana ' + esc(m.horasSemana) + ' h · protagonista ' + esc(m.protagonista || '') : '') + '</p>' +
      '<p>' + esc(m.sesion) + '</p>' +
      (m.bloqueada ? '<p><b>Obligatoria tal cual:</b> no se mueve, no se recorta, no se sustituye. Protección 48 h contra intensidad añadida en días separados; la fuerza A PM consolidada del mismo día sí va.</p>' : '') +
      '</div></section>';
  }
  function semaforoHtml(H) {
    if (H.pausa) return ''; // en pausa manda la pausa, no el semáforo
    var color = semaforoDe(H.hoyISO), guia = guiaSemaforo(color, H.hoyDia, H.manana, H.proxBloqueada);
    var btns = SEMAFORO.map(function (s) {
      var on = color === s.id;
      return "<button type='button' class='sem-btn " + s.id + (on ? ' activo' : '') + "' data-semaforo='" + s.id +
        "' data-semaforo-f='" + esc(H.hoyISO) + "' aria-pressed='" + (on ? 'true' : 'false') + "'>" +
        "<span class='sem-punto' aria-hidden='true'></span><b>" + s.nom + '</b><small>' + esc(s.crit) + '</small></button>';
    }).join('');
    var tipoDia = (H.hoyDia && H.hoyDia.tipoDia) ? H.hoyDia.tipoDia : (H.hoyDia && H.hoyDia.bloqueada) ? 'entrenamiento' : /aventura/i.test((H.hoyDia&&H.hoyDia.sesion)||'') ? 'aventura' : (!H.hoyDia || /^(R|D)$/.test(H.hoyDia.tipo||'')) ? 'mantenimiento' : 'entrenamiento';
    return "<section class='sem-card' aria-label='Semáforo de autorregulación de hoy'>" +
      "<div class='sem-top'><h3>Calidad bloqueada. Lo flexible es la aventura.</h3><p>Tipo de día: <b>"+tipoDia+"</b> · La calidad del registro y el largo son obligatorios y no se compran ni se desplazan; el semáforo sólo informa. Fuerza A martes PM consolidada + B corta viernes (la protección 48 h es contra intensidad en días separados). La racha no para: día 365 = hito, recuperación con días mínimo/Z1. ' + (H.framework ? 'Semana ' + esc(H.framework.horasSemana) + ' h · protagonista ' + esc(H.framework.protagonista || '') + ' · desnivel objetivo ' + H.framework.desnivelSemana + ' m · ' + esc(H.framework.distribucion || '') + '. ' : '') + 'Metas: correr resistencia → trail Retalhuleu → velocidad; bici escalada, equilibrio/piedras sin saltos, century por checkpoints 50→60→70→85→100.</p></div>" +
      "<div class='sem-btns' role='group' aria-label='Elige tu color de hoy'>" + btns + '</div>' +
      "<div class='sem-guia' aria-live='polite'>" + (guia
        ? '<b>' + esc(guia.titulo) + '</b><ul>' + guia.items.map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ul>'
        : '<p class="sem-sin">Sin marcar: hoy toca la sesión escrita tal cual, techos intactos. Marcar el color no la cambia.</p>') +
      '</div></section>';
  }

  function botonesPlan(pid) {
    var NOMBRE = { estructurado: 'Volumen normal', intermedio: 'Volumen intermedio', brutal: 'Volumen alto' };
    return "<div role='group' aria-label='Volumen flexible (no cambia la calidad bloqueada)'>" + ['estructurado', 'intermedio', 'brutal'].map(function (id) {
      return "<button data-hoy-plan='" + id + "' class='" + (id === pid ? '' : 'outline secondary') + "'>" + NOMBRE[id] + '</button>';
    }).join('') + '<small> Sólo cambia el volumen flexible: la calidad bloqueada es idéntica en los tres.</small></div>';
  }

  function montar(el) {
    Array.prototype.forEach.call(el.querySelectorAll('[data-semaforo]'), function (b) {
      b.addEventListener('click', function () {
        var m = App.data.pref('semaforo', {}) || {};
        m[b.getAttribute('data-semaforo-f')] = b.getAttribute('data-semaforo');
        var claves = Object.keys(m).sort();
        while (claves.length > 120) delete m[claves.shift()]; // historia acotada: ~4 meses de semáforos
        App.data.setPref('semaforo', m);
        if (App.refrescar) ['resumen', 'dia'].forEach(function (id) { App.refrescar(id); });
      });
    });
    var bs = el.querySelectorAll('[data-hoy-plan]');
    Array.prototype.forEach.call(bs, function (b) {
      b.addEventListener('click', function () {
        App.data.setPref('calPlan', b.getAttribute('data-hoy-plan'));
        if (App.refrescar) ['resumen', 'calendario', 'dia', 'bitacora', 'calidad', 'vtaper', 'menu', 'cuerpo', 'proyeccion'].forEach(function (id) { App.refrescar(id); });
      });
    });
  }

  App.hoy = { partes: partes, botonesPlan: botonesPlan, montar: montar, fecha: fecha, semaforoHtml: semaforoHtml, semaforoDe: semaforoDe, mananaHtml: mananaHtml, _test: { guiaSemaforo: guiaSemaforo, mananaHtml: mananaHtml, metasDia: metasDia, cumple: cumple } };
})(this);
