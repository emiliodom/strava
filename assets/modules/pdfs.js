/* pdfs.js (módulo 34) — «Exportar PDF»: lleva los entrenos contigo, ordenados por línea de tiempo:
   día · semana · mes · bloque · nivel · objetivo. Elige el alcance, mira la vista previa y guarda el PDF desde el diálogo de impresión.
   El documento (App.pdfs.documento) se construye con los días reales de App.entrenos y se imprime en un contenedor aparte (#entrenoPrint),
   así que no depende de qué página estés viendo. connector/pdf-entrenos.mjs usa la misma función para generar PDF sin abrir el navegador. */
(function (global) {
  'use strict';
  var App = global.App, U = App.ui, F = App.fmt, DT = App.date, P = App.plan, E = App.entrenos, esc = App.esc;

  var ALCANCES = [['dia', 'Día'], ['semana', 'Semana'], ['mes', 'Mes'], ['bloque', 'Bloque'], ['nivel', 'Nivel'], ['objetivo', 'Objetivo']];
  var DETALLADOS = { dia: 1, semana: 1 };   // en estos el PDF trae el detalle completo por defecto; en los demás, resumen + rutinas
  var estado = { alcance: 'semana', v: {}, plan: null, detalle: null, futuros: false };
  var tituloOriginal = null;

  /* ---------- documento ---------- */
  function num(n, d) { return n ? F.num(n, d || 0) : '—'; }
  function resumenSem(st) {
    return st.n + (st.n === 1 ? ' día' : ' días') + (st.km ? ' · ' + F.num(st.km, 0) + ' km a pie' : '') + (st.minBici ? ' · ' + F.num(st.horasBici, 1) + ' h de bici' : '') + (st.q ? ' · ' + st.q + ' de calidad' : '');
  }
  function kpis(s) {
    return "<div class='epdf-kpis'>" + [['Días', s.n], ['Km a pie', F.num(s.km, 0)], ['Bici', F.num(s.horasBici, 1) + ' h'], ['Calidad', s.q], ['Largos', s.l], ['Eventos', s.eventos], ['Fuerza', s.fuerza]].map(function (k) {
      return "<div class='epdf-kpi'><b>" + esc(String(k[1])) + '</b><span>' + esc(k[0]) + '</span></div>';
    }).join('') + '</div>';
  }
  function fila(d) {
    var T = P.TIPOS[d.tipo] || {}, ev = d.evento ? E.evento(d.evento) : null;
    return "<tr class='f-" + E.fam(d) + "'><td class='nw'><b>" + esc(E.corta(d.fecha)) + "</b></td><td class='nw'>" + esc(T.nom || '') + '</td><td>' + esc(d.sesion) +
      (ev ? '<br><b>Evento: ' + esc(ev.nombre) + '</b>' : '') + (d.pausa ? ' <i>(en pausa)</i>' : '') + "</td><td class='n'>" + (d.km >= 1 ? F.num(d.km, 1) : '—') + "</td><td class='n'>" + (d.minBici >= 20 ? F.num(d.minBici, 0) : '—') + '</td></tr>';
  }
  function tabla(lista) {
    return "<table class='epdf-t'><thead><tr><th>Día</th><th>Tipo</th><th>Plan del día</th><th>Km</th><th>Bici (min)</th></tr></thead><tbody>" + lista.map(fila).join('') + '</tbody></table>';
  }
  function diaHtml(d, hoy, plan) {
    var T = P.TIPOS[d.tipo] || {}, b = E.bloqueDe(d.fecha), D = E.D, ev = d.evento ? E.evento(d.evento) : null, nota = App.notas && App.notas[d.fecha];
    var strava = '';
    if (d.fecha <= hoy && D && App.calExport.evaluarDia) {
      var r = App.calExport.evaluarDia(d, D);
      if (r.total) strava = "<p class='epdf-p'><b>Strava:</b> " + r.componentes.map(function (c) {
        var dec = c.unidad === 'km' ? 1 : 0;
        return esc((c.estado === 'ok' ? '✓ ' : c.estado === 'parcial' ? '≈ ' : '✗ ') + c.nombre + ' ' + F.num(c.valor, dec) + '/' + F.num(c.objetivo, dec) + ' ' + c.unidad);
      }).join(' · ') + '</p>';
    }
    return "<article class='epdf-dia f-" + E.fam(d) + "'><h4>" + esc(E.larga(d.fecha)) + ' · ' + esc(T.nom || 'Sesión') + '</h4>' +
      "<p class='epdf-meta'>" + esc('Nivel ' + E.nivelDe(plan).nom) + (b ? ' · ' + esc(b.nom) : '') + '</p>' +
      (ev ? "<p class='epdf-p'><b>Evento:</b> " + esc(ev.nombre + (ev.lugar ? ' · ' + ev.lugar : '') + ' · prioridad ' + ev.prioridad + (ev.desnivel ? ' · ' + F.num(ev.desnivel, 0) + ' m D+' : '')) + '</p>' : '') +
      "<p class='epdf-p'><b>Plan:</b> " + esc(d.sesion) + '</p>' +
      (d.recordatorio ? "<p class='epdf-p'><b>Recordatorio:</b> " + esc(d.recordatorio) + '</p>' : '') +
      strava + (nota ? "<p class='epdf-p'><b>Bitácora:</b> " + esc(nota.t + '. ' + nota.n) + '</p>' : '') +
      (App.actividad && D ? App.actividad.detalle(d, D, { sinPlan: true }) : '') + '</article>';
  }
  function semanaHtml(s, completo, hoy, plan) {
    return "<section class='epdf-sem'><h3>" + esc(E.etiquetaSemana(s.lunes)) + ' <small>' + esc(resumenSem(E.stats(s.dias))) + '</small></h3>' +
      tabla(s.dias) + (completo ? s.dias.map(function (d) { return diaHtml(d, hoy, plan); }).join('') : '') + '</section>';
  }
  function rutinasHtml(lista) {
    var rs = E.rutinasDe(lista);
    if (!rs.length) return '';
    return "<section class='epdf-rut'><h3>Rutinas y ejercicios del periodo</h3><p class='epdf-meta'>Las letras de «fuerza K», «V-taper L», «prevención lumbar»… del plan, explicadas una sola vez.</p>" + rs.map(function (x) {
      return "<article class='epdf-dia'><h4>Rutina " + esc(x.k) + ' · ' + esc(x.r.nom) + ' (' + x.r.min + ' min)</h4>' +
        ((App.pictos && App.pictos.tira(x.r.items)) || '<ol>' + x.r.items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ol>') + '</article>';
    }).join('') + '</section>';
  }
  function eventoHtml(e, hoy) {
    var faltan = Math.round((DT.d(e.fecha) - DT.d(hoy)) / 864e5);
    return "<section class='epdf-ev'><h3>El objetivo</h3><p class='epdf-p'><b>" + esc(e.nombre) + '</b> · ' + esc(E.larga(e.fecha)) + (e.lugar ? ' · ' + esc(e.lugar) : '') + ' · prioridad ' + esc(e.prioridad) +
      (e.km ? ' · ' + F.num(e.km, 0) + ' km' : '') + (e.desnivel ? ' · ' + F.num(e.desnivel, 0) + ' m D+' : '') +
      (faltan > 0 ? ' · faltan ' + faltan + ' días' : faltan === 0 ? ' · es hoy' : ' · ya pasó') + '</p>' + (e.nota ? "<p class='epdf-p'>" + esc(e.nota) + '</p>' : '') + '</section>';
  }
  function clavesHtml(lista) {
    var k = lista.filter(function (d) { return !d.pausa && (P.CALIDAD[d.tipo] || d.tipo === 'L' || d.tipo === 'C' || d.evento); });
    return k.length ? "<section class='epdf-sem'><h3>Sesiones clave <small>calidad, largos y eventos</small></h3>" + tabla(k) + '</section>' : '';
  }
  function comparativoHtml(r, hoy, futuros) {
    var filas = E.comparativo(futuros ? E.lunes(hoy) : null).map(function (w) {
      return '<tr><td class="nw"><b>' + esc(E.etiquetaSemana(w.lunes).replace('Semana del ', '')) + '</b></td>' + E.NIVELES.map(function (n) {
        var s = w[n.id];
        return '<td' + (n.id === r.plan ? " class='sel'" : '') + '>' + (s ? 'Q ' + s.q + ' · L ' + s.l + '<br>' + F.num(s.km, 0) + ' km · ' + F.num(s.horasBici, 1) + ' h' : '—') + '</td>';
      }).join('') + '</tr>';
    }).join('');
    return "<section class='epdf-sem'><h3>Los tres niveles, semana por semana <small>Q = calidad · L = largo</small></h3><table class='epdf-t'><thead><tr><th>Semana</th>" +
      E.NIVELES.map(function (n) { return '<th>' + esc(n.nom) + '</th>'; }).join('') + '</tr></thead><tbody>' + filas + '</tbody></table></section>';
  }

  /* spec = { alcance, valor, plan, detalle: 'resumen'|'completo', soloFuturos } → { html, n, titulo } */
  function documento(spec) {
    var A = spec.alcance, completo = (spec.detalle || (DETALLADOS[A] ? 'completo' : 'resumen')) === 'completo';
    var r = E.rango(spec), hoy = E.hoyISO(), h = '';
    var ini = r.dias[0], fin = r.dias[r.dias.length - 1];
    h += "<header class='epdf-cab'><div><h1>" + esc(r.titulo) + '</h1><p>' + esc(r.sub) + "</p></div><span class='epdf-nivel'>Nivel " + esc(r.nivel.nom) + '</span></header>';
    h += "<p class='epdf-meta'>" + (ini ? esc(E.larga(ini.fecha) + (fin && fin !== ini ? ' → ' + E.larga(fin.fecha) : '')) : 'Sin entrenos en este periodo') +
      (spec.soloFuturos && A !== 'dia' ? ' · sólo desde hoy' : '') + '</p>';
    if (!r.dias.length) return { html: "<div class='epdf'>" + h + "<p class='epdf-p'>No hay entrenos en este periodo para el nivel elegido.</p></div>", n: 0, titulo: r.titulo };
    if (A !== 'dia') h += kpis(r.stats);
    if (r.extra.evento) h += eventoHtml(r.extra.evento, hoy);
    if (A === 'nivel') h += comparativoHtml(r, hoy, !!spec.soloFuturos);
    if (r.extra.evento) h += clavesHtml(r.dias);
    if (A === 'dia') h += r.dias.map(function (d) { return diaHtml(d, hoy, r.plan); }).join('');
    else h += r.semanas.map(function (s) { return semanaHtml(s, completo, hoy, r.plan); }).join('');
    if (!completo && A !== 'dia') h += rutinasHtml(r.dias);
    h += "<p class='epdf-pie'>Generado el " + esc(E.larga(hoy)) + ' · Análisis 2026 · Emilio · plan ' + esc(r.nivel.nom) + '. El plan puede cambiar: la versión viva está en la página.</p>';
    return { html: "<div class='epdf'>" + h + '</div>', n: r.dias.length, titulo: r.titulo };
  }

  /* ---------- imprimir ---------- */
  function contenedor() {
    var c = document.getElementById('entrenoPrint');
    if (!c) { c = document.createElement('div'); c.id = 'entrenoPrint'; document.body.appendChild(c); }
    return c;
  }
  function preparar(spec) {
    var doc = documento(spec);
    contenedor().innerHTML = doc.html;
    document.body.classList.add('imprimir-entreno');
    if (tituloOriginal === null) tituloOriginal = document.title;
    document.title = 'Entrenos · ' + doc.titulo;
    return doc.n;
  }
  function limpiar() {
    document.body.classList.remove('imprimir-entreno');
    var c = document.getElementById('entrenoPrint'); if (c) c.innerHTML = '';
    if (tituloOriginal !== null) { document.title = tituloOriginal; tituloOriginal = null; }
  }
  function imprimir(spec) {
    if (!preparar(spec)) { limpiar(); return 0; }
    setTimeout(function () { global.print(); }, 80);
    return 1;
  }
  global.addEventListener('afterprint', limpiar);

  /* ---------- vista previa ---------- */
  function vistaPrevia(spec) {
    var dlg = document.getElementById('pdfVista');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'pdfVista'; dlg.className = 'port-dlg pdf-dlg';
      dlg.innerHTML = "<article><header><b id='pdfVistaT'>Vista previa</b><button type='button' class='close-x' aria-label='Cerrar' data-pdf-cerrar>✕</button></header><div id='pdfVistaB'></div>" +
        "<div class='pdf-acc'><button type='button' data-pdf-imprimir>Guardar PDF / imprimir</button><button type='button' class='secondary outline' data-pdf-cerrar>Cerrar</button></div></article>";
      document.body.appendChild(dlg);
      dlg.addEventListener('click', function (ev) {
        if (ev.target === dlg || ev.target.closest('[data-pdf-cerrar]')) { dlg.close(); return; }
        if (ev.target.closest('[data-pdf-imprimir]')) { var s = dlg._spec; dlg.close(); imprimir(s); }
      });
    }
    var doc = documento(spec);
    dlg._spec = spec;
    document.getElementById('pdfVistaT').textContent = 'Vista previa · ' + doc.titulo;
    document.getElementById('pdfVistaB').innerHTML = doc.html;
    dlg.querySelector('[data-pdf-imprimir]').hidden = !doc.n;
    if (!dlg.open) dlg.showModal();
    return doc.n;
  }

  /* ---------- panel ---------- */
  function valorPorDefecto(a) {
    var hoy = E.hoyISO(), ob = E.objetivos();
    if (a === 'dia' || a === 'semana') return hoy;
    if (a === 'mes') return hoy.slice(0, 7);
    if (a === 'bloque') return (E.bloqueDe(hoy) || E.BLOQUES[0]).id;
    if (a === 'nivel') return E.planActivo();
    var prox = ob.principales.filter(function (e) { return e.fecha >= hoy; })[0] || ob.principales[0];
    return prox ? 'evento:' + prox.id : 'tema:' + E.TEMAS[0].id;
  }
  function valor() { return estado.v[estado.alcance] || (estado.v[estado.alcance] = valorPorDefecto(estado.alcance)); }
  function planEf() { return estado.plan || (estado.plan = E.planActivo()); }
  function spec() {
    return { alcance: estado.alcance, valor: valor(), plan: planEf(), detalle: estado.detalle || (DETALLADOS[estado.alcance] ? 'completo' : 'resumen'), soloFuturos: estado.futuros && estado.alcance !== 'dia' };
  }
  function opt(v, t, sel) { return "<option value='" + esc(v) + "'" + (sel ? ' selected' : '') + '>' + esc(t) + '</option>'; }

  function selector() {
    var a = estado.alcance, v = valor(), todos = E.dias(planEf()), ini = todos[0].fecha, fin = todos[todos.length - 1].fecha, ob = E.objetivos();
    if (a === 'dia' || a === 'semana')
      return "<label>" + (a === 'dia' ? 'Fecha' : 'Cualquier día de la semana') + "<input type='date' id='pdfFecha' min='" + ini + "' max='" + fin + "' value='" + esc(v) + "'></label>";
    if (a === 'mes') {
      var ms = []; todos.forEach(function (d) { var m = d.fecha.slice(0, 7); if (ms.indexOf(m) < 0) ms.push(m); });
      return "<label>Mes<select id='pdfSel'>" + ms.map(function (m) { return opt(m, E.mesNombre(m), m === v); }).join('') + '</select></label>';
    }
    if (a === 'bloque') return "<label>Bloque<select id='pdfSel'>" + E.BLOQUES.map(function (b) { return opt(b.id, b.nom + ' (' + E.corta(b.desde) + ' → ' + E.corta(b.hasta) + ')', b.id === v); }).join('') + '</select></label>';
    if (a === 'nivel') return "<label>Nivel<select id='pdfSel'>" + E.NIVELES.map(function (n) { return opt(n.id, n.nom, n.id === v); }).join('') + '</select></label>';
    var og = function (t, arr) { return arr.length ? "<optgroup label='" + esc(t) + "'>" + arr.join('') + '</optgroup>' : ''; };
    return "<label>Objetivo<select id='pdfSel'>" +
      og('Eventos principales (A y B)', ob.principales.map(function (e) { return opt('evento:' + e.id, E.corta(e.fecha) + ' · ' + e.nombre, 'evento:' + e.id === v); })) +
      og('Otros eventos', ob.otros.map(function (e) { return opt('evento:' + e.id, E.corta(e.fecha) + ' · ' + e.nombre, 'evento:' + e.id === v); })) +
      og('Por tema', ob.temas.map(function (t) { return opt('tema:' + t.id, t.nom, 'tema:' + t.id === v); })) + '</select></label>';
  }

  function panel() {
    var s = spec(), r = E.rango(s), a = estado.alcance, completo = s.detalle === 'completo';
    var msg = r.dias.length
      ? '<b>' + esc(r.titulo) + '</b> · ' + esc(resumenSem(r.stats)) + ' · nivel ' + esc(r.nivel.nom) + (completo ? ' · detalle completo (más hojas)' : ' · resumen + rutinas')
      : '<b>Sin entrenos</b> en ese periodo para el nivel elegido.' + (s.soloFuturos ? ' Quita «sólo desde hoy» para ver todo el periodo.' : '');
    return "<div class='pdf-rapido' role='group' aria-label='Atajos'>" +
      "<button type='button' class='secondary outline' data-pdf-ya='dia'>Hoy</button><button type='button' class='secondary outline' data-pdf-ya='semana'>Esta semana</button>" +
      "<button type='button' class='secondary outline' data-pdf-ya='mes'>Este mes</button><button type='button' class='secondary outline' data-pdf-ya='objetivo'>Próximo objetivo</button></div>" +
      "<div class='ent-fila'><span class='ent-lbl'>1 · Línea de tiempo</span><div class='seg' role='group' aria-label='Alcance del PDF'>" +
      ALCANCES.map(function (x) { return "<button type='button' data-pdf-al='" + x[0] + "' aria-pressed='" + (x[0] === a) + "'>" + x[1] + '</button>'; }).join('') + '</div></div>' +
      "<div class='ent-fila ent-sel'><span class='ent-lbl'>2 · Elige</span>" + selector() + '</div>' +
      (a === 'nivel' ? '' : "<div class='ent-fila'><span class='ent-lbl'>3 · Nivel</span><div class='seg' role='group' aria-label='Nivel del plan'>" +
        E.NIVELES.map(function (n) { return "<button type='button' data-pdf-plan='" + n.id + "' aria-pressed='" + (n.id === s.plan) + "'>" + n.nom + '</button>'; }).join('') + '</div></div>') +
      "<div class='ent-fila'><span class='ent-lbl'>Detalle</span><div class='seg' role='group' aria-label='Detalle del PDF'>" +
      "<button type='button' data-pdf-det='resumen' aria-pressed='" + !completo + "'>Resumen</button><button type='button' data-pdf-det='completo' aria-pressed='" + completo + "'>Completo</button></div>" +
      (a === 'dia' ? '' : "<div class='seg tg' role='group' aria-label='Periodo'><button type='button' data-pdf-fut aria-pressed='" + !!estado.futuros + "'>Sólo desde hoy</button></div>") + '</div>' +
      "<div class='pdf-res' aria-live='polite'>" + msg + '</div>' +
      "<div class='pdf-acc'><button type='button' data-pdf-ver" + (r.dias.length ? '' : ' disabled') + ">Vista previa</button><button type='button' class='secondary' data-pdf-guardar" + (r.dias.length ? '' : ' disabled') + ">Guardar PDF</button></div>";
  }

  function render(D) {
    E.D = D;
    return U.modhead('34', 'Exportar a PDF', 'Lleva tus entrenos contigo, ordenados por línea de tiempo: un día, una semana, un mes, un bloque, un nivel completo o todo lo que lleva a un objetivo. Elige, mira la vista previa y guarda el PDF; no hace falta volver a la página para cada detalle.') +
      "<div class='pdf-panel' id='pdfPanel'>" + panel() + '</div>' +
      U.note('Cómo guardarlo', 'Se abre el diálogo de impresión: elige «Guardar como PDF» (el PDF sale siempre en tema claro). El resumen cabe en pocas hojas; el detalle completo trae cada día con sus ejercicios. Para generarlo sin abrir el navegador: <code>node connector/pdf-entrenos.mjs semana 2026-12-07</code>.', 'ok');
  }

  function montar(root) {
    var p = root.querySelector('#pdfPanel');
    function repintar() { p.innerHTML = panel(); }
    p.addEventListener('click', function (ev) {
      var t = ev.target.closest('button'); if (!t || t.disabled) return;
      var al = t.getAttribute('data-pdf-al'), ya = t.getAttribute('data-pdf-ya'), pl = t.getAttribute('data-pdf-plan'), de = t.getAttribute('data-pdf-det');
      if (al) { estado.alcance = al; estado.detalle = null; repintar(); return; }
      if (ya) {
        estado.alcance = ya; estado.detalle = null; estado.v[ya] = valorPorDefecto(ya);
        if (ya === 'objetivo') { var ob = E.objetivos().principales.filter(function (e) { return e.fecha >= E.hoyISO(); })[0]; if (ob) estado.v.objetivo = 'evento:' + ob.id; }
        repintar(); return;
      }
      if (pl) { estado.plan = pl; repintar(); return; }
      if (de) { estado.detalle = de; repintar(); return; }
      if (t.hasAttribute('data-pdf-fut')) { estado.futuros = !estado.futuros; repintar(); return; }
      if (t.hasAttribute('data-pdf-ver')) vistaPrevia(spec());
      if (t.hasAttribute('data-pdf-guardar')) imprimir(spec());
    });
    p.addEventListener('change', function (ev) {
      var t = ev.target;
      if (t.id === 'pdfFecha' && t.value) { estado.v[estado.alcance] = t.value; repintar(); }
      if (t.id === 'pdfSel') { estado.v[estado.alcance] = t.value; repintar(); }
    });
  }

  App.pdfs = { documento: documento, preparar: preparar, limpiar: limpiar, imprimir: imprimir, vistaPrevia: vistaPrevia };
  App.mods.push({ id: 'pdfs', nom: 'Exportar PDF', tab: 'PDF', icono: 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6', render: render, montar: montar });
})(this);
