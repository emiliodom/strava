/* replan.js — reorganiza el calendario cuando no se hizo una sesión. Algoritmo de reglas, sin IA.
   Entrada: la lista de días del plan, las fechas «no la hice» y la fecha de hoy.
   Salida: { dias, cambios } con los días ya reajustados y una bitácora legible.

   Reglas (en orden):
   0. CALIDAD BLOQUEADA (registro 21 dic–14 mar) y largo bloqueado: nunca se mueven,
      bajan ni convierten. Parcial = parcial, no cumplida. No hecha = no hecha, sin
      recuperación; cancelada médica tampoco se reprograma ni se apila. Ninguna sesión
      dura puede aterrizar en la ventana fuera del registro. La fuerza reprogramada
      nunca entra en la protección de 48 h de una bloqueada. Sin truncado 1,25× en bloqueadas.
   1. Una competencia no se recupera. Un día mínimo/Z1 de la racha tampoco hay qué recuperar: la racha sigue.
   2. Si ya hay algo hecho en Strava ese día, sólo se reprograma lo que falta (plan − real).
   3. Sesión DURA (Q, H, S, T, F, V, M, L): se muda entera al primer día de los próximos 4 que sea suave (E/R/D) y que
      no deje dos días duros seguidos, ni caiga a ≤2 días de una competencia A/B (≤1 de cualquier otra).
      Si no hay hueco seguro, se baja a volumen fácil (70 %).
   4. Volumen fácil (km de carrera, minutos de bici) se reparte en los próximos 4 días con tope de +25 % por día
      (máx. +2 km y +20 min). Lo que no cabe se descarta: no se «cobra» el atraso de golpe.
   5. Fuerza: pasa al primer día suave de los próximos 4 que no tenga ya fuerza.
   Un día ya reprogramado no vuelve a recibir una sesión dura. */
