/* app.js — arranque: carga los datos, pinta los módulos y gestiona navegación, tema y perfil. */
(function (global) {
  'use strict';
  var App = global.App, $ = App.$, $$ = App.$$;

  var ORDEN = ['resumen', 'dia', 'bitacora', 'ano', 'carga', 'running', 'cincok', 'bici', 'proyeccion', 'calendario', 'entrenos', 'pdfs', 'suenos', 'prerace', 'temporada', 'cuerpo', 'ciencia', 'calidad', 'ejercicios', 'prevencion', 'vtaper', 'preparacion', 'registro', 'recursos', 'menu', 'zonas', 'candelaria', 'guia', 'fuerza', 'trampas', 'sesiones', 'barra', 'salsa', 'charlotte', 'barrancas', 'volver', 'ultra', 'leccion'];
  // Cada «página» agrupa módulos afines; la URL es #pagina (o #modulo, que abre su página y baja hasta él).
  var PAGINAS = [
    { id: 'hoy', nom: 'Hoy', icono: 'p_hoy', mods: ['resumen', 'dia', 'bitacora'] },
    { id: 'calendario', nom: 'Calendario', corto: 'Calend.', icono: 'p_cal', mods: ['calendario'] },
    { id: 'entrenos', nom: 'Entrenos', icono: 'p_entreno', mods: ['entrenos', 'pdfs'] },
    { id: 'rendimiento', nom: 'Rendimiento', corto: 'Rendim.', icono: 'p_rend', mods: ['ano', 'carga', 'running', 'cincok', 'bici'] },
    { id: 'ruta', nom: 'Ruta Candelaria', corto: 'Ruta', navNom: 'Ruta', icono: 'p_ruta', mods: ['candelaria'] },
    { id: 'resistencia', nom: 'Guía de resistencia', corto: 'Guía', navNom: 'Guía', icono: 'p_guia', mods: ['guia', 'fuerza', 'trampas', 'sesiones', 'barra', 'salsa', 'charlotte', 'barrancas', 'volver', 'ultra', 'leccion'] },
    { id: 'metas', nom: 'Metas', icono: 'p_metas', mods: ['temporada', 'proyeccion', 'suenos', 'prerace', 'preparacion'] },
    { id: 'cuerpo', nom: 'Cuerpo y ciencia', navNom: 'Cuerpo', icono: 'p_cuerpo', mods: ['cuerpo', 'ciencia', 'calidad', 'ejercicios', 'prevencion', 'vtaper'] },
    { id: 'comida', nom: 'Comida', icono: 'p_comida', mods: ['menu'] },
    { id: 'horarios', nom: 'Horarios', corto: 'Horas', icono: 'p_reloj', mods: ['zonas'] },
    { id: 'registro', nom: 'Registro', icono: 'p_registro', mods: ['registro', 'recursos'] }
  ];
  var MODELO = null, MODS = {}, PAGINA = null, ACTIVO = null;

  /* ---------- tema ---------- */
  /* Tema: claro, oscuro o automático (sigue al sistema). Preferencia 'tema' = 'light' | 'dark' | 'auto'. */
  var TEMAS = [['light', 'sol', 'Claro'], ['dark', 'luna', 'Oscuro'], ['auto', 'auto', 'Automático (sistema)']];
  var MQ_OSCURO = global.matchMedia ? global.matchMedia('(prefers-color-scheme: dark)') : null;
  function modoTema() { var t = App.data.pref('tema', 'auto'); return t === 'light' || t === 'dark' ? t : 'auto'; }
  function aplicarTema() {
    var modo = modoTema(), t = modo === 'auto' ? (MQ_OSCURO && MQ_OSCURO.matches ? 'dark' : 'light') : modo;
    document.documentElement.setAttribute('data-theme', t);
    App.$$('#tm [data-tema]').forEach(function (b) { b.setAttribute('aria-checked', String(b.getAttribute('data-tema') === modo)); });
  }
  function iniciarTema() {
    var box = $('#tm');
    if (box) {
      box.innerHTML = TEMAS.map(function (x) {
        return "<button type='button' role='radio' data-tema='" + x[0] + "' aria-label='Tema " + x[2].toLowerCase() + "' title='" + x[2] + "'>" + App.icons.svg(x[1]) + '</button>';
      }).join('');
      box.addEventListener('click', function (ev) {
        var b = ev.target.closest('[data-tema]'); if (!b) return;
        var k = b.getAttribute('data-tema');
        // en móvil sólo se ve la opción activa: tocarla pasa a la siguiente
        if (b.getAttribute('aria-checked') === 'true' && global.matchMedia('(max-width:899px)').matches) {
          var i = TEMAS.map(function (x) { return x[0]; }).indexOf(k); k = TEMAS[(i + 1) % TEMAS.length][0];
        }
        App.data.setPref('tema', k); aplicarTema();
      });
    }
    if (MQ_OSCURO) {
      var cambio = function () { if (modoTema() === 'auto') aplicarTema(); };
      MQ_OSCURO.addEventListener ? MQ_OSCURO.addEventListener('change', cambio) : MQ_OSCURO.addListener(cambio);
    }
    aplicarTema();
  }

  /* ---------- navegación por páginas ---------- */
  function paginaDe(hash) {
    var id = String(hash || '').replace(/^#\/?/, '');
    for (var i = 0; i < PAGINAS.length; i++) {
      if (PAGINAS[i].id === id) return { pag: PAGINAS[i], mod: null };
      if (PAGINAS[i].mods.indexOf(id) >= 0) return { pag: PAGINAS[i], mod: id };
    }
    return { pag: PAGINAS[0], mod: null };
  }

  function pintarNav() {
    $('#nav').innerHTML = PAGINAS.map(function (p) {
      return "<li><a href='#" + p.id + "' data-p='" + p.id + "'>" + App.esc(p.navNom || p.nom) + '</a></li>';
    }).join('');
    $('#tab').innerHTML = PAGINAS.map(function (p) {
      return "<a href='#" + p.id + "' data-p='" + p.id + "'>" + App.icons.svg(p.icono) + App.esc(p.corto || p.nom.split(' ')[0]) + '</a>';
    }).join('');
  }

  function mostrar(hash, noScroll) {
    var r = paginaDe(hash), cambio = PAGINA !== r.pag.id;
    PAGINA = r.pag.id;
    // una sección a la vez: la subnavegación funciona como pestañas (al imprimir salen todas las de la página)
    var activo = r.mod || r.pag.mods[0], cambioMod = ACTIVO !== activo;
    ACTIVO = activo;
    $$('main > section').forEach(function (s) {
      s.classList.toggle('off', r.pag.mods.indexOf(s.id) < 0);
      s.classList.toggle('oc', s.id !== activo);
    });
    $$('#tab a, #nav a').forEach(function (a) { a.setAttribute('aria-current', a.getAttribute('data-p') === r.pag.id ? 'page' : 'false'); });
    var act = $('#tab a[aria-current=page]'); if (act && act.scrollIntoView) try { act.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) { /* navegadores viejos */ }
    // índice interno de la página, sólo si agrupa varios módulos
    var sub = $('#sub');
    sub.hidden = r.pag.mods.length < 2;
    sub.innerHTML = r.pag.mods.length < 2 ? '' : r.pag.mods.map(function (id) {
      return "<a href='#" + id + "'" + ((r.mod || r.pag.mods[0]) === id ? " aria-current='true'" : '') + '>' + App.esc(MODS[id].nom) + '</a>';
    }).join('');
    var sa = sub.querySelector('[aria-current=true]'); if (sa && sa.scrollIntoView) try { sa.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) { /* navegadores viejos */ }
    document.title = (r.pag.mods.length > 1 && MODS[activo] ? MODS[activo].nom + ' · ' : '') + r.pag.nom + ' · Cumbre';
    if (noScroll) return;
    if (cambio || cambioMod) global.scrollTo(0, 0);
  }

  function medirCabecera() {
    var h = $('header.top'); if (h) document.documentElement.style.setProperty('--hh', h.offsetHeight + 'px');
  }

  /* ---------- imprimir / PDF ---------- */
  // Para imprimir se fuerza el tema claro y se abren los acordeones; todo vuelve a su sitio al terminar.
  var ANTES = null;
  function prepararImpresion() {
    if (ANTES) return;
    ANTES = { tema: document.documentElement.getAttribute('data-theme'), abiertos: [] };
    document.documentElement.setAttribute('data-theme', 'light');
    $$('details:not([open])').forEach(function (d) { d.open = true; ANTES.abiertos.push(d); });
    var f = $('#pie-print'); if (f) f.textContent = 'Generado el ' + new Date().toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  function restaurarImpresion() {
    if (!ANTES) return;
    document.documentElement.setAttribute('data-theme', ANTES.tema);
    ANTES.abiertos.forEach(function (d) { d.open = false; });
    ANTES = null;
    document.body.classList.remove('imprimir-todo');
  }
  function imprimir(todo) {
    document.body.classList.toggle('imprimir-todo', !!todo);
    prepararImpresion();
    setTimeout(function () { global.print(); }, 60);
  }
  function iniciarImprimir() {
    global.addEventListener('beforeprint', prepararImpresion);
    global.addEventListener('afterprint', restaurarImpresion);
    var dlg = $('#pdfDlg');
    $('#btnPdf').addEventListener('click', function () { dlg.showModal(); });
    dlg.addEventListener('click', function (ev) {
      var b = ev.target.closest('button[data-pdf]'); if (!b) return;
      dlg.close();
      if (b.getAttribute('data-pdf') !== 'cancelar') imprimir(b.getAttribute('data-pdf') === 'todo');
    });
  }

  /* ---------- perfil ---------- */
  function iniciarPerfil() {
    var dlg = $('#perfil'), f = $('#perfilForm');
    if (!dlg) return;
    $('#btnPerfil').addEventListener('click', function () {
      f.peso.value = App.data.pref('peso', 70);
      f.edad.value = App.data.pref('edad', 30);
      f.fcmax.value = App.data.pref('fcmax', '');
      dlg.showModal();
    });
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      App.data.setPref('peso', parseFloat(f.peso.value) || 70);
      App.data.setPref('edad', parseInt(f.edad.value, 10) || 30);
      App.data.setPref('fcmax', parseInt(f.fcmax.value, 10) || null);
      dlg.close();
      pintar(MODELO);
    });
    f.addEventListener('click', function (ev) {
      if (ev.target.closest("[data-act='cancelar']")) dlg.close();
    });
  }

  /* ---------- pintado ---------- */
  function pintar(D) {
    var mods = ORDEN.map(function (id) { return MODS[id]; }).filter(Boolean);
    $('#main').innerHTML = mods.map(function (m) {
      return "<section id='" + m.id + "'></section>";
    }).join('');
    mods.forEach(function (m) {
      var el = document.getElementById(m.id);
      try {
        el.innerHTML = m.render(D);
        if (m.montar) m.montar(el, D);
      } catch (err) {
        el.innerHTML = "<div class='err'><b>El módulo «" + App.esc(m.nom) + "» no se pudo dibujar.</b><p><code>" +
          App.esc(err && err.message) + '</code></p></div>';
        if (global.console) console.error(m.id, err);
      }
    });
    pintarNav();
    medirCabecera();
    mostrar(location.hash, true);
  }

  // Un módulo puede pedir que se repinte sólo él (lo usa el calendario al cambiar de plan).
  App.refrescar = function (id) {
    var m = MODS[id], el = document.getElementById(id);
    if (!m || !el || !MODELO) return;
    el.innerHTML = m.render(MODELO);
    if (m.montar) m.montar(el, MODELO);
  };

  /* ---------- auto-actualización ----------
     Cada 10 min (y al volver a la pestaña tras 2 min) mira si cambió el JSON de datos o index.html (una versión nueva del código).
     Si cambió, recarga la página; si hay un diálogo abierto o se está imprimiendo, espera al siguiente intento para no perder lo que escribes.
     Sólo con servidor (http/https). Se apaga con la casilla del pie (pref autoActualizar). */
  var AUTO_MS = 10 * 60 * 1000, AUTO_VUELTA_MS = 2 * 60 * 1000, huellas = {}, ultimoAuto = Date.now();
  function huella(url) {
    return fetch(url + (url.indexOf('?') < 0 ? '?' : '&') + '_=' + Date.now(), { method: 'HEAD', cache: 'no-store' }).then(function (r) {
      var h = r.headers.get('etag') || r.headers.get('last-modified') || r.headers.get('content-length');
      if (h) return h;
      return fetch(url, { cache: 'no-store' }).then(function (g) { return g.text(); }).then(function (t) { return t.length + ':' + t.slice(-40); });
    });
  }
  function comprobarActualizacion() {
    ultimoAuto = Date.now();
    if (!App.data.pref('autoActualizar', true) || location.protocol === 'file:') return;
    var urls = [App.data.RUTA, location.pathname.split('/').pop() || 'index.html'];
    Promise.all(urls.map(function (u) { return huella(u).catch(function () { return null; }); })).then(function (hs) {
      var cambio = false;
      hs.forEach(function (h, i) {
        if (h == null) return;
        if (huellas[urls[i]] != null && huellas[urls[i]] !== h) cambio = true;
        huellas[urls[i]] = h;
      });
      if (!cambio) return;
      if (document.querySelector('dialog[open]') || document.body.classList.contains('imprimir-todo')) { huellas = {}; return; }
      location.reload();
    });
  }
  App.comprobarActualizacion = function () { return comprobarActualizacion(); };
  function iniciarAutoActualizacion() {
    if (location.protocol === 'file:') return;
    comprobarActualizacion();
    global.setInterval(comprobarActualizacion, AUTO_MS);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && Date.now() - ultimoAuto > AUTO_VUELTA_MS) comprobarActualizacion();
    });
    var pie = $('#pie');
    if (pie) {
      var lab = document.createElement('label'); lab.className = 'autoAct';
      lab.innerHTML = "<input type='checkbox' id='autoAct'> Actualizar sola cada 10 min";
      pie.parentNode.insertBefore(lab, pie.nextSibling);
      var c = lab.querySelector('input'); c.checked = !!App.data.pref('autoActualizar', true);
      c.addEventListener('change', function () { App.data.setPref('autoActualizar', c.checked); if (c.checked) comprobarActualizacion(); });
    }
  }


  /* ---------- marca y lectura progresiva ---------- */
  function iniciarMarca() {
    var a = document.querySelector('.brand a');
    if (a) a.innerHTML = App.icons.marca() + "<span class='wm'>Cumbre<small>Emilio · temporada 26/27</small></span>";
    var p = $('#btnPdf'); if (p) p.innerHTML = App.icons.svg('descargar') + '<span>PDF</span>';
    var q = $('#btnPerfil'); if (q) q.innerHTML = App.icons.svg('perfil') + '<span>Perfil</span>';
  }
  /* Recorta ledes y notas largas a unas líneas con «Leer más»: menos muro de texto, nada se pierde. */
  function plegar(raiz) {
    if (document.body.classList.contains('imprimir-todo')) return;
    var els = raiz.querySelectorAll('p.lede:not([data-pl]), .note:not([data-pl]):not(.est), .coach:not([data-pl])');
    for (var i = 0; i < els.length; i++) {
      var el = els[i]; el.setAttribute('data-pl', '1');
      if (el.closest('dialog, .hero') || el.id === 'menuDia' || (el.classList.contains('coach') && el.closest('.tabs-p'))) continue;
      // los veredictos largos (varios párrafos) se recortan por altura con un desvanecido
      var alto = el.classList.contains('coach');
      var lim = el.classList.contains('lede') ? 220 : alto ? 900 : 420;
      if ((el.textContent || '').length < lim || (alto && el.querySelector('form, .tabs, button'))) continue;
      el.classList.add('plegable', 'plegado');
      if (alto) el.classList.add('pl-alto');
      var b = document.createElement('button'); b.type = 'button'; b.className = 'leer-mas'; b.textContent = 'Leer más';
      b.setAttribute('aria-expanded', 'false');
      b.addEventListener('click', (function (e, btn) { return function () {
        var abierto = e.classList.toggle('plegado') === false;
        btn.textContent = abierto ? 'Leer menos' : 'Leer más'; btn.setAttribute('aria-expanded', String(abierto));
      }; })(el, b));
      el.parentNode.insertBefore(b, el.nextSibling);
    }
  }
  function iniciarPlegado() {
    var m = $('#main'); if (!m || !global.MutationObserver) return;
    var t = null;
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () { plegar(m); }, 60); })
      .observe(m, { childList: true, subtree: true });
  }

  /* ---------- arranque ---------- */
  function arrancar() {
    iniciarMarca();
    iniciarTema();
    iniciarPlegado();
    iniciarPerfil();
    iniciarImprimir();
    global.addEventListener('resize', medirCabecera);
    global.addEventListener('hashchange', function () { if (MODELO) mostrar(location.hash); });

    (App.mods || []).forEach(function (m) { MODS[m.id] = m; });

    // El clima (data/clima.json) es opcional: si no carga, la web funciona igual.
    Promise.all([App.data.cargar(), App.clima ? App.clima.cargar() : null]).then(function (r) { return r[0]; }).then(function (raw) {
      App.data.raw = raw;
      MODELO = App.metrics.construir(raw);
      global.__MODELO__ = MODELO;              // para inspeccionar desde la consola
      pintar(MODELO);
      var m = MODELO.meta || {};
      $('#pie').innerHTML = 'Cumbre v0.64.3 · Datos de ' + App.esc(String(m.generado || '').slice(0, 10) || '2026') +
        ' · ' + MODELO.acts.length + ' actividades · ' +
        (MODELO.acts.length - MODELO.limpias.length) + ' descartadas. ' +
        'Para actualizar: <code>node connector/sync.mjs &amp;&amp; node connector/build.mjs</code>.' +
        (App.clima && App.clima.datos() ? ' Clima: <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a> (CC BY 4.0) y NWS (estación KCLT).' : '');
      iniciarAutoActualizacion();
      if (location.hash === '#imprimir') { document.body.classList.add('imprimir-todo'); prepararImpresion(); }
      else if (location.hash) mostrar(location.hash);
    }).catch(function (err) {
      $('#main').innerHTML = "<div class='err'><b>No se pudieron cargar los datos.</b>" +
        '<p>' + App.esc(err && err.message) + '</p>' +
        '<p>Desde una terminal, en la carpeta del proyecto:</p>' +
        '<pre><code>node connector/serve.mjs</code></pre>' +
        '<p>y abre <code>http://localhost:8000</code>. Si todavía no has conectado Strava, ' +
        'empieza por <code>node connector/auth.mjs</code>.</p></div>';
      if (global.console) console.error(err);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
  else arrancar();
})(this);
