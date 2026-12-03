/* entrenos.js (módulo 33) — «Buscar entrenos»: encuentra cualquier sesión del calendario por texto, nivel, deporte, bloque, mes o tipo.
   La lista es corta (una línea por día, agrupada por semana); el detalle completo se abre en un modal, sin saturar la página.
   Expone App.entrenos.abrir(fecha, plan) para que el calendario y otras páginas abran el mismo modal. */
(function (global) {
  'use strict';
  var App = global.App, U = App.ui, F = App.fmt, DT = App.date, P = App.plan, E = App.entrenos, esc = App.esc;
  var estado = { plan: null, q: '', deportes: [], bloque: 'todos', mes: 'todos', tipo: 'todos', desde: 'hoy' };

  function planEf() { return estado.plan || (estado.plan = E.planActivo()); }
  function opt(v, t, sel) { return "<option value='" + esc(v) + "'" + (sel ? ' selected' : '') + '>' + esc(t) + '</option>'; }

  function filtrosActivos() {
    return !!(estado.q || estado.deportes.length || estado.bloque !== 'todos' || estado.mes !== 'todos' || estado.tipo !== 'todos');
  }

  function fila(d, hoy) {
    var T = P.TIPOS[d.tipo] || {}, c = E.comps(d), ev = d.evento ? E.evento(d.evento) : null, f = DT.d(d.fecha);
    var chips = [];
    if (d.km >= 1) chips.push(F.num(d.km, 1) + ' km');
    if (d.minBici >= 20) chips.push(F.num(d.minBici, 0) + ' min bici');
    ['fuerza', 'vt', 'prev', 'equi', 'nat'].forEach(function (k) { if (c.indexOf(k) >= 0) chips.push(E.DEPORTES[k]); });
    var aria = E.larga(d.fecha) + ': ' + (T.nom || '') + '. ' + d.sesion + '. Ver el detalle';
    return "<div class='ent-row f-" + E.fam(d) + (d.fecha === hoy ? ' hoy' : '') + (d.fecha < hoy ? ' pas' : '') + (d.pausa ? ' pausa' : '') +
      "' role='button' tabindex='0' data-ent-dia='" + esc(d.fecha) + "' aria-label='" + esc(aria) + "'>" +
      "<span class='ent-f'><i>" + E.DOW3[DT.dowMon0(f)] + '</i><b>' + f.getUTCDate() + '</b></span>' +
      "<span class='ent-b'><span class='ent-h'><span class='ent-tipo'>" + esc(T.nom || 'Sesión') + '</span>' +
      (d.fecha === hoy ? " <span class='chip info'>hoy</span>" : '') +
      (ev ? " <span class='ent-ev'>" + App.icons.svg('carrera') + esc(ev.nombre) + '</span>' : '') + '</span>' +
      "<span class='ent-s'>" + esc(d.sesion) + '</span>' +
      (chips.length ? "<span class='ent-chips'>" + chips.map(function (x) { return "<span class='chip mut'>" + esc(x) + '</span>'; }).join('') + '</span>' : '') +
      '</span></div>';
  }

  function resultados() {
    var lista = E.buscar({ plan: planEf(), q: estado.q, deportes: estado.deportes, bloque: estado.bloque, mes: estado.mes, tipo: estado.tipo, desde: estado.desde });
    var hoy = E.hoyISO(), lunHoy = E.lunes(hoy);
    if (!lista.length) return { n: 0, html: U.note('Sin resultados', 'Ningún entreno coincide con esos filtros. Quita alguno o pasa «Cuándo» a «Todo el plan».', 'warn') };
    var sems = E.porSemana(lista), hayHoy = sems.some(function (s) { return s.lunes === lunHoy; });
    var abrirTodo = filtrosActivos() && lista.length <= 40;
    return {
      n: lista.length,
      html: sems.map(function (s, i) {
        var st = E.stats(s.dias), abierta = abrirTodo || s.lunes === lunHoy || (!hayHoy && i === 0);
        var res = s.dias.length + (s.dias.length === 1 ? ' entreno' : ' entrenos') + (st.km ? ' · ' + F.num(st.km, 0) + ' km a pie' : '') + (st.minBici ? ' · ' + F.num(st.horasBici, 1) + ' h de bici' : '');
        return "<details class='acc ent-sem'" + (abierta ? ' open' : '') + '><summary>' + esc(E.etiquetaSemana(s.lunes)) + " <small class='ent-res'>" + esc(res) + '</small></summary>' +
          s.dias.map(function (d) { return fila(d, hoy); }).join('') + '</details>';
      }).join('')
    };
  }

  function barra() {
    var plan = planEf(), todos = E.dias(plan), meses = [], tipos = [];
    todos.forEach(function (d) {
      var m = d.fecha.slice(0, 7); if (meses.indexOf(m) < 0) meses.push(m);
      if (tipos.indexOf(d.tipo) < 0) tipos.push(d.tipo);
    });
    tipos.sort();
    var dep = ['run', 'bici', 'fuerza', 'vt', 'prev', 'evento'];
    return "<div class='ent-bar' id='entBar'>" +
      "<label class='ent-q'><span class='ent-sr'>Buscar entrenos</span><input type='search' id='entQ' autocomplete='off' placeholder='Busca: «tempo», «fuerza K», «Barrancas», «5 km»…' value='" + esc(estado.q) + "'></label>" +
      "<div class='ent-fila'><span class='ent-lbl'>Nivel</span><div class='seg' role='group' aria-label='Nivel del plan'>" +
      E.NIVELES.map(function (n) { return "<button type='button' data-ent-plan='" + n.id + "' aria-pressed='" + (n.id === plan) + "' title='" + esc(n.desc) + "'>" + n.nom + '</button>'; }).join('') + '</div></div>' +
      "<div class='ent-fila'><span class='ent-lbl'>Incluye</span><div class='seg tg' role='group' aria-label='Deportes: marca varios para combinarlos'>" +
      dep.map(function (k) { return "<button type='button' data-ent-dep='" + k + "' aria-pressed='" + (estado.deportes.indexOf(k) >= 0) + "'>" + E.DEPORTES[k] + '</button>'; }).join('') + '</div></div>' +
      "<div class='ent-fila ent-sel'>" +
      "<label>Bloque<select id='entBloque'>" + opt('todos', 'Todos', estado.bloque === 'todos') + E.BLOQUES.map(function (b) { return opt(b.id, b.nom, estado.bloque === b.id); }).join('') + '</select></label>' +
      "<label>Mes<select id='entMes'>" + opt('todos', 'Todos', estado.mes === 'todos') + meses.map(function (m) { return opt(m, E.mesNombre(m), estado.mes === m); }).join('') + '</select></label>' +
      "<label>Tipo<select id='entTipo'>" + opt('todos', 'Todos', estado.tipo === 'todos') + tipos.map(function (t) { return opt(t, (P.TIPOS[t] || {}).nom || t, estado.tipo === t); }).join('') + '</select></label>' +
      "<label>Cuándo<select id='entDesde'>" + opt('hoy', 'Desde hoy', estado.desde === 'hoy') + opt('todo', 'Todo el plan', estado.desde === 'todo') + '</select></label></div>' +
      "<div class='ent-fila'><span class='ent-cnt' id='entCnt' aria-live='polite'></span><button type='button' class='secondary outline' id='entLimpiar'>Limpiar filtros</button></div></div>";
  }

  function render(D) {
    E.D = D;
    var r = resultados();
    return U.modhead('33', 'Buscar entrenos', 'Encuentra cualquier sesión del calendario por texto, nivel, deporte, bloque, mes o tipo. Toca una para ver el detalle completo, la comparación con Strava y los ejercicios, sin salir de la página.') +
      barra() + "<div id='entRes'>" + r.html + '</div>';
  }

  /* ---------- modal del día ---------- */
  function asegurarModal() {
    var d = document.getElementById('entDlg');
    if (d) return d;
    d = document.createElement('dialog');
    d.id = 'entDlg';
    d.className = 'port-dlg ent-dlg';
    d.innerHTML = "<article><header><b id='entDlgT'></b><button type='button' class='close-x' aria-label='Cerrar' data-ent-cerrar>✕</button></header><div id='entDlgB'></div></article>";
    document.body.appendChild(d);
    d.addEventListener('click', function (ev) {
      var pb = ev.target.closest('button[data-ent-pdf]');
      if (pb && App.pdfs && d._fecha) {
        var alc = pb.getAttribute('data-ent-pdf'), fPdf = d._fecha, pPdf = d._plan;
        d.close();
        App.pdfs.vistaPrevia({ alcance: alc, valor: fPdf, plan: pPdf });
        return;
      }
      if (ev.target === d || ev.target.closest('[data-ent-cerrar]') || ev.target.closest('a[href^="#"]')) d.close();
    });
    return d;
  }

  function abrir(fecha, plan) {
    plan = P.PLANES[plan] ? plan : planEf();
    var d = E.dias(plan).filter(function (x) { return x.fecha === fecha; })[0];
    if (!d) return;
    var D = E.D, T = P.TIPOS[d.tipo] || {}, hoy = E.hoyISO(), b = E.bloqueDe(fecha), ev = d.evento ? E.evento(d.evento) : null;
    var dlg = asegurarModal(), nota = App.notas && App.notas[fecha];
    dlg._fecha = fecha; dlg._plan = plan;
    var enc = [U.chip(T.nom || 'Sesión', ''), U.chip(E.nivelDe(plan).nom, 'mut')];
    if (b) enc.push(U.chip(b.nom, 'mut'));
    if (fecha === hoy) enc.push(U.chip('hoy', 'info'));
    if (d.pausa) enc.push(U.chip('en pausa', 'warn'));
    var comp = '';
    if (fecha <= hoy && D && App.calExport.evaluarDia) {
      var r = App.calExport.evaluarDia(d, D);
      if (r.total) {
        comp = U.note('Lo que registró Strava', r.componentes.map(function (c) {
          var m = c.estado === 'ok' ? '✓' : c.estado === 'parcial' ? '≈' : '✗', dec = c.unidad === 'km' ? 1 : 0;
          return esc(m + ' ' + c.nombre + ' ' + F.num(c.valor, dec) + '/' + F.num(c.objetivo, dec) + ' ' + c.unidad);
        }).join(' · '), r.cumplidas === r.total ? 'ok' : 'warn');
      }
    }
    document.getElementById('entDlgT').textContent = E.larga(fecha);
    document.getElementById('entDlgB').innerHTML =
      "<p class='ent-enc'>" + enc.join(' ') + '</p>' +
      (ev ? U.note('Evento · ' + ev.nombre, esc((ev.lugar ? ev.lugar + ' · ' : '') + 'prioridad ' + ev.prioridad + (ev.desnivel ? ' · ' + F.num(ev.desnivel, 0) + ' m D+' : '')), ev.prioridad === 'A' ? 'warn' : 'ok') : '') +
      U.note('Plan · ' + (T.nom || 'Sesión'), '<b>' + esc(d.sesion) + '</b>', 'ok') +
      comp +
      (d.recordatorio ? U.note('Recordatorio', esc(d.recordatorio), 'warn') : '') +
      (nota ? U.note('Bitácora · ' + nota.t, esc(nota.n), 'ok') : '') +
      (App.actividad && D ? App.actividad.detalle(d, D) : '') +
      (App.pdfs
        ? "<div class='cal-pdf-row'><button type='button' class='secondary outline' data-ent-pdf='dia'>PDF de este día</button>" +
          "<button type='button' class='secondary outline' data-ent-pdf='semana'>PDF de esta semana</button>" +
          "<a href='#pdfs'>Más opciones PDF ›</a></div>"
        : '') +
      "<p class='ent-pie'><a href='#calendario'>Ver en el calendario ›</a></p>";
    if (!dlg.open) dlg.showModal();
  }

  /* ---------- interacción ---------- */
  function montar(root) {
    var res = root.querySelector('#entRes');
    function repintar() {
      var r = resultados(), cnt = root.querySelector('#entCnt');   // la barra se reemplaza al cambiar de nivel: buscar el contador cada vez
      res.innerHTML = r.html;
      if (cnt) cnt.textContent = r.n + (r.n === 1 ? ' entreno' : ' entrenos') + ' · ' + E.nivelDe(planEf()).nom;
    }
    function reiniciarBarra() { root.querySelector('#entBar').outerHTML = barra(); enlazarBarra(); repintar(); }
    function enlazarBarra() {
      var bar = root.querySelector('#entBar');
      bar.querySelector('#entQ').addEventListener('input', function (ev) { estado.q = ev.target.value; repintar(); });
      bar.addEventListener('click', function (ev) {
        var bp = ev.target.closest('button[data-ent-plan]'), bd = ev.target.closest('button[data-ent-dep]');
        if (bp) { estado.plan = bp.getAttribute('data-ent-plan'); reiniciarBarra(); return; }
        if (bd) {
          var k = bd.getAttribute('data-ent-dep'), i = estado.deportes.indexOf(k);
          if (i >= 0) estado.deportes.splice(i, 1); else estado.deportes.push(k);
          bd.setAttribute('aria-pressed', i < 0);
          repintar(); return;
        }
        if (ev.target.closest('#entLimpiar')) {
          estado.q = ''; estado.deportes = []; estado.bloque = 'todos'; estado.mes = 'todos'; estado.tipo = 'todos'; estado.desde = 'hoy';
          reiniciarBarra();
        }
      });
      [['entBloque', 'bloque'], ['entMes', 'mes'], ['entTipo', 'tipo'], ['entDesde', 'desde']].forEach(function (p) {
        bar.querySelector('#' + p[0]).addEventListener('change', function (ev) { estado[p[1]] = ev.target.value; repintar(); });
      });
    }
    enlazarBarra();
    repintar();
    function abrirDe(ev) {
      var f = ev.target.closest('[data-ent-dia]'); if (!f) return;
      abrir(f.getAttribute('data-ent-dia'), planEf());
    }
    res.addEventListener('click', abrirDe);
    res.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); abrirDe(ev); } });
  }

  E.abrir = abrir;
  App.mods.push({ id: 'entrenos', nom: 'Buscar entrenos', tab: 'Entrenos', icono: 'M6 9v6M18 9v6M4 12h16M8 7v10M16 7v10', render: render, montar: montar });
})(this);
