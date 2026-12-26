/* TTS de calidad (rama tts-piper): audio pregenerado con Piper por hash de
   texto+voz; si no existe, el coach cae a la voz del navegador.
   Voces: Lucía = es_AR-daniela-high (femenina), Martín = es_MX-claude-high
   (masculina). Inglés disponible: en_US-amy-medium / en_US-lessac-high.
   Toda voz es sintética y se etiqueta como tal en la UI. */
(function (global) {
  'use strict';
  var VOCES = {
    lucia: { piper: 'es_AR-daniela-high', genero: 'femenina', lang: 'es' },
    martin: { piper: 'es_MX-claude-high', genero: 'masculina', lang: 'es' }
  };
  function normalizar(t) {
    return String(t || '').replace(/\s+/g, ' ').trim().toLowerCase();
  }
  /* FNV-1a 32-bit: idéntico en tools/tts_piper.py */
  function hash(texto, coachId) {
    var s = (VOCES[coachId] ? VOCES[coachId].piper : coachId) + '|' + normalizar(texto);
    var h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i) & 0xff;
      h = Math.imul(h, 0x01000193) >>> 0;
      var c = s.charCodeAt(i) >> 8;
      if (c) { h ^= c; h = Math.imul(h, 0x01000193) >>> 0; }
    }
    return ('0000000' + h.toString(16)).slice(-8);
  }
  var manifiesto = null, cargando = null;
  function cargar() {
    if (manifiesto) return Promise.resolve(manifiesto);
    if (!cargando) {
      cargando = fetch('assets/audio/tts/manifest.json')
        .then(function (r) { return r.ok ? r.json() : {}; })
        .catch(function () { return {}; })
        .then(function (m) { manifiesto = m || {}; return manifiesto; });
    }
    return cargando;
  }
  /* Devuelve Promise<url|null>: audio Piper pregenerado para ese texto y coach. */
  function buscar(texto, coachId) {
    return cargar().then(function (m) {
      var e = m[hash(texto, coachId)];
      return e && e.archivo ? 'assets/audio/tts/' + e.archivo : null;
    });
  }
  var api = { VOCES: VOCES, hash: hash, normalizar: normalizar, buscar: buscar, cargar: cargar };
  global.App = global.App || {};
  global.App.tts = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
