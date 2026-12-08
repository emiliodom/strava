/* icons.js — iconos de trazo (viewBox 24) para sesiones del plan, estados y páginas. Sólo devuelve cadenas SVG. */
(function (global) {
  'use strict';
  var App = global.App || (global.App = {});

  /* Sistema de iconos «Cumbre» (v0.45): rejilla de 24, trazo 1,6, remates redondos, formas abiertas y
     un solo gesto por idea. Nada de emoji: el deporte y la acción se dibujan con la misma línea. */
  var P = {
    // deportes y bloques de sesión
    run: "<circle cx='15' cy='4.6' r='1.7'/><path d='M8.5 21l2.6-5.2 2.9 2.2V22M11.1 15.8L12.6 9l-3.3 1.4-1.6 3M12.6 9l2.6 2.6 3.3.9'/>",
    bici: "<circle cx='5.8' cy='16.5' r='3.6'/><circle cx='18.2' cy='16.5' r='3.6'/><path d='M5.8 16.5l3.4-7h6.2M18.2 16.5l-3-7M9.2 9.5l3.3 7h-6.7M13.8 6.5h2.4'/>",
    mtb: "<circle cx='5.8' cy='17' r='3.6'/><circle cx='18.2' cy='17' r='3.6'/><path d='M5.8 17l3.4-7h6.2l2.8 7M9.2 10l3.3 7M13.8 7h2.4M2 21.5l4-2.4 3 1.4 4-3 4 2.2 5-2.6'/>",
    fuerza: "<path d='M6.5 7v10M17.5 7v10M3.8 9.5v5M20.2 9.5v5M6.5 12h11'/>",
    nado: "<circle cx='16.5' cy='6' r='1.7'/><path d='M4.5 13.5l5.2-3.4 2.8 2 3.2-2.4M2.5 17.5c1.6 1.3 3.2 1.3 4.8 0s3.2-1.3 4.8 0 3.2 1.3 4.8 0 3.2-1.3 4.8 0M2.5 21c1.6 1.3 3.2 1.3 4.8 0s3.2-1.3 4.8 0 3.2 1.3 4.8 0 3.2-1.3 4.8 0'/>",
    caminar: "<circle cx='13' cy='4.5' r='1.7'/><path d='M9.5 21.5l2-6 2.5 2.3.5 3.7M11.5 15.5L12.5 9 9 11v3M12.5 9l2 3.2 2.5 1'/>",
    core: "<rect x='3.5' y='10' width='17' height='4' rx='2'/><path d='M7 10V8M12 10V7M17 10V8M7 14v2M12 14v3M17 14v2'/>",
    yoga: "<circle cx='12' cy='5' r='1.7'/><path d='M12 8v5M5 11l7 2 7-2M7 20l5-3 5 3M5 20h14'/>",
    equilibrio: "<path d='M12 3.5v17M5 20.5h14M4 9.5h16M4 9.5l-2 5h4zM20 9.5l-2 5h4z'/>",
    lugar: "<path d='M12 21.5s-6.5-6-6.5-11a6.5 6.5 0 0113 0c0 5-6.5 11-6.5 11z'/><circle cx='12' cy='10.5' r='2.2'/>",
    fuego: "<path d='M12 21.5a6.5 6.5 0 006.5-6.5c0-4.3-3.6-6.4-4.4-11-2.3 1.6-3.4 4-3.1 6.6C9.9 9.4 9 8.3 8.7 7 6.8 8.8 5.5 11.4 5.5 15a6.5 6.5 0 006.5 6.5z'/><path d='M12 21.5c-1.8 0-3-1.3-3-3 0-1.9 1.6-2.7 3-4.5 1.4 1.8 3 2.6 3 4.5 0 1.7-1.2 3-3 3z'/>",
    // tipos de sesión
    descanso: "<path d='M19.5 14.8A7.8 7.8 0 019.2 4.5a7.8 7.8 0 1010.3 10.3z'/>",
    carrera: "<path d='M5.5 21.5V3.5M5.5 4h12.5l-2.4 4.2L18 12.5H5.5'/>",
    rayo: "<path d='M13.2 2.8L5.5 13.2h5.8l-.9 8 7.9-10.6h-5.9z'/>",
    sprint: "<path d='M4 6.5l5.5 5.5L4 17.5M11.5 6.5L17 12l-5.5 5.5M20 6v12'/>",
    monte: "<path d='M2.5 20l6.5-12 3.6 6.4L15 11l6.5 9z'/><path d='M7.2 11.3l1.8 1.5 1.6-1.4'/>",
    largo: "<circle cx='5.5' cy='18.5' r='2'/><circle cx='18.5' cy='5.5' r='2'/><path d='M7.5 18.5h8a3.2 3.2 0 000-6.5h-7a3.2 3.2 0 010-6.5h8'/>",
    suave: "<path d='M3.5 15.5c2.8 0 2.8-4 5.6-4s2.8 4 5.6 4 2.8-4 5.8-4'/><path d='M3.5 20c2.8 0 2.8-2 5.6-2s2.8 2 5.6 2 2.8-2 5.8-2' opacity='.45'/>",
    medidor: "<path d='M3.5 17.5a8.5 8.5 0 1117 0'/><path d='M12 17.5l4.2-5.2M6.6 12.2l1 .8M12 8.5v1.3M17.4 12.2l-1 .8'/>",
    tempo: "<circle cx='12' cy='13.5' r='7.5'/><path d='M12 9.5v4l2.8 1.7M9.5 2.8h5M19 6.2l1.3-1.3'/>",
    pausa: "<circle cx='12' cy='12' r='9'/><path d='M10 8.5v7M14 8.5v7'/>",
    hecho: "<circle cx='12' cy='12' r='9'/><path d='M8.2 12.4l2.6 2.6 5-5.6'/>",
    parcial: "<circle cx='12' cy='12' r='9'/><path d='M12 3a9 9 0 010 18z' fill='currentColor' stroke='none'/>",
    falla: "<circle cx='12' cy='12' r='9'/><path d='M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6'/>",
    avion: "<path d='M10.5 13.5L3 11l1.5-1.5 8 .5 4.5-4.5c1-1 2.6-1.2 3.3-.5s.5 2.3-.5 3.3L15.3 13l.5 8-1.5 1.5-2.5-7.5-3 3V21l-1.3 1.2-1.5-3.4L2.6 17.3 3.8 16h2.9z'/>",
    reloj: "<circle cx='12' cy='13' r='7.5'/><path d='M12 9.2V13l2.6 1.6M5 3.8L2.8 6M19 3.8L21.2 6'/>",
    campana: "<path d='M6 16.5V11a6 6 0 0112 0v5.5l1.5 2h-15zM10 21h4'/>",
    vtaper: "<path d='M4 4.5h16l-5.5 7.5v7.5h-5V12z'/>",
    pdf: "<path d='M6 2.8h8.2L19 7.6V21.2H6zM14 3v4.8h4.8'/><path d='M9 13h6M9 16.8h4'/>",
    imprimir: "<path d='M7 8.5V3h10v5.5M7 17.5H4v-7.5a1.5 1.5 0 011.5-1.5h13A1.5 1.5 0 0120 10v7.5h-3M7 14h10v7H7z'/>",
    // interfaz
    izq: "<path d='M14.5 5.5L8 12l6.5 6.5'/>",
    der: "<path d='M9.5 5.5L16 12l-6.5 6.5'/>",
    sol: "<circle cx='12' cy='12' r='4'/><path d='M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4'/>",
    auto: "<circle cx='12' cy='12' r='8.5'/><path d='M12 3.5v17a8.5 8.5 0 000-17z' fill='currentColor' stroke='none'/>",
    luna: "<path d='M19.5 14.8A7.8 7.8 0 019.2 4.5a7.8 7.8 0 1010.3 10.3z'/>",
    perfil: "<circle cx='12' cy='8.5' r='3.8'/><path d='M4.5 20.5c1.2-3.6 4-5.5 7.5-5.5s6.3 1.9 7.5 5.5'/>",
    descargar: "<path d='M12 3.5v11.5M7.5 10.5L12 15l4.5-4.5M4.5 20.5h15'/>",
    // páginas
    p_hoy: "<circle cx='12' cy='12' r='3.6'/><path d='M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7'/>",
    p_cal: "<rect x='3.5' y='5' width='17' height='15.5' rx='2'/><path d='M3.5 10h17M8 2.8v4M16 2.8v4'/><circle cx='12' cy='15' r='1.3' fill='currentColor' stroke='none'/>",
    p_rend: "<path d='M3.5 20.5h17M6.5 17V12M11 17V6.5M15.5 17v-7M20 17V3.5'/>",
    p_metas: "<circle cx='12' cy='12' r='8.8'/><circle cx='12' cy='12' r='5'/><circle cx='12' cy='12' r='1.3' fill='currentColor' stroke='none'/>",
    p_comida: "<path d='M3.5 11.5h17a8.5 8.5 0 01-17 0zM12 3v4.5M8.2 4.8v2.7M15.8 4.8v2.7'/>",
    p_cuerpo: "<circle cx='12' cy='4.8' r='2'/><path d='M12 8.2v6.8M6.5 10.5L12 8.2l5.5 2.3M8.6 21.2L12 15l3.4 6.2'/>",
    p_ruta: "<path d='M5 20.5c0-4 3.5-4 3.5-7.5S5 9 5 6.5a2.5 2.5 0 015 0'/><circle cx='17.5' cy='6' r='2.5'/><path d='M17.5 8.5v3.5c0 3.5-4 4-4 8.5'/>",
    p_guia: "<path d='M12 6.5c-2-1.8-5-2.2-8.5-1.8v14c3.5-.4 6.5 0 8.5 1.8 2-1.8 5-2.2 8.5-1.8v-14c-3.5-.4-6.5 0-8.5 1.8zM12 6.5v14'/>",
    p_reloj: "<circle cx='12' cy='12' r='8.8'/><path d='M12 6.8V12l3.4 2.1'/>",
    p_entreno: "<path d='M6.5 7v10M17.5 7v10M3.8 9.5v5M20.2 9.5v5M6.5 12h11'/>",
    p_registro: "<path d='M6 3h9l3.5 3.5V21H6z'/><path d='M9 10h6M9 13.5h6M9 17h3.5'/>"
  };

  function svg(nombre, cls) {
    return "<svg class='ic" + (cls ? ' ' + cls : '') + "' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.6' " +
      "stroke-linecap='round' stroke-linejoin='round' aria-hidden='true' focusable='false'>" + (P[nombre] || '') + '</svg>';
  }

  /* Marca «Cumbre»: curva de nivel y cima con el sol del amanecer. */
  function marca(cls) {
    return "<svg class='marca" + (cls ? ' ' + cls : '') + "' viewBox='0 0 32 32' aria-hidden='true' focusable='false'>" +
      "<rect width='32' height='32' rx='8' fill='var(--marca-fondo)'/>" +
      "<path d='M5 24l7.2-11 4 5.6 3.3-4.6L27 24' fill='none' stroke='var(--marca-trazo)' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/>" +
      "<path d='M7.5 27.2c5.5-1.4 11.5-1.4 17 0' fill='none' stroke='var(--marca-trazo)' stroke-width='1.2' stroke-linecap='round' opacity='.55'/>" +
      "<circle cx='22.6' cy='8.6' r='2.6' fill='var(--marca-sol)'/></svg>";
  }

  /* Icono por deporte de Strava (dia.js, actividad.js): sustituye a los emoji. */
  var DEPORTE = { running: 'run', run: 'run', ruta: 'bici', bici: 'bici', mtb: 'mtb', fuerza: 'fuerza', nado: 'nado', otros: 'fuerza',
    caminar: 'caminar', core: 'core', yoga: 'yoga', equilibrio: 'equilibrio', lugar: 'lugar', racha: 'fuego', carrera: 'carrera', vtaper: 'vtaper' };
  function deporte(k, cls) { return svg(DEPORTE[k] || k, 'dep' + (cls ? ' ' + cls : '')); }

  // Icono principal por tipo de sesión del plan (App.plan.TIPOS).
  var TIPO_ICONO = { E: 'run', Q: 'tempo', L: 'largo', R: 'suave', H: 'rayo', S: 'sprint', T: 'monte',
    B: 'bici', F: 'medidor', V: 'rayo', M: 'monte', D: 'descanso', C: 'carrera', P: 'hecho' };
  // Familia de color: la intensidad manda, el icono distingue la sesión.
  var TIPO_FAMILIA = { E: 'suave', R: 'suave', Q: 'duro', H: 'duro', S: 'duro', F: 'duro', V: 'duro',
    L: 'monte', T: 'monte', M: 'monte', B: 'bici', D: 'libre', C: 'carrera', P: 'libre' };
  var FAMILIAS = [
    ['suave', 'Fácil / recuperación'], ['duro', 'Calidad e intensidad'], ['monte', 'Largo y montaña'],
    ['bici', 'Bici de fondo'], ['carrera', 'Competencia'], ['libre', 'Descanso']
  ];

  App.icons = { svg: svg, marca: marca, deporte: deporte, P: P, TIPO_ICONO: TIPO_ICONO, TIPO_FAMILIA: TIPO_FAMILIA, FAMILIAS: FAMILIAS };
})(this);
