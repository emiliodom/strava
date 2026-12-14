/* entrenos.js — capa de datos de «Entrenos» (buscador y exportación a PDF). No es un módulo propio: lo consumen
   modules/entrenos.js (buscar) y modules/pdfs.js (exportar).
   Todo sale de los días reales de cada nivel (App.calExport.dias): aquí sólo se agrupan en bloques, objetivos y semanas,
   se filtran y se resumen. Nada se guarda ni se duplica: si el calendario cambia, esto cambia con él. */
(function (global) {
  'use strict';
  var App = global.App || (global.App = {}), P = App.plan, DT = App.date, F = App.fmt;

  var MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var MES3 = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  var DOW3 = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'];

  /* Nivel = el camino del calendario (mismos tres botones de Calendario y de la portada). */
  var NIVELES = [
    { id: 'estructurado', nom: 'Normal', desc: 'La ruta estructurada: el camino de referencia, con días suaves de verdad y la calidad repartida.' },
    { id: 'intermedio', nom: 'Intermedio', desc: 'Más calidad (HIIT, sprints, FTP y montaña fuerte) con un día suave y descargas cada cuatro semanas.' },
    { id: 'brutal', nom: 'Brutal', desc: 'Más volumen a pie y en bici casi a diario, sin descargas reales: sólo con pie sano, comida y sueño en regla.' }
  ];

  /* Bloques de entrenamiento (fechas del calendario real). Cada uno termina en un hito: un evento o una prueba de referencia. */
  var BLOQUES = [
    { id: 'guatemala', nom: 'Guatemala · eventos y retorno', desde: '2026-10-05', hasta: '2026-11-24',
      foco: 'Rodada de 100 km, Campanabaj, Entre Senderos y la Guatemágica 15K, con la pausa por el golpe en el pie (21–25 oct) y el retorno gradual.' },
    { id: 'clt1', nom: 'Charlotte I · adaptación al frío', desde: '2026-11-25', hasta: '2026-12-05',
      foco: 'Llegada a Charlotte, calentamiento en casa, correr por la mañana y bici al mediodía; cierra con el Parkrun del 5 dic (23:44, récord de 5K).' },
    { id: 'clt2', nom: 'Charlotte II · volumen a pie', desde: '2026-12-06', hasta: '2027-01-02',
      foco: 'Kilómetros constantes y tirada larga creciente (de 10 a 14–15 km), calidad en el Greenway y fuerza sin pesas, con el viaje a Utah del 18 al 22 dic (largo de 8–10 km y 5K de tempo a ~1.300 m); cierra con la referencia de bici 1 (2 ene).' },
    { id: 'clt3', nom: 'Charlotte III · prueba y regreso', desde: '2027-01-03', hasta: '2027-01-13',
      foco: 'Contrarreloj 5K del 7 ene (referencia 23:44 del Parkrun del 5 dic), referencia de bici 2 el 9 ene y preparación del regreso a Retalhuleu el 13 ene.' },
    { id: 'barrancas', nom: 'Puente y Reto Las Barrancas', desde: '2027-01-14', hasta: '2027-01-17',
      foco: '14–15 ene suaves y revisión mecánica, reto del 16 ene (55 km, 2.250 m D+) y recuperación el 17.' },
    { id: 'colegio', nom: 'Colegio · Candelaria, FTP y Panajachel', desde: '2027-01-18', hasta: '2027-02-08',
      foco: 'Rutina con colegio (correr 5:00–6:00, bici 18:30), prueba de Candelaria (23 ene), FTP (30 ene) y la travesía Tecpanpana (6 feb).' },
    { id: 'medio', nom: 'Medio Maratón de Cobán', desde: '2027-02-09', hasta: '2027-05-30',
      foco: 'En Retalhuleu, 16 semanas a pie (≈33 → 52 km/sem): una calidad el martes, medio el miércoles, largo el domingo de 10 a 18 km, 2 bicis y 2 fuerzas; prueba de 10K el 25 abr y carrera el 30 may.' }
  ];

  /* Objetivos por tema: todos los días del plan que cumplen el criterio. */
  var TEMAS = [
    { id: 'fondo-pie', nom: 'Resistencia a pie (10K · 15K · 21K)', desc: 'Tiradas largas, calidad a umbral y carreras de más de 8 km.',
      filtro: function (d) { return !d.pausa && (d.tipo === 'L' || d.tipo === 'Q' || d.tipo === 'T' || d.km >= 8); } },
    { id: 'montana', nom: 'Montaña y desnivel (Barrancas)', desc: 'Montaña dura, FTP, trail y bici larga de 90 min o más.',
      filtro: function (d) { return !d.pausa && (/^[MFTV]$/.test(d.tipo) || d.minBici >= 90); } },
    { id: 'fuerza', nom: 'Fuerza, V-taper y banda', desc: 'Todos los días con fuerza (A, B, K, U…) o V-taper.',
      filtro: function (d) { var c = comps(d); return !d.pausa && (c.indexOf('fuerza') >= 0 || c.indexOf('vt') >= 0); } },
    { id: 'espalda', nom: 'Espalda, equilibrio y prevención', desc: 'Prevención lumbar y equilibrio, para proteger espalda, cadera y tobillos.',
      filtro: function (d) { var c = comps(d); return !d.pausa && (c.indexOf('prev') >= 0 || c.indexOf('equi') >= 0); } },
    { id: 'pruebas', nom: 'Pruebas de referencia', desc: 'Pruebas de bici, 5K contrarreloj, FTP y ruta Candelaria para medir el avance.',
      filtro: function (d) { return !d.pausa && /referencia de bici|contrarreloj 5K|prueba de FTP|prueba de la ruta Candelaria/i.test(d.sesion || ''); } }
  ];

  var DEPORTES = { run: 'Correr', bici: 'Bici', fuerza: 'Fuerza', vt: 'V-taper', prev: 'Prevención', equi: 'Equilibrio', nat: 'Natación', evento: 'Evento' };
  var EVT = {};
  (P.EVENTOS || []).forEach(function (e) { EVT[e.id] = e; });

  function hoyISO() { var d = new Date(), m = d.getMonth() + 1, dd = d.getDate(); return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (dd < 10 ? '0' : '') + dd; }
  function planActivo() { var p = App.data.pref('calPlan', 'estructurado'); return P.PLANES[p] ? p : 'estructurado'; }
  function dias(plan) { return App.calExport.dias(P.PLANES[plan] ? plan : planActivo()); }
  function lunes(iso) { var f = DT.d(iso); return DT.iso(DT.addDays(f, -DT.dowMon0(f))); }
  function sumar(iso, n) { return DT.iso(DT.addDays(DT.d(iso), n)); }
  function nivelDe(plan) { return NIVELES.filter(function (n) { return n.id === plan; })[0] || NIVELES[0]; }
  function evento(id) { return EVT[id] || null; }
  function fam(d) { return d.pausa ? 'libre' : (App.icons && App.icons.TIPO_FAMILIA && App.icons.TIPO_FAMILIA[d.tipo]) || 'libre'; }
  function norm(s) { return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }

  function corta(iso) { var f = DT.d(iso); return DOW3[DT.dowMon0(f)] + ' ' + f.getUTCDate() + ' ' + MES3[f.getUTCMonth()]; }
  function larga(iso) { return F.fechaLarga ? F.fechaLarga(iso) : iso; }
  function mesNombre(ym) { var p = ym.split('-'); return MES[+p[1] - 1] + ' ' + p[0]; }
  function etiquetaSemana(lun) {
    var a = DT.d(lun), b = DT.d(sumar(lun, 6));
    return a.getUTCMonth() === b.getUTCMonth()
      ? 'Semana del ' + a.getUTCDate() + ' al ' + b.getUTCDate() + ' ' + MES3[b.getUTCMonth()]
      : 'Semana del ' + a.getUTCDate() + ' ' + MES3[a.getUTCMonth()] + ' al ' + b.getUTCDate() + ' ' + MES3[b.getUTCMonth()];
  }

  /* Qué trae un día: correr, bici, fuerza, V-taper, prevención, equilibrio, natación, evento. */
  function comps(d) {
    var s = d.sesion || '', out = [];
    if (d.km >= 1) out.push('run');
    if (d.minBici >= 20) out.push('bici');
    if (/fuerza [ABCGUKO]/i.test(s)) out.push('fuerza');
    if (d.vt) out.push('vt');
    if (/prevención lumbar/i.test(s)) out.push('prev');
    if (/equilibrio 10 min/i.test(s)) out.push('equi');
    if (d.nat) out.push('nat');
    if (d.evento) out.push('evento');
    return out;
  }

  function bloqueDe(iso) {
    for (var i = 0; i < BLOQUES.length; i++) if (iso >= BLOQUES[i].desde && iso <= BLOQUES[i].hasta) return BLOQUES[i];
    return null;
  }

  function stats(lista) {
    var s = { n: 0, km: 0, minBici: 0, q: 0, l: 0, eventos: 0, fuerza: 0, vt: 0, pausa: 0 };
    lista.forEach(function (d) {
      s.n++;
      if (d.pausa) { s.pausa++; return; }
      s.km += d.km || 0; s.minBici += d.minBici || 0;
      if (P.CALIDAD[d.tipo]) s.q++;
      else if (d.tipo === 'L') s.l++;
      if (d.evento) s.eventos++;
      var c = comps(d);
      if (c.indexOf('fuerza') >= 0) s.fuerza++;
      if (c.indexOf('vt') >= 0) s.vt++;
    });
    s.horasBici = s.minBici / 60;
    return s;
  }

  function porSemana(lista) {
    var map = {}, orden = [];
    lista.forEach(function (d) {
      var l = lunes(d.fecha);
      if (!map[l]) { map[l] = { lunes: l, dias: [] }; orden.push(l); }
      map[l].dias.push(d);
    });
    return orden.sort().map(function (l) { return map[l]; });
  }

  /* Búsqueda: texto + nivel + deportes (todos los marcados) + bloque + mes + tipo + desde hoy o todo el plan. */
  function buscar(f) {
    var lista = dias(f.plan), hoy = hoyISO(), q = norm(f.q).split(/\s+/).filter(Boolean);
    return lista.filter(function (d) {
      if (f.desde === 'hoy' && d.fecha < hoy) return false;
      if (f.bloque && f.bloque !== 'todos') { var b = bloqueDe(d.fecha); if (!b || b.id !== f.bloque) return false; }
      if (f.mes && f.mes !== 'todos' && d.fecha.slice(0, 7) !== f.mes) return false;
      if (f.tipo && f.tipo !== 'todos' && d.tipo !== f.tipo) return false;
      if (f.deportes && f.deportes.length) {
        var c = comps(d);
        if (!f.deportes.every(function (k) { return c.indexOf(k) >= 0; })) return false;
      }
      if (q.length) {
        var ev = d.evento ? EVT[d.evento] : null, b2 = bloqueDe(d.fecha);
        var hay = norm([d.sesion, (P.TIPOS[d.tipo] || {}).nom, ev && ev.nombre, ev && ev.lugar, d.recordatorio, corta(d.fecha), larga(d.fecha), b2 && b2.nom].join(' '));
        return q.every(function (w) { return hay.indexOf(w) >= 0; });
      }
      return true;
    });
  }

  /* ---------- PDF: alcance → días, semanas y resumen ---------- */
  function entre(lista, a, b) { return lista.filter(function (d) { return d.fecha >= a && d.fecha <= b; }); }

  /* Objetivos que se pueden exportar: eventos del plan (A/B principales, C otros) y temas. */
  function objetivos() {
    var ini = dias('estructurado')[0].fecha, fin = P.FIN_PLAN || '9999-12-31';
    var ev = (P.EVENTOS || []).filter(function (e) { return e.fecha >= ini && e.fecha <= fin; }).sort(function (a, b) { return a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0; });
    return {
      principales: ev.filter(function (e) { return e.prioridad === 'A' || e.prioridad === 'B'; }),
      otros: ev.filter(function (e) { return e.prioridad !== 'A' && e.prioridad !== 'B'; }),
      temas: TEMAS
    };
  }

  /* spec = { alcance: dia|semana|mes|bloque|nivel|objetivo, valor, plan, soloFuturos }.
     Devuelve los días del alcance con su resumen; no genera HTML (eso es de modules/pdfs.js). */
  function rango(spec) {
    var A = spec.alcance, v = spec.valor, hoy = hoyISO(), plan = P.PLANES[spec.plan] ? spec.plan : planActivo();
    if (A === 'nivel' && P.PLANES[v]) plan = v;
    var todos = dias(plan), lista = [], titulo = '', sub = '', extra = {};
    if (A === 'dia') {
      v = v || hoy; lista = todos.filter(function (d) { return d.fecha === v; });
      titulo = 'Entrenamiento del día'; sub = larga(v);
    } else if (A === 'semana') {
      var lun = lunes(v || hoy); v = lun; lista = entre(todos, lun, sumar(lun, 6));
      titulo = 'Entrenamiento de la semana'; sub = etiquetaSemana(lun) + ' de ' + DT.d(lun).getUTCFullYear();
    } else if (A === 'mes') {
      v = v || hoy.slice(0, 7); lista = todos.filter(function (d) { return d.fecha.slice(0, 7) === v; });
      titulo = 'Entrenamiento de ' + mesNombre(v); sub = 'Mes completo, semana por semana';
    } else if (A === 'bloque') {
      var b = BLOQUES.filter(function (x) { return x.id === v; })[0] || bloqueDe(hoy) || BLOQUES[0];
      v = b.id; lista = entre(todos, b.desde, b.hasta); extra.bloque = b;
      titulo = 'Bloque · ' + b.nom; sub = b.foco;
    } else if (A === 'nivel') {
      var n = nivelDe(plan); v = plan; lista = todos; extra.nivel = n;
      titulo = 'Plan ' + n.nom + ' completo'; sub = n.desc;
    } else if (A === 'objetivo') {
      if (String(v).indexOf('tema:') === 0) {
        var t = TEMAS.filter(function (x) { return 'tema:' + x.id === v; })[0] || TEMAS[0];
        v = 'tema:' + t.id; lista = todos.filter(t.filtro); extra.tema = t;
        titulo = 'Objetivo · ' + t.nom; sub = t.desc;
      } else {
        var id = String(v).replace('evento:', ''), e = EVT[id] || objetivos().principales[0];
        v = 'evento:' + e.id; extra.evento = e;
        var ini = sumar(e.fecha, -41);
        (P.EVENTOS || []).forEach(function (x) {   // la ventana empieza tras el objetivo A/B anterior
          if ((x.prioridad === 'A' || x.prioridad === 'B') && x.fecha < e.fecha && sumar(x.fecha, 1) > ini) ini = sumar(x.fecha, 1);
        });
        lista = entre(todos, ini, sumar(e.fecha, 1));
        titulo = 'Objetivo · ' + e.nombre; sub = larga(e.fecha) + (e.lugar ? ' · ' + e.lugar : '');
      }
    }
    if (spec.soloFuturos && A !== 'dia') lista = lista.filter(function (d) { return d.fecha >= hoy; });
    return { alcance: A, valor: v, plan: plan, nivel: nivelDe(plan), titulo: titulo, sub: sub, dias: lista, semanas: porSemana(lista), stats: stats(lista), extra: extra, generado: hoy };
  }

  /* Los tres niveles semana por semana (para el PDF «por nivel»). */
  function comparativo(desde) {
    var por = {}, orden = [];
    NIVELES.forEach(function (n) {
      porSemana(dias(n.id).filter(function (d) { return !desde || d.fecha >= desde; })).forEach(function (s) {
        if (!por[s.lunes]) { por[s.lunes] = { lunes: s.lunes }; orden.push(s.lunes); }
        por[s.lunes][n.id] = stats(s.dias);
      });
    });
    return orden.sort().map(function (l) { return por[l]; });
  }

  /* Rutinas (letras de plan.js RUTINAS) que aparecen en una lista de días: fuerza, prevención, equilibrio y V-taper. */
  function rutinasDe(lista) {
    var set = {};
    lista.forEach(function (d) {
      if (d.pausa) return;
      var s = d.sesion || '', re = /fuerza ([ABCGUKO])/ig, m;
      while ((m = re.exec(s))) set[m[1].toUpperCase()] = 1;
      if (/prevención lumbar/i.test(s)) set.P = 1;
      if (/equilibrio 10 min/i.test(s)) set.E = 1;
      if (d.vt) set[d.vt] = 1;
    });
    return Object.keys(set).sort().filter(function (k) { return P.RUTINAS[k]; }).map(function (k) { return { k: k, r: P.RUTINAS[k] }; });
  }

  App.entrenos = {
    D: null,
    MES: MES, MES3: MES3, DOW3: DOW3, NIVELES: NIVELES, BLOQUES: BLOQUES, TEMAS: TEMAS, DEPORTES: DEPORTES,
    hoyISO: hoyISO, planActivo: planActivo, dias: dias, lunes: lunes, sumar: sumar, nivelDe: nivelDe, evento: evento, fam: fam,
    norm: norm, corta: corta, larga: larga, mesNombre: mesNombre, etiquetaSemana: etiquetaSemana,
    comps: comps, bloqueDe: bloqueDe, stats: stats, porSemana: porSemana, buscar: buscar,
    objetivos: objetivos, rango: rango, comparativo: comparativo, rutinasDe: rutinasDe
  };
})(this);
