/* actividad.js — componente reutilizable «Detalle de la actividad, por deporte».
   A partir de un día del plan y de tus zonas reales (D.zonas) arma la referencia de qué hacer:
   ritmo objetivo al correr, intensidad en la bici y la rutina de fuerza. Sólo construye HTML. */
(function (global) {
  'use strict';
  var App = global.App, esc = App.esc, F = App.fmt, P = App.plan;
  var EVT = {};
  (P.EVENTOS || []).forEach(function (e) { EVT[e.id] = e; });

  function pr(z, k) { return z && z[k] ? F.pace(z[k]) + '/km' : '—'; }
  function rango(z) { return (z && z.facilRapido ? F.pace(z.facilRapido) : '—') + '–' + pr(z, 'facilLento'); }

  /* ---------- referencia al correr ---------- */
  var RUN = {
    E: function (z) { return { nom: 'Fácil', ritmo: rango(z), est: ['Rodaje continuo y relajado.'], nota: 'Debes poder hablar en frases completas. Si no puedes, vas demasiado rápido.' }; },
    R: function (z) { return { nom: 'Recuperación', ritmo: 'más lento que ' + pr(z, 'facilLento'), est: ['Trote muy suave para soltar las piernas.'], nota: 'Sin mirar el reloj. Si algo molesta, camina.' }; },
    L: function (z) { return { nom: 'Largo', ritmo: pr(z, 'facilLento') + ' (últimos 15–20 min a ' + pr(z, 'maraton') + ' si te sientes bien)', est: ['Rodaje largo a ritmo fácil y constante.', 'Come e hidrata si pasa de 75 min.'], nota: 'Construye resistencia, no es día de velocidad.' }; },
    Q: function (z) { return { nom: 'Calidad gobernada (firma/sub-umbral)', ritmo: '5:30–5:35/km · techo 5:20/km', est: ['Calienta 15 min fácil con rectas.', 'La dosis escrita del día (firma N×6 o sub-umbral por tiempo), recuperación trotando.', 'Enfría 10 min fácil.'], nota: 'Sólo existe si el registro/framework v2 la pone en esta fecha; ninguna otra calidad se prescribe aquí.' }; },
    H: function (z) { return { nom: 'Calidad histórica (HIIT)', ritmo: pr(z, 'intervalo'), est: ['Referencia histórica: hoy la calidad sólo vive en el registro bloqueado/framework v2.'], nota: 'No prescribir fuera del registro.' }; },
    S: function (z) { return { nom: 'Sprints / velocidad', ritmo: pr(z, 'repeticion') + ' o más rápido', est: ['Calienta bien, incluye movilidad.', '8–10 × 20 s muy rápidos, con 60–90 s de recuperación completa.'], nota: 'Son neuromusculares: prioriza la técnica y no acumules fatiga.' }; },
    T: function () { return { nom: 'Trail duro', ritmo: 'por esfuerzo, no por GPS · subidas a 8/10', est: ['Calienta 10–15 min en llano.', 'Sube fuerte; baja controlando la técnica.'], nota: 'En trail el ritmo del reloj engaña: guíate por la respiración y las piernas. En altura, baja una marcha.' }; },
    C: function (z) { return { nom: 'Carrera', ritmo: 'ritmo de competencia', est: ['Calienta según la distancia.', 'Corre tu plan de carrera, no el de los demás.'], nota: 'Referencia de ritmos por zona: fácil ' + rango(z) + ', umbral ' + pr(z, 'umbral') + '.' }; }
  };

  /* ---------- referencia en la bici (sin potenciómetro: RPE + zona + cómo se siente) ---------- */
  var BICI = {
    B: { nom: 'Fondo (Z2)', inten: 'RPE 3–4 · Z2 · puedes conversar', est: ['Rodaje constante, cadencia 85–95 rpm.', 'Come e hidrata si pasa de 90 min.'], nota: 'La base aeróbica se construye aquí, sin héroes.' },
    F: { nom: 'Bici base Z1–Z2 (antes FTP)', inten: 'Conversando, sin series', est: ['Rodaje continuo Z1–Z2 según minutos escritos.'], nota: 'La bici base es volumen programado; ficha sólo con complicación (desnivel/técnica/checkpoint). Sin test FTP prescrito.' },
    V: { nom: 'Sprints en bici', inten: 'RPE 10 · máximos', est: ['Calienta 20 min.', '6–10 × 30 s a tope, con 4–5 min de recuperación muy suave.'], nota: 'Recupera completo entre sprints: buscas potencia pico, no fundirte.' },
    M: { nom: 'Montaña dura', inten: 'RPE 7–9 en las subidas · Z3–Z4', est: ['Busca 2–4 subidas largas y súbelas fuerte.', 'Recupera en el llano y la bajada; cuida la técnica en lo técnico.'], nota: 'Tu mejor ensayo para el sueño de 2.000 m de desnivel.' }
  };

  var CORTO_RUN = {
    E: function (z) { return rango(z); }, R: function () { return 'suave'; },
    L: function (z) { return pr(z, 'facilLento'); }, Q: function (z) { return 'umbral ' + pr(z, 'umbral'); },
    H: function (z) { return 'VO₂ ' + pr(z, 'intervalo'); }, S: function (z) { return 'sprints ' + pr(z, 'repeticion'); },
    T: function () { return 'por esfuerzo'; }, C: function () { return 'ritmo carrera'; }
  };
  var CORTO_BICI = { B: 'Z1–Z2 base', F: 'Z1–Z2 base', V: 'técnica suave', M: 'montaña Z1–Z2' };

  function esRun(dia, T) { return !dia.caminar && (dia.km >= 3 || T.deporte === 'run'); }
  function esBici(dia, T) { return dia.minBici > 0 || T.deporte === 'bici'; }

  /* Orden en los días híbridos. Propuesta por defecto: si la bici es lo principal (B/F/V/M), primero la bici y luego un trote corto
     (transición «ladrillo»); si lo principal es correr (calidad, largo, fácil), primero correr y luego bici suave, así la carrera se hace
     con piernas frescas. El interruptor «ordenInvertido» lo voltea. Devuelve 'run' o 'bici' (lo que va primero). */
  var BICI_PRINCIPAL = { B: 1, F: 1, V: 1, M: 1 };
  function ordenPref() { return !!(App.data && App.data.pref && App.data.pref('ordenInvertido', false)); }
  function primero(dia, T) {
    var p = BICI_PRINCIPAL[dia.tipo] ? 'bici' : 'run';
    if (ordenPref()) p = p === 'run' ? 'bici' : 'run';
    return p;
  }
  function motivo(p, dia) {
    if (ordenPref()) return 'Orden invertido por ti.';
    return p === 'bici' ? 'La bici es lo principal; el trote al final entrena la transición.' : 'Correr primero: las piernas frescas protegen la calidad y la técnica.';
  }

  /* Una línea corta para la celda del calendario y para «Lo que te toca hoy». */
  function corto(dia, D) {
    var z = D && D.zonas, T = P.TIPOS[dia.tipo] || {};
    var r = esRun(dia, T), b = esBici(dia, T);
    var sr = r ? (CORTO_RUN[dia.tipo] || CORTO_RUN.E)(z) : '';
    /* Si la sesión escribe su propio ritmo (p. ej. «6:10–6:15/km»), manda sobre el ritmo genérico del tipo. */
    var rs = r && dia.sesion && String(dia.sesion).match(/(\d:\d\d(?:\s*[–-]\s*\d:\d\d)?)\s*\/km/);
    if (rs) sr = rs[1] + '/km';
    var sb = b ? (CORTO_BICI[dia.tipo] || 'Z2') : '';
    if (r && b) return primero(dia, T) === 'bici' ? sb + ' → ' + sr : sr + ' → ' + sb;   // día híbrido, en orden
    return sr || sb || '';
  }

  function bloque(icono, titulo, lineas, est, nota) {
    /* Los ejercicios de una rutina salen como cuadrícula de pictogramas (pictos.js);
       lo que no es ejercicio (o si no hay pictos) sigue siendo la lista de siempre. */
    var lista = '';
    if (est && est.length) {
      lista = (App.pictos && App.pictos.tira(est)) ||
        '<ul>' + est.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul>';
    }
    return "<div class='act'><h5>" + icono + ' ' + esc(titulo) + '</h5>' +
      lineas.map(function (l) { return '<p>' + l + '</p>'; }).join('') + lista +
      (nota ? "<p class='n'><small>" + esc(nota) + '</small></p>' : '') + '</div>';
  }

  /* HTML completo para el modal: tantos bloques como deportes tenga el día. */
  function detalle(dia, D, opts) {
    opts = opts || {};
    var z = D && D.zonas, T = P.TIPOS[dia.tipo] || {}, ev = dia.evento ? EVT[dia.evento] : null, out = '';

    // Lo que pide el día, tal cual (la AGENDA manda), ordenado por momentos; debajo, la referencia general por deporte.
    if (dia.sesion && App.ui && App.ui.pasos && !opts.sinPlan) {
      out += "<section class='plan-dia'><h4>El plan del día</h4>" + App.ui.pasos(dia.sesion) +
        (dia.recordatorio ? "<p class='plan-rec'>" + App.ui.datos(esc(dia.recordatorio)) + '</p>' : '') + '</section>' +
        "<p class='plan-ref'>Referencia por deporte</p>";
    }

    if (ev) out += bloque(App.icons.deporte('carrera'), ev.nombre,
      ['<b>' + esc(ev.lugar || 'Lugar por confirmar') + '</b> · prioridad ' + esc(ev.prioridad)], null, ev.nota);

    var hib = esRun(dia, T) && esBici(dia, T), ord = hib ? primero(dia, T) : '', bRun = '', bBici = '';
    if (esRun(dia, T)) {
      var r = (RUN[dia.tipo] || RUN.E)(z);
      bRun = bloque(App.icons.deporte('run'), (hib ? (ord === 'run' ? '1.º ' : '2.º ') : '') + 'Correr — ' + r.nom,
        ['<b>Ritmo objetivo:</b> ' + esc(r.ritmo)].concat(dia.km >= 1 ? ['<b>Distancia:</b> ' + F.num(dia.km, 1) + ' km'] : []),
        r.est, r.nota);
    }

    if (esBici(dia, T)) {
      var b = BICI[dia.tipo] || BICI.B;
      bBici = bloque(App.icons.deporte('bici'), (hib ? (ord === 'bici' ? '1.º ' : '2.º ') : '') + 'Bici — ' + b.nom,
        ['<b>Intensidad:</b> ' + esc(b.inten)].concat(dia.minBici ? ['<b>Duración:</b> ' + F.num(dia.minBici, 0) + ' min'] : []),
        b.est, b.nota);
    }

    if (hib) out += "<p class='n'><small>" + esc(motivo(ord, dia)) + ' Cambia el orden con el botón «Orden» del calendario.</small></p>';
    out += ord === 'bici' ? bBici + bRun : bRun + bBici;

    var m = /fuerza ([ABCGUKO])/.exec(dia.sesion || '');
    if (m) {
      var ru = P.RUTINAS[m[1]];
      if (ru) out += bloque(App.icons.deporte('fuerza'), 'Fuerza ' + m[1] + ' — ' + ru.nom + ' (' + ru.min + ' min)', [], ru.items, 'En casa, separada unas 6 h de la calidad si se puede (efecto de interferencia); si no, después del rodaje fácil.');
    }

    if (/core sin cargar|core \d+ min/.test(dia.sesion || '')) out += bloque(App.icons.deporte('core'), 'Core y tren superior sin cargar el pie (' + P.RUTINAS.Z.min + ' min)', [], P.RUTINAS.Z.items, 'Mientras el pie se recupera: nada de zancadas, saltos ni elevaciones de talón.');
    if (dia.vt && P.RUTINAS[dia.vt]) out += bloque(App.icons.deporte('vtaper'), 'V-taper — ' + P.RUTINAS[dia.vt].nom + ' (' + P.RUTINAS[dia.vt].min + ' min)', [], P.RUTINAS[dia.vt].items, 'Espalda y hombros anchos contra cintura estrecha: la cintura baja con el déficit y los hombros crecen con esto, tres veces por semana de trabajo fuerte y laterales a diario. Márcalo como hecho y anota tus medidas en Cuerpo y ciencia → V-taper.');
    if (/prevención lumbar/.test(dia.sesion || '')) out += bloque(App.icons.deporte('yoga'), 'Prevención lumbar y cadera (' + P.RUTINAS.P.min + ' min)', [], P.RUTINAS.P.items, 'Protege la espalda en las subidas. Antes o después de la rodada; sin dolor.');
    if (/equilibrio \d/.test(dia.sesion || '')) out += bloque(App.icons.deporte('equilibrio'), 'Equilibrio y estabilidad (' + P.RUTINAS.E.min + ' min)', [], P.RUTINAS.E.items, 'Piernas y cadera estables para no perder tracción en la cuesta. En casa, sin pesas.');
    if (dia.nat) out += bloque(App.icons.deporte('nado'), 'Natación (opcional) — ' + dia.nat + ' min', ['Una vez por semana, sin penalización si no se hace.'], ['Calienta 100 m suaves.', 'Series cómodas a RPE 4–5 con 20 s de pausa.', 'Cierra con 100 m de espalda.'], 'Descarga las piernas: ideal el día siguiente a la calidad.');
    if (dia.caminar) out += bloque(App.icons.deporte('caminar'), 'Caminata de la racha — ' + F.num(dia.caminar, 1) + ' km', ['<b>Ritmo:</b> paso cómodo, sin cojear; calzado de suela firme.'],
      ['Si el día dice «trote», sólo con dolor ≤ 2/10 y sin cojear; si sube, camina el resto.', 'Regístrala en Strava como siempre: cuenta para la racha.'], 'El pie manda: si hoy duele más que ayer, camina menos y avisa.');
    else if (dia.racha && dia.km < 3 && T.deporte !== 'run') out += bloque(App.icons.deporte('racha'), 'La milla de la racha', ['<b>Mínimo del día:</b> 1,6 km (1 milla) a ritmo cómodo.'], null, 'No hay día en cero: la racha sigue tras el hito 365; esto es recuperación dentro de la racha.');
    if (dia.lugar) out += bloque(App.icons.deporte('lugar'), 'Dónde', [esc(dia.lugar)], null, null);
    if (dia.recordatorio) out += bloque('⏰', 'Recordatorio', [esc(dia.recordatorio)], null, null);

    return out || "<p><small>Sin sesión programada este día.</small></p>";
  }

  App.actividad = { detalle: detalle, corto: corto };
})(this);