(function (global) {
  'use strict';
  var App = global.App || (global.App = {});

  var DUROS = { Q: 1, H: 1, S: 1, T: 1, F: 1, V: 1, M: 1, L: 1 };
  var SUAVES = { E: 1, R: 1, D: 1 };
  var VENTANA = 4;
  var DOW = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  var RE_FUERZA = /fuerza ([ABCGUKO])/i;

  function iso(d) {
    var m = d.getMonth() + 1, dd = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (dd < 10 ? '0' : '') + dd;
  }
  function corta(f) { var d = new Date(f + 'T12:00:00'); return DOW[d.getDay()] + ' ' + d.getDate(); }
  function r05(x) { return Math.round(x * 2) / 2; }
  function r5(x) { return Math.round(x / 5) * 5; }

  function reorganizar(lista, saltos, hoy, ctx) {
    ctx = ctx || {};
    var INFO = ctx.info || {};
    var EVT = {}; ((App.plan && App.plan.EVENTOS) || []).forEach(function (e) { EVT[e.id] = e; });
    hoy = hoy || iso(new Date());
    var L = lista.map(function (d) { return Object.assign({}, d); });
    var cambios = [];
    function nota(fecha, nivel, texto) { cambios.push({ fecha: fecha, nivel: nivel, texto: texto }); }

    function duro(d) { return !!d && (DUROS[d.tipo] || d.tipo === 'C' || !!d.evento); }
    var REG = (App.plan && App.plan.CALIDAD_BLOQUEADA) || null;
    function enVentana(f) { return !!(REG && f >= REG.desde && f <= REG.hasta); }
    function esBloqueada(d) { return !!(d && (d.bloqueada || (REG && REG.dias[d.fecha]))); }
    function esLargoBloqueado(d) { return !!(d && d.tipo === 'L' && (d.largoBloqueado || enVentana(d.fecha))); }
    function enProteccion48(f) {
      if (!REG) return false;
      return Object.keys(REG.dias).some(function (q) {
        var dd = Math.round((new Date(f + 'T12:00:00') - new Date(q + 'T12:00:00')) / 864e5);
        return dd >= -2 && dd <= 1;
      });
    }
    function protegido(j) {   // demasiado cerca de una competencia como para cargar más
      for (var k = 1; k <= 2; k++) {
        var e = L[j + k];
        if (e && e.evento) {
          var ev = EVT[e.evento];
          if (k === 1 || (ev && (ev.prioridad === 'A' || ev.prioridad === 'B'))) return true;
        }
      }
      return false;
    }
    function ventana(i, n) {  // candidatos: los próximos n días, siempre después de hoy
      var out = [];
      for (var j = i + 1; j < L.length && j <= i + (n || VENTANA); j++) {
        if (L[j].fecha > hoy && !L[j].evento) out.push(j);
      }
      return out;
    }

    function moverDura(i, kmPlan, biciPlan, sesion, tipo, fecha) {
      var cand = ventana(i, 6).filter(function (j) {
        var t = L[j];
        if (enVentana(t.fecha) && !esBloqueada(t)) return false;   // ninguna dura nueva en la ventana
        if (esBloqueada(t) || esLargoBloqueado(t)) return false;
        return SUAVES[t.tipo] && !t.movido && !protegido(j) && !enProteccion48(t.fecha) && !duro(L[j - 1]) && !duro(L[j + 1]);
      });
      if (!cand.length) return false;
      var j = cand[0], t = L[j];
      var fzDestino = RE_FUERZA.exec(t.sesion || ''), fzOrigen = RE_FUERZA.test(sesion || '');
      t.tipoOriginal = t.tipo; t.sesionOriginal = t.sesion;
      t.tipo = tipo; t.km = kmPlan; t.minBici = biciPlan; t.movido = true;
      t.sesion = sesion + ' · reprogramada del ' + corta(fecha) + (!fzOrigen && fzDestino ? ' + fuerza ' + fzDestino[1].toUpperCase() : '');
      nota(t.fecha, 'ok', 'Pasa aquí la sesión dura del ' + corta(fecha) + ' (' + sesion + '). El plan que tenías este día (' + t.sesionOriginal + ') se sustituye.');
      return true;
    }

    function repartir(i, km, bici, fecha) {
      var restoKm = km, restoBici = bici;
      ventana(i).forEach(function (j) {
        var t = L[j];
        if (protegido(j) || duro(t) || t.movido || esBloqueada(t) || esLargoBloqueado(t) || enProteccion48(t.fecha)) return;
        if (restoKm >= 1 && (t.tipo === 'E' || t.tipo === 'R' || t.tipo === 'B')) {
          var topeKm = Math.min(2, Math.max(1, r05((t.kmOriginalReparto || t.km) * 0.25)));
          if (t.kmOriginalReparto == null) t.kmOriginalReparto = t.km;
          var addKm = Math.min(restoKm, Math.max(0, topeKm - (t.repartoKm || 0)));   // tope acumulado por día, no por salto
          if (addKm > 0) t.repartoKm = (t.repartoKm || 0) + addKm;
          if (addKm <= 0) return;
          t.km = r05(t.km + addKm); restoKm -= addKm;
          t.sesion += ' (+' + addKm + ' km del ' + corta(fecha) + ')';
          nota(t.fecha, 'ok', '+' + addKm + ' km fáciles del ' + corta(fecha) + '.');
        }
        if (restoBici >= 20 && t.minBici >= 20) {
          if (t.biciOriginalReparto == null) t.biciOriginalReparto = t.minBici;
          var topeB = Math.min(20, Math.max(5, r5(t.biciOriginalReparto * 0.25)));
          var addB = Math.min(restoBici, Math.max(0, topeB - (t.repartoBici || 0)));
          if (addB > 0) t.repartoBici = (t.repartoBici || 0) + addB;
          t.minBici += addB; restoBici -= addB;
          t.sesion += ' (+' + addB + ' min bici del ' + corta(fecha) + ')';
          nota(t.fecha, 'ok', '+' + addB + ' min de bici del ' + corta(fecha) + '.');
        }
      });
      if (restoKm >= 1) nota(fecha, 'warn', 'No se recuperan ' + r05(restoKm) + ' km: no caben sin pasar el tope de +25 % por día.');
      if (restoBici >= 20) nota(fecha, 'warn', 'No se recuperan ' + restoBici + ' min de bici: no caben sin pasar el tope por día.');
    }

    function moverFuerza(i, letra, fecha) {
      var cand = ventana(i).filter(function (j) {
        var t = L[j];
        return (SUAVES[t.tipo] || t.tipo === 'B') && !RE_FUERZA.test(t.sesion || '') && !protegido(j) && !t.movido
          && !esBloqueada(t) && !enProteccion48(t.fecha);
      });
      if (!cand.length) { nota(fecha, 'warn', 'La fuerza ' + letra + ' no tiene un día seguro en los próximos ' + VENTANA + ' días: se descarta.'); return; }
      var t = L[cand[0]];
      t.sesion += ' + fuerza ' + letra;
      nota(t.fecha, 'ok', 'Pasa aquí la fuerza ' + letra + ' del ' + corta(fecha) + '.');
    }

    var perdidas = Object.keys(saltos || {}).filter(function (f) { return saltos[f] === 2; }).sort();
    Object.keys(saltos || {}).sort().forEach(function (f) {
      var i = -1;
      L.forEach(function (d, k) { if (d.fecha === f) i = k; });
      if (i < 0) return;
      var d = L[i], real = d.real || {}, sinCalidad = saltos[f] === 2;
      if (esBloqueada(d) || esLargoBloqueado(d)) {
        var que = esBloqueada(d) ? 'Calidad bloqueada' : 'Largo bloqueado';
        if (saltos[f] === 3) { d.parcial = true; d.cumplida = false;
          nota(f, 'warn', que + ' parcial: cuenta como parcial, no como cumplida. No se reprograma ni se completa otro día.'); }
        else if (saltos[f] === 4) { d.canceladaMedica = true; d.cumplida = false;
          nota(f, 'warn', que + ' cancelada por bandera médica estrecha: no se reprograma, no se apila, la siguiente bloqueada sigue en su fecha.'); }
        else { d.noHecha = true; d.cumplida = false;
          nota(f, 'warn', que + ' no hecha: queda no hecha, sin recuperación ni sustitución. La siguiente bloqueada sigue en su fecha.'); }
        return;
      }
      if (/aventura|mantenimiento|suelo de racha/i.test(d.sesion || '')) {
        nota(f, 'ok', 'Framework A: aventura/mantenimiento no se reprograma ni se cobra dos veces; el precio ya fue elegido.');
        return;
      }
      var kmPlan = d.km || 0, biciPlan = d.minBici || 0, sesion = d.sesion || '', tipo = d.tipo;
      if (saltos[f] === 3) {   // calidad parcial: hubo esfuerzo real, se anota y no se reprograma
        d.parcial = true; d.cumplida = false;
        nota(f, 'warn', 'Calidad parcial (' + d.sesion + '): hubo esfuerzo sostenido pero por debajo de lo que pedía la sesión. No se reprograma; ' + (INFO[f] ? INFO[f].replace(/\.\s*$/, '') + '.' : 'el volumen cuenta.'));
        return;
      }
      d.saltado = true;
      if (sinCalidad && DUROS[d.tipo]) {   // se corrió, pero fácil: la calidad no se hizo
        var kmR = real.km || 0, bR = real.minBici || 0, ses = d.sesion || '', tp = d.tipo, kmP = d.km || 0, bP = d.minBici || 0;
        d.sesionOriginal = ses; d.tipoOriginal = tp; d.tipo = 'E'; d.km = kmR; d.minBici = bR; d.sesion = 'Hecho fácil, sin calidad: ' + ses;
        nota(f, 'warn', 'Se hizo fácil (' + r05(kmR) + ' km): la calidad (' + ses + ') no se cumplió.' + (INFO[f] ? ' Datos: ' + INFO[f].replace(/\.\s*$/, '') + '.' : ''));
        var posterior = perdidas.filter(function (g) { return g > f && (new Date(g) - new Date(f)) <= 7 * 864e5; })[0];
        if (posterior) { nota(f, 'warn', 'No se recupera aparte: el ' + corta(posterior) + ' también quedó sin calidad y sólo se recupera una sesión dura por semana (la más reciente).'); return; }
        if (!moverDura(i, kmP, bP, ses, tp, f)) nota(f, 'warn', 'La calidad no se recupera: en los próximos 6 días no hay un día suave sin dos duros seguidos ni competencia cerca. No se acumula; la siguiente calidad del plan sigue en pie.');
        return;
      }

      if (d.evento) { nota(f, 'warn', 'Una competencia no se reprograma: queda como no realizada.'); return; }
      if (tipo === 'D') { nota(f, 'ok', 'Era un día mínimo/Z1 de la racha: no hay nada que reorganizar.'); d.saltado = false; return; }

      var kmHecho = real.km || 0, biciHecha = real.minBici || 0;
      var hecho = kmHecho >= 1 || biciHecha >= 20;
      var kmFalta = Math.max(0, kmPlan - kmHecho), biciFalta = Math.max(0, biciPlan - biciHecha);
      var fz = RE_FUERZA.exec(sesion);

      nota(f, 'warn', 'No hecha: ' + sesion + (hecho ? ' (parcial: sólo se reprograma lo que faltó).' : '.'));
      d.sesionOriginal = sesion; d.tipoOriginal = tipo;
      if (hecho) {
        d.km = kmHecho; d.minBici = biciHecha;
        d.sesion = sesion.replace(/\s*\+\s*fuerza [ABCGUKO](\s*PM)?/i, '') + ' (parcial)';
      } else {
        d.tipo = 'R'; d.km = 1.6; d.minBici = 0; d.sesion = 'Saltada: ' + sesion + ' · sólo la milla de la racha';
      }

      var seMovio = false;
      if (DUROS[tipo] && !hecho && (kmPlan >= 3 || biciPlan >= 30)) {
        seMovio = moverDura(i, kmPlan, biciPlan, sesion, tipo, f);
        if (!seMovio) {
          nota(f, 'warn', 'No hay un hueco seguro para una sesión dura (dos días duros seguidos o competencia cerca): se baja a volumen fácil al 70 %.');
          repartir(i, r05(kmFalta * 0.7), r5(biciFalta * 0.7), f);
        }
      } else if (kmFalta >= 1 || biciFalta >= 20) {
        repartir(i, kmFalta, biciFalta, f);
      }
      if (fz && !seMovio) moverFuerza(i, fz[1].toUpperCase(), f);
    });

    // Tope de volumen en las calidades de los próximos 14 días: 1,25 × la salida más larga de los últimos 28 días (mín. 5 km).
    if (ctx.kmMax > 0) {
      var tope = r05(Math.max(5, ctx.kmMax * 1.25)), fin = iso(new Date(new Date(hoy + 'T12:00:00').getTime() + 14 * 864e5));
      L.forEach(function (t) {
        if (t.fecha <= hoy || t.fecha > fin || t.evento || !/^[QHST]$/.test(t.tipo) || !(t.km > tope)) return;
        if (esBloqueada(t) || enVentana(t.fecha)) return;   // bloqueada: sin truncado 1,25×
        nota(t.fecha, 'warn', 'Calidad de ' + t.km + ' km bajada a ' + tope + ' km: tu salida más larga en 28 días fue de ' + r05(ctx.kmMax) + ' km y un salto mayor al 25 % sube el riesgo de lesión.');
        t.kmOriginal = t.km; t.km = tope; t.sesion += ' (ajustada a ' + tope + ' km)';
      });
    }

    return { dias: L, cambios: cambios };
  }

  App.replan = { reorganizar: reorganizar };
})(this);

