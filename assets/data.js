/* data.js — carga ano2026_datos.min.json. Con fetch si hay servidor, con datos.js si se abre desde el disco. */
(function (global) {
  'use strict';
  var App = global.App || (global.App = {});

  var RUTA = 'ano2026_datos.min.json';

  function cargar() {
    if (location.protocol === 'file:') {
      // En disco (file://) el navegador bloquea fetch: usa datos.js si está incrustado.
      if (global.__DATOS__) return Promise.resolve(global.__DATOS__);
      return Promise.reject(new Error(
        'Abriste la página desde el disco y el navegador no deja leer el JSON así. ' +
        'Ejecuta "node connector/serve.mjs" y entra a http://localhost:8000, ' +
        'o genera datos.js con "node connector/build.mjs".'));
    }
    return fetch(RUTA, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('No se pudo leer ' + RUTA + ' (HTTP ' + r.status + ')');
      return r.json();
    }).catch(function (err) {
      if (global.__DATOS__) return global.__DATOS__;
      throw err;
    });
  }

  /* ---------- preferencias locales (perfil + ediciones del calendario) ---------- */
  var CLAVE = 'strava-analyzer/v1';
  function leerPrefs() {
    try { return JSON.parse(localStorage.getItem(CLAVE) || '{}'); } catch (e) { return {}; }
  }
  function guardarPrefs(p) {
    try { localStorage.setItem(CLAVE, JSON.stringify(p)); return true; } catch (e) { return false; }
  }
  function pref(k, def) {
    var p = leerPrefs();
    return p[k] === undefined ? def : p[k];
  }
  function setPref(k, v) {
    var p = leerPrefs(); p[k] = v; return guardarPrefs(p);
  }

  // Edad y peso del atleta: el perfil manda; si no está relleno, el último escaneo de Cuerpo 360.
  function atleta() {
    var B = global.__BODY360__, k = B && Object.keys(B)[0], e = k && B[k][B[k].length - 1], m = (e && e.medidas) || {};
    return { edad: pref('edad', null) || m.age || null, peso: pref('peso', null) || m.weight || null };
  }

  App.data = { atleta: atleta, cargar: cargar, RUTA: RUTA, pref: pref, setPref: setPref, leerPrefs: leerPrefs, guardarPrefs: guardarPrefs };
})(this);
