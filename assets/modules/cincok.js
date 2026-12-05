/* cincok.js — «Tus 5K»: progresión de los 5K del año, comparación de parciales y análisis del Parkrun del 5 dic 2026.
   Lo genérico (progresión, parciales, carga previa) se calcula en vivo con D.runs / D.limpias.
   Lo específico del Parkrun (costes estimados, recuperación) vive en PARKRUN y sólo se pinta si existe esa actividad. */
(function (global) {
  'use strict';
  var App = global.App, U = App.ui, C = App.chart, F = App.fmt, M = App.metrics, esc = App.esc;

  /* Estimaciones del 5 dic (segundos sobre 23:44). Rangos razonados, no medidos: ver «Cómo se estimó». */
  var PARKRUN = {
    id: '21238358938', fecha: '2026-12-05',
    costes: [
      { k: 'Bici de ida a tope (llegar a tiempo)', lo: 15, hi: 35, nota: 'Rodada de 32 km con 976 kJ y 152 W est.: la más pesada de Charlotte; sin calentamiento suave al llegar.' },
      { k: 'Salida a 4:14 el km 1', lo: 8, hi: 20, nota: 'Ritmo de milla, 30 s por debajo de tu media: el km 2–4 se pagó (4:44 → 4:59).' },
      { k: 'Carga en el chaleco', lo: 5, hi: 20, nota: 'El coste energético crece casi en proporción a la masa total: ~1 % por kg extra en 77 kg, más el rebote.' },
      { k: 'Humedad 100 % a 17 °C', lo: 0, hi: 8, nota: 'Punto de rocío ~17 °C: coste pequeño en 24 min, no explica la diferencia.' }
    ]
  };

  function mmss(s) { s = Math.round(s); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function corta(f) { var m = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']; return (+f.slice(8, 10)) + ' ' + m[+f.slice(5, 7) - 1]; }

  function cincos(D) {
    return D.runs.filter(function (a) { return a.km >= 4.9 && a.km <= 5.2 && a.paceSpk; })
      .map(function (a) { return { a: a, seg: a.km >= 5 ? Math.round(a.min * 60) : a.paceSpk * 5 * Math.pow(5 / a.km, 0.06), f: a.fechaISO }; })
      .sort(function (x, y) { return x.f < y.f ? -1 : x.f > y.f ? 1 : 0; });
  }

  function parciales(a) {
    return (a.splits || []).filter(function (s) { return s && s[0] > 120; }).map(function (s) { return s[0]; }).slice(0, 5);
  }

  function cargaPrevia(D, fecha, dias) {
    var fin = Date.parse(fecha + 'T00:00:00Z'), ini = fin - dias * 864e5, r = { runKm: 0, biciH: 0, kj: 0 };
    D.limpias.forEach(function (a) {
      var t = Date.parse(a.fechaISO + 'T00:00:00Z');
      if (t < ini || t >= fin) return;
      if (a.grupo === 'running') r.runKm += a.km;
      if (a.grupo === 'ruta' || a.grupo === 'mtb') { r.biciH += a.min / 60; }
    });
    return r;
  }

  function render(D) {
    var lista = cincos(D);
    if (lista.length < 2) return '<p>Aún no hay suficientes salidas de 5 km.</p>';

    var mejor = lista.slice().sort(function (x, y) { return x.seg - y.seg; });
    var top = mejor[0], seg2 = mejor[1];
    var vd = M.vdotDeCarrera(top.seg, 5000);
    var out = U.kpis([
      U.kpi('Mejor 5K', mmss(top.seg), corta(top.f) + ' · ' + mmss(top.a.paceSpk) + '/km', 'ok'),
      U.kpi('VDOT del 5K', F.num(vd, 1), 'antes ' + F.num(M.vdotDeCarrera(seg2.seg, 5000), 1)),
      U.kpi('Mejora', '−' + Math.round(seg2.seg - top.seg) + ' s', 'vs ' + mmss(seg2.seg) + ' (' + corta(seg2.f) + ')'),
      U.kpi('Salidas de 5 km', String(lista.length), 'en 2026')
    ]);

    /* 1. Progresión: cada 5K y la mejor marca hasta la fecha */
    var best = Infinity, labels = [], cada = [], mejorHasta = [];
    lista.forEach(function (x) {
      best = Math.min(best, x.seg);
      labels.push(corta(x.f)); cada.push(x.seg / 60); mejorHasta.push(best / 60);
    });
    out += '<h3>Tus 5K de 2026</h3>' + C.lines({
      labels: labels, height: 220, label: 'Progresión de los 5K de 2026',
      fmtY: function (v) { return mmss(v * 60); }, fmtVal: function (v) { return mmss(v * 60); },
      series: [
        { name: 'Cada salida de 5 km', color: 'var(--z2)', values: cada, width: 0.01, dots: true },
        { name: 'Mejor hasta la fecha', color: 'var(--z5)', values: mejorHasta, width: 2.4 }
      ],
      hline: [{ v: 23, label: 'sub-23', color: 'var(--accent)' }],
      caption: 'Puntos: cada salida de 4,9–5,2 km (incluye trotes sociales de la racha, por eso la nube alta). Línea: mejor marca acumulada.'
    }) + C.legend([{ name: 'Cada salida', color: 'var(--z2)' }, { name: 'Mejor hasta la fecha', color: 'var(--z5)' }, { name: 'Referencia sub-23', color: 'var(--accent)' }]);

    /* 2. Parciales de los 3 mejores 5K */
    var tres = mejor.filter(function (x) { return parciales(x.a).length >= 5; }).slice(0, 2);
    var cols = ['var(--z5)', 'var(--z2)'];
    if (tres.length >= 2) {
      out += '<h3>Kilómetro a kilómetro</h3>' + C.lines({
        labels: ['km 1', 'km 2', 'km 3', 'km 4', 'km 5'], height: 220, label: 'Parciales de tus dos mejores 5K', hline: [{ v: tres[0].a.paceSpk, label: 'media ' + mmss(tres[0].a.paceSpk), color: 'var(--pico-muted-color)' }],
        fmtY: mmss, fmtVal: mmss, nTicks: 5,
        series: tres.map(function (x, i) { return { name: mmss(x.seg) + ' · ' + corta(x.f), color: cols[i], values: parciales(x.a), dots: true, width: i ? 1.8 : 2.6 }; }),
        caption: 'Más abajo = más rápido. El 5 dic salió a ritmo de milla y se fue apagando; el 20 nov arrancó controlado y cerró a 4:29.'
      }) + C.legend(tres.map(function (x, i) { return { name: mmss(x.seg) + ' · ' + corta(x.f), color: cols[i] }; }));
    }

    out += parkrun(D, lista);
    return out;
  }

  function parkrun(D, lista) {
    var hoy = null;
    lista.forEach(function (x) { if (x.a.id === PARKRUN.id || (x.f === PARKRUN.fecha && /park ?run/i.test(x.a.nombre))) hoy = x; });
    if (!hoy) return '';
    var a = hoy.a, sp = parciales(a);
    var bici = D.limpias.filter(function (b) { return b.fechaISO === PARKRUN.fecha && (b.grupo === 'ruta' || b.grupo === 'mtb'); })[0];
    var nov = lista.filter(function (x) { return x.f === '2026-11-20'; })[0];
    var out = '<h3>Parkrun Little Sugar Creek · 5 dic 2026</h3>';

    out += U.kpis([
      U.kpi('Tiempo', mmss(hoy.seg), mmss(a.paceSpk) + '/km · récord', 'ok'),
      U.kpi('Mitades', mmss(sp[0] + sp[1] + sp[2] / 2), '2.ª ' + mmss(sp[2] / 2 + sp[3] + sp[4]) + ' (+' + Math.round(sp[2] / 2 + sp[3] + sp[4] - sp[0] - sp[1] - sp[2] / 2) + ' s)', 'warn'),
      U.kpi('FC media', a.hr ? String(a.hr) : '—', 'máx. ' + (a.hrMax || '—') + ' (muñeca)'),
      U.kpi('Cadencia', a.cad ? String(Math.round(a.cad * 2)) : '—', nov && nov.a.cad ? 'ppm (20 nov ' + Math.round(nov.a.cad * 2) + ')' : 'ppm'),
      bici ? U.kpi('Bici del día', F.num(bici.km, 1) + ' km', Math.round(bici.min) + ' min · ' + (bici.watts || '—') + ' W est. · RE ' + (bici.re || '—')) : ''
    ]);

    /* ¿Dónde se fueron los segundos? */
    var lo = 0, hi = 0;
    PARKRUN.costes.forEach(function (c) { lo += c.lo; hi += c.hi; });
    // Los factores no se suman limpio (se solapan): sólo cuenta la mitad de la suma para el rango de potencial.
    var potLo = hoy.seg - hi * 0.5, potHi = hoy.seg - lo * 0.5;
    out += '<h4>¿Dónde se fueron los segundos?</h4>' + C.hbars(PARKRUN.costes.map(function (c, i) {
      return { label: c.k, v: (c.lo + c.hi) / 2, text: c.lo + '–' + c.hi + ' s', color: i === 1 ? 'var(--z5)' : 'var(--z2)' };
    }), { max: 30 }) +
      '<small>Estimación por factor (punto medio). En rojo, el único que dependía sólo de la ejecución en carrera: la salida.</small>' +
      U.note('Potencial fresco estimado: ' + mmss(Math.max(potLo, 1200)) + '–' + mmss(potHi),
        'Con bici de ida suave, salida a 4:40 y sin carga, el mismo motor de hoy da para unos <b>' + mmss(potLo) + '–' + mmss(potHi) +
        '</b> (VDOT ' + F.num(M.vdotDeCarrera(potHi, 5000), 1) + '–' + F.num(M.vdotDeCarrera(potLo, 5000), 1) + '). Es una estimación con rango, no una marca: ' +
        'la próxima vez que vayas fresco, la confirmas o la desmientes.', 'ok');

    /* Carga de bici en Charlotte */
    var rides = D.limpias.filter(function (b) { return b.fechaISO >= '2026-11-26' && (b.grupo === 'ruta' || b.grupo === 'mtb') && b.watts; });
    if (rides.length >= 3) {
      out += '<h4>Trabajo en bici en Charlotte (kJ est.)</h4>' + C.bars({
        values: rides.map(function (b) { return Math.round(b.watts * b.min * 60 / 1000); }),
        labels: rides.map(function (b) { return corta(b.fechaISO); }), height: 180, label: 'Kilojulios estimados por salida en Charlotte',
        colorFn: function (v, i) { return rides[i].fechaISO === PARKRUN.fecha ? 'var(--z5)' : 'var(--z2)'; },
        fmtVal: function (v) { return F.num(v, 0) + ' kJ'; },
        caption: 'Vatios estimados por Strava × tiempo en movimiento. La del 5 dic (ida y vuelta al Parkrun) fue la de más trabajo del viaje.'
      });
    }

    var c20 = cargaPrevia(D, '2026-11-20', 7), c5 = cargaPrevia(D, PARKRUN.fecha, 7);
    out += U.acc('Sin excusas: la lectura honesta', '<ul>' +
      '<li><b>Lo que salió muy bien:</b> récord personal (' + mmss(hoy.seg) + ', −12 s) con 32 km de bici en las piernas, 7 km a pie el día anterior y ' + F.num(c5.runKm, 1) + ' km a pie en los 7 días previos (antes del 20 nov: ' + F.num(c20.runKm, 1) + ' km). El km 5 a 4:48 dice que quedaba algo.</li>' +
      '<li><b>Lo que es tuyo:</b> el km 1 a 4:14. Es ritmo de milla para tu VDOT; sin la bici fuerte quizá lo aguantas un km más, pero no cinco. El 20 nov saliste a 4:55 y cerraste a 4:29: esa es tu forma de correr un 5K.</li>' +
      '<li><b>Lo que es logística, no excusa:</b> la bici a tope para llegar y el chaleco cargado fueron decisiones del día. No restan mérito a la marca: dicen que tu techo está más abajo de 23:44.</li>' +
      '<li><b>Ojo con comparar «fresco» contra «cansado»:</b> el 20 nov tampoco ibas fresco (MTB de esfuerzo relativo 98 el día antes y 10,5 h de bici en la semana). La diferencia de hoy fue la intensidad de la bici justo antes, no la fatiga general.</li>' +
      '<li><b>Pulso:</b> FC media ' + (a.hr || '—') + ' y máx. ' + (a.hrMax || '—') + ' es bajo para un 5K a tope, pero el sensor de muñeca ya leyó bajo otras veces. Si fuera real, cuadra con lo que sentiste: las piernas pusieron el límite antes que el corazón.</li>' +
      '<li><b>Cadencia:</b> ' + (a.cad ? Math.round(a.cad * 2) : '—') + ' ppm frente a ' + (nov && nov.a.cad ? Math.round(nov.a.cad * 2) : '—') + ' el 20 nov, con zancada más larga. Típico de piernas cansadas o de llevar peso que rebota.</li>' +
      '</ul>', true);

    out += U.acc('Cómo se estimó', '<ul>' + PARKRUN.costes.map(function (c) { return '<li><b>' + esc(c.k) + ' (' + c.lo + '–' + c.hi + ' s):</b> ' + esc(c.nota) + '</li>'; }).join('') +
      '<li>Los factores se solapan (la salida rápida pesa más con piernas cargadas), así que el potencial descuenta sólo la mitad de la suma (prudente a propósito). Sin streams de la bici no se puede separar la ida de la vuelta: los 976 kJ son de todo el recorrido.</li></ul>');

    out += U.acc('Próximo Parkrun: el plan', '<ol>' +
      '<li>Bici de ida en Z1–Z2 y llegar 15 min antes: 8–10 min de trote suave + 3 aceleraciones de 20 s.</li>' +
      '<li>Chaleco fuera o mínimo: llave y teléfono en cinturón ajustado; capa para la vuelta en la bici, no encima al correr.</li>' +
      '<li>Km 1 a 4:40–4:45 aunque la gente salga más rápido; km 2–4 a 4:38–4:42; último km todo lo que quede.</li>' +
      '<li>Objetivo realista con eso: 23:05–23:30. El sub-23 sale cuando lleguen piernas frescas y el bloque de Barrancas lo permita.</li>' +
      '</ol>');

    out += U.acc('Piernas cargadas: qué hacer las próximas 48–72 h', '<ul>' +
      '<li><b>Hoy:</b> comida con carbohidrato y proteína en las 2 h siguientes (≈60–80 g de carbohidrato y 25–30 g de proteína), agua con algo de sal (corriste con 100 % de humedad), paseo suave 10–20 min por la tarde, piernas en alto 10 min y 8 h de sueño, que es lo que más recupera.</li>' +
      '<li><b>Domingo 6:</b> la tirada larga baja a 3–5 km muy suaves (6:45–7:15/km, por sensación) o sólo la milla de la racha si al trotar siguen pesadas. Opcional: 20–30 min de bici en Z1 al mediodía para mover las piernas sin impacto.</li>' +
      '<li><b>Lunes 7:</b> los 3 km fáciles que ya tocaban. Nada de fuerza de pierna pesada ni series hasta el martes.</li>' +
      '<li><b>Ayuda poco, pero no hace daño:</b> rodillo suave (sin apretar), medias de compresión, ducha tibia. Masaje fuerte o estiramientos agresivos hoy no.</li>' +
      '<li><b>Normal:</b> pesadez o agujetas que suben a las 24–48 h y bajan al moverte. <b>No normal (para y consulta):</b> dolor en un punto del hueso (pie, espinilla), que empeora al correr, hinchazón, dolor en reposo o de noche, u orina muy oscura con dolor muscular intenso. Es información general, no un diagnóstico.</li>' +
      '</ul>', true);

    return out;
  }

  App.mods.push({ id: 'cincok', nom: 'Tus 5K', tab: '5K', icono: 'M4 18h16M6 18V9m4 9V6m4 12v-7m4 7V4', render: render });
})(this);
