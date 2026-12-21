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

  function metasDia(dia, r) {
    var ses = dia.sesion || '', fz = /fuerza ([ABCGUKO])/i.exec(ses);
    var esIntenso = function (st) { return !!(st && (st.re >= 30 || st.elev >= 150 || st.hr >= 135)); };
    var out = { plan: [], hechos: [], faltan: [], faltanCom: [], extras: [], exceso: [], vtHecho: false };
    if (dia.km >= 1) {
      var facR = esIntenso(r && r.run) ? 0.7 : 0.75;
      var minKm = rangoMin(ses, /(\d+(?:[.,]\d+)?)\s*[–-]\s*\d+(?:[.,]\d+)?\s*km/i);
      var metaKm = minKm ? Math.min(dia.km * facR, minKm * 0.9) : dia.km * facR;
      var lblR = F.num(dia.km, 1) + ' km';
      out.plan.push(lblR + ' correr');
      if (r && r.kmRun + 1e-6 >= metaKm) out.hechos.push(F.num(r.kmRun, 1) + ' km correr');
      else if (r && r.kmRun >= 0.5) out.faltan.push(F.num(Math.max(0.5, dia.km - r.kmRun), 1) + ' km por correr (llevas ' + F.num(r.kmRun, 1) + ')');
      else out.faltan.push(lblR + ' correr');
    } else if (r && r.kmRun >= 0.5) {
      out.extras.push('+' + F.num(r.kmRun, 1) + ' km correr');
    }
    // Presupuesto (framework A v0.59.0): pasarse no castiga; es sobregasto con precio. Utah 20 dic aventura, exento por ritmo.
    var exentoRitmo = dia.fecha === '2026-12-20' || /aventura/i.test(dia.sesion||'');
    if (r && r.kmRun >= 2 && dia.km >= 1 && r.kmRun > Math.max(dia.km * 1.25, dia.km + 1))
      out.exceso.push('sobregasto: ' + F.num(r.kmRun - dia.km, 1) + ' km de más (' + F.num(r.kmRun, 1) + ' vs ' + F.num(dia.km, 1) + ' previstos) — se paga bajando el próximo reto a B/C, sin recuperar nada');
    if (!exentoRitmo && r && r.kmRun >= 2 && r.minRun > 0 && /^(R|E|D)$/.test(dia.tipo || '')) {
      var ritmo = r.minRun * 60 / r.kmRun;
      if (ritmo < 390) out.exceso.push('sobregasto: fácil sobre el techo a ' + Math.floor(ritmo/60) + ':' + ('0'+Math.round(ritmo%60)).slice(-2) + '/km (fácil = 6:45–7:30, techo 6:30 que no es objetivo) — mañana versión B/C, sin castigo');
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
    if (P.RACHA && P.diaRacha) out.racha = { dia: P.diaRacha(hoyISO), meta: 365, faltan: Math.max(0, 365 - P.diaRacha(hoyISO)), fin: P.RACHA.meta };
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

    if (!hoyDia) {
      var sig = dias.filter(function (d) { return d.fecha > hoyISO; })[0];
      out.sig = sig;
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
    out.comp = metasDia(hoyDia, rHoy);
    out.manana = dias.filter(function (d) { return d.fecha > hoyISO; })[0] || null;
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
    { id: 'rojo', nom: 'Rojo', crit: 'Dolor que cambia la zancada · enfermedad · mareo' }
  ];
  function semaforoDe(iso) {
    var m = App.data && App.data.pref ? App.data.pref('semaforo', {}) : {};
    return m && /^(verde|amarillo|rojo)$/.test(m[iso] || '') ? m[iso] : null;
  }
  /* Menú extra de un día verde, según el tipo de sesión escrita. Un ítem, nunca intensidad la víspera. */
  function menuExtra(dia, manana) {
    if (!dia) return ['Sin sesión escrita hoy: verde no inventa entrenamiento. Movilidad, prevención o paseo, y a otra cosa.'];
    var ses = dia.sesion || '', tipo = dia.tipo || '';
    var viaje = /viaje|vuelo|utah/i.test(ses) || !!(P.UTAH && dia.fecha >= P.UTAH.ida && dia.fecha <= P.UTAH.vuelta);
    var taper = tipo === 'C' || /taper|descarga|semana de carrera/i.test(ses);
    var vispera = !!(manana && /^(Q|H|S|T|L|C)$/.test(manana.tipo || ''));
    if (taper) return ['Semana de carrera o taper: verde = ejecutar el plan perfecto. Sin menú extra: la forma ya está hecha y sólo se puede estropear.'];
    if (/^(Q|H|S|T)$/.test(tipo)) {
      if (viaje) return ['Calidad en viaje o altura: verde = ejecutarla perfecta, sin repetición extra. El extra se gana en casa, con datos.'];
      return ['Firma/calidad: reto A es ejecutar parejo bajo techo. La rep extra no está en el menú; verde no la compra.',
        'Progresión 3→4→5 tras 2–3 sesiones repetibles. Subir ritmo sobre el techo nunca es el reto.'];
    }
    if (tipo === 'L') return ['Elige una: +10 % de distancia como máximo, todo fácil — o últimos 10 min steady (no sub-umbral) si la forma aguanta. La regla del largo manda igual.'];
    if (vispera) return ['Mañana hay sesión clave (' + esc((App.plan.TIPOS[manana.tipo] || {}).nom || 'calidad') + '): extra = sólo volumen zona 2, +20–30 min bajo el techo fácil. Nada de rectas ni fuerza pesada hoy.'];
    if (viaje) return ['Día de viaje: extra = sólo volumen fácil Z1–Z2 (paseo o rodaje suave un poco más largo). Nada de intensidad: en viaje se protege el sueño y la sesión clave.'];
    if (dia.minBici >= 20 && !(dia.km >= 2)) return ['Elige una: +15–20 min de rodaje fácil Z1–Z2, o una serie extra de fuerza con el mismo tope de RPE (7–8,5). No las dos.'];
    if (tipo === 'D') return ['Día de descanso: verde no lo convierte en entrenamiento. Movilidad, prevención lumbar o paseo. El descanso también es el plan.'];
    return ['Elige UNA: +20–30 min zona 2 bajo el techo 6:30/km · 4–6 rectas de 15 s sueltas · bloque extra de fuerza o movilidad. No las tres.'];
  }
  function guiaSemaforo(color, dia, manana) {
    if (color === 'verde') return { titulo: 'Verde: coach pone precio, tú eliges reto A/B/C', items: menuExtra(dia, manana).concat(
      ['Presupuesto semanal: 3 fichas etiquetadas (1 calidad/firma + 1 largo + 1 libre para aventura/complicación; fuerza 2× protegida fuera de presupuesto). Extra verde = 0,5 de la libre. Desplazar la calidad escala +0,5 por vez en 14 días y la Q abre la semana siguiente.']) };
    if (color === 'amarillo') return { titulo: 'Amarillo: plan tal cual, sin extra', items: [
      'Amarillo = plan tal cual (versión A), techos intactos, sin menú extra. Versión B sólo con segunda señal (calentamiento lento, dolor, piernas que no responden): firma B = 2×6 suave y parejo (0,5 ficha) o moverla 48–72 h. Si tus ganas son atacar, el reto es precisión y cuesta +0,5: las ganas no cambian el precio del cuerpo.',
      'Si en el calentamiento las piernas responden mejor de lo esperado, no se convierte en verde a mitad de sesión: se guarda para mañana.'] };
    if (color === 'rojo') {
      var clave = dia && /^(Q|H|S|T|L|C)$/.test(dia.tipo || '');
      return { titulo: 'Rojo: bandera dura, solo versión C', items: [
        'Mínimo de la racha (1,6 km muy suave, caminando vale) o descanso total. Si caminar duele, la racha termina sin negociar: ya probó lo que tenía que probar.',
        clave ? 'La sesión clave de hoy se cancela o se mueve a un día suave sin dos duros seguidos. Nunca se «recupera» apilándola mañana.'
              : 'Nada de convertir el mínimo en sesión encubierta: hoy el entrenamiento es recuperar.',
        'Dolor que altera la zancada, enfermedad bajo el cuello, fiebre o mareo = no se entrena y se anota. Si se repite, revisión médica (framework §10).'] };
    }
    return null;
  }
  function semaforoHtml(H) {
    if (H.pausa) return ''; // en pausa manda la pausa, no el semáforo
    var color = semaforoDe(H.hoyISO), guia = guiaSemaforo(color, H.hoyDia, H.manana);
    var btns = SEMAFORO.map(function (s) {
      var on = color === s.id;
      return "<button type='button' class='sem-btn " + s.id + (on ? ' activo' : '') + "' data-semaforo='" + s.id +
        "' data-semaforo-f='" + esc(H.hoyISO) + "' aria-pressed='" + (on ? 'true' : 'false') + "'>" +
        "<span class='sem-punto' aria-hidden='true'></span><b>" + s.nom + '</b><small>' + esc(s.crit) + '</small></button>';
    }).join('');
    var tipoDia = /aventura/i.test((H.hoyDia&&H.hoyDia.sesion)||'') ? 'Aventura' : (!H.hoyDia || /^(R|D)$/.test(H.hoyDia.tipo||'')) ? 'Mantenimiento' : 'Entrenamiento';
    return "<section class='sem-card' aria-label='Semáforo de autorregulación de hoy'>" +
      "<div class='sem-top'><h3>Coach pone precio. Tú eliges el reto.</h3><p>Tipo de día: <b>"+tipoDia+"</b> · Presupuesto <b>3 fichas etiquetadas: 1 calidad + 1 largo + 1 libre</b> (fuerza 2× fuera) · Versiones A reto / B sólida / C protectora. Cuerpo × ganas: las ganas no cambian el precio del cuerpo. Banderas duras = solo C. Metas: correr resistencia → trail Retalhuleu → velocidad; bici escalada, equilibrio/piedras sin saltos, century por checkpoints 50→60→70→85→100.</p></div>" +
      "<div class='sem-btns' role='group' aria-label='Elige tu color de hoy'>" + btns + '</div>' +
      "<div class='sem-guia' aria-live='polite'>" + (guia
        ? '<b>' + esc(guia.titulo) + '</b><ul>' + guia.items.map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ul>'
        : '<p class="sem-sin">Sin marcar todavía: por defecto hoy es <b>amarillo</b> (plan tal cual, techos intactos). Marca tu color y la guía del día sale de ahí.</p>') +
      '</div></section>';
  }

  function botonesPlan(pid) {
    var NOMBRE = { estructurado: 'Normal', intermedio: 'Intermedio', brutal: 'Brutal' };
    return "<div role='group'>" + ['estructurado', 'intermedio', 'brutal'].map(function (id) {
      return "<button data-hoy-plan='" + id + "' class='" + (id === pid ? '' : 'outline secondary') + "'>" + NOMBRE[id] + '</button>';
    }).join('') + '</div>';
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

  App.hoy = { partes: partes, botonesPlan: botonesPlan, montar: montar, fecha: fecha, semaforoHtml: semaforoHtml, semaforoDe: semaforoDe };
})(this);
