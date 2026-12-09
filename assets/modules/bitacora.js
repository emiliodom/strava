/* bitacora.js — Módulo 19 (página Hoy): «Los últimos 15 días». Por cada día: lo que pedía el plan, lo que registró Strava y el
   análisis corto escrito en assets/notas.js. Arriba, el resumen del bloque. */
(function (global) {
  'use strict';
  var App = global.App, U = App.ui, F = App.fmt, esc = App.esc, P = App.plan;
  var DOW = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];

  function planDe(f) {
    var id = App.data.pref('calPlan', 'estructurado'), pl = P && P.PLANES[id];
    if (!pl) return null;
    for (var i = 0; i < pl.dias.length; i++) if (pl.dias[i].fecha === f) return pl.dias[i];
    return null;
  }
  function actTxt(a) {
    var partes = [];
    if (a.km >= 0.1) partes.push(F.num(a.km, 1) + ' km');
    partes.push(F.num(a.min, 0) + ' min');
    if (a.elev >= 20) partes.push(F.num(a.elev, 0) + ' m');
    if (a.hr) partes.push('FC ' + F.num(a.hr, 0));
    return esc(D_GRUPO[a.grupo] || a.grupo) + ' · ' + partes.join(' · ');
  }
  var D_GRUPO = { ruta: 'Bici', mtb: 'MTB', running: 'Correr', fuerza: 'Pesas', nado: 'Natación', otros: 'Caminar' };

  function render(D) {
    var N = App.notas;
    if (!N || !N.resumen) return '';
    var R = N.resumen, fechas = Object.keys(N).filter(function (k) {
      return /^\d{4}-/.test(k) && k >= R.desde && k <= R.hasta;
    }).sort().reverse();
    var filas = fechas.map(function (f) { return fila(f); });
    function fila(f) {
      var d = planDe(f), acts = D.limpias.filter(function (a) { return a.fechaISO === f; }), dt = new Date(f + 'T12:00:00');
      return "<li class='bt-d'><div class='bt-f'><b>" + DOW[dt.getDay()] + ' ' + dt.getDate() + '</b><small>' + F.fecha(f).replace(/^\d+ /, '') + '</small></div>' +
        "<div class='bt-c'><p class='bt-t'><b>" + esc(N[f].t) + '</b></p>' +
        U.prosa(N[f].n, { plegar: true }) +
        (acts.length ? "<p class='bt-a'><small>" + acts.map(actTxt).join(' &nbsp;·&nbsp; ') + '</small></p>' : '') +
        (d ? "<details class='bt-p'><summary>Lo que decía el plan</summary>" + U.pasos(d.sesionOriginal || d.sesion) + '</details>' : '') + '</div></li>';
    }
    // agrupar por semana (lunes) para enseñar una semana a la vez
    var grupos = [], idx = {};
    fechas.forEach(function (f) {
      var dt = new Date(f + 'T12:00:00'), lun = new Date(dt); lun.setDate(dt.getDate() - ((dt.getDay() + 6) % 7));
      var k = lun.toISOString().slice(0, 10);
      if (!(k in idx)) { idx[k] = grupos.length; grupos.push({ k: k, fs: [] }); }
      grupos[idx[k]].fs.push(f);
    });
    var etiquetas = ['Esta semana', 'Semana pasada', 'Hace 2 semanas', 'Hace 3 semanas'];
    return U.modhead('', 'Los últimos 15 días', esc(F.fecha(R.desde) + ' – ' + F.fecha(R.hasta)) + ': un análisis corto de cada día. También aparece en la pestaña «Análisis» de cada día del calendario.') +
      U.coach(R.t, U.prosa(R.n)) +
      U.tabs('bitacora', grupos.map(function (g, i) {
        var et = i < etiquetas.length ? etiquetas[i] : 'Semana del ' + F.fecha(g.k);
        return [g.k, et + ' (' + g.fs.length + ')', "<ol class='bt'>" + g.fs.map(fila).join('') + '</ol>'];
      }));
  }

  App.mods.push({ id: 'bitacora', nom: 'Últimos 15 días', tab: 'Bitácora', icono: 'M5 4h14v16H5zM8 8h8M8 12h8M8 16h5', render: render });
})(this);
