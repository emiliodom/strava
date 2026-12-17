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
    // Deuda de carga (ciencia 16 dic): pasarse no castiga el día; se descuenta del próximo fácil/largo. Utah 21 dic exento por ritmo (esfuerzo en altura).
    var exentoRitmo = dia.fecha === '2026-12-21';
    if (r && r.kmRun >= 2 && dia.km >= 1 && r.kmRun > Math.max(dia.km * 1.25, dia.km + 1))
      out.exceso.push('deuda de carga: ' + F.num(r.kmRun - dia.km, 1) + ' km de más (' + F.num(r.kmRun, 1) + ' vs ' + F.num(dia.km, 1) + ' previstos) — se descuenta del próximo fácil/largo, sin recuperar nada');
    if (!exentoRitmo && r && r.kmRun >= 2 && r.minRun > 0 && /^(R|E|D)$/.test(dia.tipo || '')) {
      var ritmo = r.minRun * 60 / r.kmRun;
      if (ritmo < 390) out.exceso.push('deuda de carga: fácil sobre el techo a ' + Math.floor(ritmo/60) + ':' + ('0'+Math.round(ritmo%60)).slice(-2) + '/km (fácil = 6:45–7:30, techo 6:30 que no es objetivo) — mañana más suave, sin castigo');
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
    return !m.faltan.length ? '✓' : m.hechos.length ? '≈' : '✗'; // exceso = deuda futura, no degrada el día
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

  function botonesPlan(pid) {
    var NOMBRE = { estructurado: 'Normal', intermedio: 'Intermedio', brutal: 'Brutal' };
    return "<div role='group'>" + ['estructurado', 'intermedio', 'brutal'].map(function (id) {
      return "<button data-hoy-plan='" + id + "' class='" + (id === pid ? '' : 'outline secondary') + "'>" + NOMBRE[id] + '</button>';
    }).join('') + '</div>';
  }

  function montar(el) {
    var bs = el.querySelectorAll('[data-hoy-plan]');
    Array.prototype.forEach.call(bs, function (b) {
      b.addEventListener('click', function () {
        App.data.setPref('calPlan', b.getAttribute('data-hoy-plan'));
        if (App.refrescar) ['resumen', 'calendario', 'dia', 'bitacora', 'calidad', 'vtaper', 'menu', 'cuerpo', 'proyeccion'].forEach(function (id) { App.refrescar(id); });
      });
    });
  }

  App.hoy = { partes: partes, botonesPlan: botonesPlan, montar: montar, fecha: fecha };
})(this);
