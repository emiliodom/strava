/* coaching.js — «Tu coach» en cada actividad de Sesión del día (v0.63.0: calidad bloqueada; v0.62.0 relato humano + audio natural por contenedor, calidad bloqueada, aventura flexible).
   Primero reúne TODAS las actividades del día por categoría (correr, caminar, bici,
   fuerza, otros), identifica la sesión principal frente a apoyos/desplazamientos/
   carga adicional y juzga el plan una sola vez a nivel de día; cada tarjeta hereda
   ese mismo veredicto y añade sólo lo propio de su actividad, sin contradecirse.
   Genera, sólo con los datos de las actividades y el plan escrito de ese día (si lo hay):
   el plan, lo que salió bien, lo que salió mal, qué mejorar y cómo habría sido la
   sesión seguida al pie de la letra. Reglas del marco (docs/framework.md): techo
   fácil 6:30/km, techo sub-umbral 5:20/km, pasarse = sobregasto de presupuesto (precio conocido, no castigo),
   recuperaciones al trote, primera repetición la más lenta. Si un dato no existe,
   ese punto no se inventa: se omite.
   Voz: Web Speech API del navegador (perfiles Martín/Lucía). No es Supertonic;
   la ruta de mejora está en docs/coaching.md. */
(function (global) {
  'use strict';
  var App = global.App, esc = App.esc, F = App.fmt;

  var TECHO_FACIL = 390;      // 6:30/km — techo, nunca objetivo
  var TECHO_SUBUMBRAL = 320;  // 5:20/km — sin permiso rutinario de 5:15
  var TECHO_LARGO = 400;      // 6:40/km en la tirada larga
  var FACIL_MEDIO = 420;      // 7:00/km, centro de 6:45–7:30 para estimar la versión estricta

  var COACHES = {
    martin: { id: 'martin', nom: 'Coach Martín', voz: 'voz masculina', pitch: 0.92 },
    lucia: { id: 'lucia', nom: 'Coach Lucía', voz: 'voz femenina', pitch: 1.05 }
  };
  function coachActual() {
    var id = App.data && App.data.pref ? App.data.pref('coach', 'lucia') : 'lucia';
    return COACHES[id] || COACHES.lucia;
  }

  /* ---------- avatar SVG (sin imágenes externas; cómodo de mirar) ---------- */
  function avatar(id) {
    var piel = id === 'martin' ? '#C68863' : '#EFC39E';
    var pelo = id === 'martin' ? '#3A2A20' : '#4A2E1F';
    var ropa = id === 'martin' ? '#B3401A' : '#2F6B4F';
    var peloLargo = id === 'lucia'
      ? "<path d='M34 58c-3-26 10-42 26-42s29 16 26 42c-1 14 2 26 6 34l-13 3c-3-9-4-17-4-25H45c0 8-1 16-4 25l-13-3c4-8 7-20 6-34z' fill='" + pelo + "'/>"
      : '';
    var barba = id === 'martin'
      ? "<path d='M44 66c2 12 8 18 16 18s14-6 16-18c-4 5-9 7-16 7s-12-2-16-7z' fill='" + pelo + "' opacity='.55'/>"
      : '';
    var diadema = id === 'lucia'
      ? "<path d='M38 44c4-13 12-19 22-19s18 6 22 19l-5 2c-3-9-9-14-17-14s-14 5-17 14z' fill='#B3401A'/>"
      : '';
    var peloCorto = id === 'martin'
      ? "<path d='M38 52c-1-17 9-27 22-27s23 10 22 27c-3-10-8-14-13-15-6 2-12 2-18 0-5 1-10 5-13 15z' fill='" + pelo + "'/>"
      : '';
    return "<svg class='coach-avatar' viewBox='0 0 120 120' role='img' aria-label='" + esc(COACHES[id].nom) + "'>" +
      "<circle cx='60' cy='60' r='56' fill='var(--sup2)'/>" +
      "<circle class='coach-aro' cx='60' cy='60' r='56' fill='none' stroke='var(--ascua)' stroke-width='2'/>" +
      "<g class='coach-cuerpo'>" + peloLargo +
      "<path d='M22 112c3-17 17-25 38-25s35 8 38 25z' fill='" + ropa + "'/>" +
      "<path d='M50 88h20l-3 10H53z' fill='" + ropa + "' opacity='.75'/>" +
      "<rect x='53' y='74' width='14' height='16' rx='6' fill='" + piel + "'/>" +
      "<circle cx='39' cy='56' r='5' fill='" + piel + "'/><circle cx='81' cy='56' r='5' fill='" + piel + "'/>" +
      "<ellipse cx='60' cy='56' rx='22' ry='25' fill='" + piel + "'/>" +
      peloCorto + diadema + barba +
      "<g class='coach-ojos' fill='#2A2019'><circle cx='51' cy='56' r='2.6'/><circle cx='69' cy='56' r='2.6'/></g>" +
      "<path d='M45 49c2-1.6 5-1.6 8 0M67 49c3-1.6 6-1.6 8 0' stroke='#2A2019' stroke-width='2' fill='none' stroke-linecap='round'/>" +
      "<path d='M60 58v6c0 2-2 3-4 3' stroke='#00000033' stroke-width='2' fill='none' stroke-linecap='round'/>" +
      "<circle cx='45' cy='66' r='4' fill='#E07A4F' opacity='.45'/><circle cx='75' cy='66' r='4' fill='#E07A4F' opacity='.45'/>" +
      "<path class='coach-boca' d='M51 71c3 4 6 6 9 6s6-2 9-6c-3 1-6 1.5-9 1.5S54 72 51 71z' fill='#7A3B2E'/>" +
      '</g></svg>';
  }

  /* ---------- utilidades ---------- */
  function ritmo(segKm) { return segKm ? F.pace(segKm) + '/km' : '—'; }
  function dur(min) { return F.hms(Math.round(min * 60), min >= 60); }
  function pctTxt(x) { return (x > 0 ? '+' : '') + F.num(x, 0) + ' %'; }
  function esRun(a) { return a.grupo === 'running'; }
  function esBici(a) { return a.grupo === 'ruta' || a.grupo === 'mtb'; }
  function addDias(iso, n) {
    var d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n);
    var m = d.getMonth() + 1, dd = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (dd < 10 ? '0' : '') + dd;
  }

  /* Plan escrito del día (plan activo del calendario). null si ese día no hay plan. */
  var cacheDias = {};
  function planDe(iso) {
    if (!App.calExport || !App.calExport.dias) return null;
    var pid = App.data.pref('calPlan', 'estructurado');
    if (!cacheDias[pid]) {
      cacheDias[pid] = {};
      App.calExport.dias(pid).forEach(function (d) { cacheDias[pid][d.fecha] = d; });
    }
    return cacheDias[pid][iso] || null;
  }

  /* ---------- lectura del texto del plan (texto libre: se parsea con red de seguridad) ---------- */
  function paceASeg(m, s) { return (+m) * 60 + (+s); }
  function parsePlan(sesion) {
    var t = String(sesion || ''), out = {};
    var reps = /(\d+)\s*[×x]\s*(\d+(?:[.,]\d+)?)\s*min/i.exec(t);
    if (reps) { out.reps = +reps[1]; out.repMin = parseFloat(reps[2].replace(',', '.')); }
    var rango = /(\d):(\d{2})\s*[–—-]\s*(\d):(\d{2})\s*\/km/.exec(t);
    if (rango) { out.paceMin = paceASeg(rango[1], rango[2]); out.paceMax = paceASeg(rango[3], rango[4]); }
    else {
      var unico = /a\s+(\d):(\d{2})\s*\/km/.exec(t);
      if (unico) { out.paceMin = out.paceMax = paceASeg(unico[1], unico[2]); }
    }
    var techo = /techo\s*(?:de\s*)?(\d):(\d{2})/i.exec(t);
    if (techo) out.techo = paceASeg(techo[1], techo[2]);
    var rec = /con\s+(\d+(?:[.,]\d+)?)\s*min(?:utos)?\s+(?:de\s+)?(?:trote|suave|recuperaci)/i.exec(t);
    if (rec) out.recMin = parseFloat(rec[1].replace(',', '.'));
    var cal = /(\d+)\s*min(?:utos)?\s+(?:fácil|facil|suave|de calentamiento)/i.exec(t);
    if (cal) out.calMin = +cal[1];
    var hora = /(?:sal(?:ir)?\s+a\s+las|a\s+las)\s+(\d{1,2}):(\d{2})/i.exec(t);
    if (hora) out.hora = +hora[1] + (+hora[2]) / 60;
    return out;
  }

  /* Splits enteros (km completos) en s/km + FC, sin el parcial final corto. */
  function splitsEnteros(a) {
    var sp = (a.splits || []).filter(function (s) { return s && s[0]; }), out = [];
    for (var i = 0; i < sp.length; i++) {
      var dist = i < sp.length - 1 ? 1 : Math.max(a.km - (sp.length - 1), 0.01);
      if (dist >= 0.6) out.push({ spk: sp[i][0] / dist, hr: sp[i][1] || null });
    }
    return out;
  }
  function zonaFC(f, hr) {
    if (!f || !f.disponible || !hr) return null;
    return hr < f.lim.l1 ? 'Z1' : hr < f.lim.l2 ? 'Z2' : 'Z3';
  }


  /* ---------- el día completo: categorías, roles, carga e interacciones ---------- */
  function categoria(a) {
    var dep = String(a.deporte || ''), nom = String(a.nombre || '');
    if (esRun(a)) return 'correr';
    if (esBici(a)) return 'bici';
    if (a.grupo === 'fuerza' || /weight|workout|fuerza/i.test(dep)) return 'fuerza';
    if (/walk|hike|camin/i.test(dep) || /\bwalk\b|caminata|paseo/i.test(nom)) return 'caminar';
    if (a.grupo === 'nado' || /swim|nado/i.test(dep)) return 'nado';
    return 'otros';
  }
  var CAT_NOM = { correr: 'correr', caminar: 'caminar', bici: 'bici', fuerza: 'fuerza', nado: 'nado', otros: 'otros' };
  function horaTxt(a) {
    var h = Math.floor(a.hora || 0), m = Math.round(((a.hora || 0) - h) * 60);
    if (m === 60) { h++; m = 0; }
    return h + ':' + (m < 10 ? '0' : '') + m;
  }
  function esDura(a, f) {
    var z = zonaFC(f, a.hr), cat = categoria(a);
    if (z === 'Z3') return true;
    if (a.re != null && a.re >= 45) return true;
    if (cat === 'correr' && a.paceSpk && a.paceSpk < TECHO_FACIL && a.km >= 3) return true;
    if (cat === 'bici' && a.min >= 120) return true;
    if (cat === 'fuerza' && a.min >= 45) return true;
    return false;
  }
  function esSuave(a, f) {
    var z = zonaFC(f, a.hr), cat = categoria(a);
    if (esDura(a, f)) return false;
    if (cat === 'caminar') return !z || z === 'Z1';
    if (z) return z === 'Z1';
    if (cat === 'correr') return !a.paceSpk || a.paceSpk >= TECHO_FACIL;
    return (a.re == null || a.re < 25) && a.min < 90;
  }

  /* ---------- Framework A: coach pone precio, yo elijo reto (v0.59.0) ---------- */
  var PRECIOS = { firma:1, calidad:1, largo:1, aventuraGrande:1, aventuraMedia:0.5,
    fuerzaPesada:0, fuerzaProgramada:0, biciBase:0, complicacionMenor:0.5, facil:0, protector:0 }; // v2: bici Z1-Z2 base y fuerza programada no gastan ficha; la complicación sí
  var BANDERAS_MEDICAS = ['dolor-zancada','dolor-agudo','fiebre','enfermedad-sistemica','mareo','dolor-pecho','falta-de-aire'];
  var BANDERAS_DURAS = BANDERAS_MEDICAS;   // sólo éstas cancelan; fatiga/sueño/agujetas informan, no negocian
  /* Calidad bloqueada (v0.63.0): calidad y largo obligatorios, no comprables ni
     desplazables. Las fichas sólo presupuestan aventura/extras flexibles.
     Fuerza 2× protegida, fuera de presupuesto y fuera de la ventana de 48 h. */
  function sueloCalidad(gastos) {
    var g = gastos || [], tiene = function (r) { return g.some(function (x) { return (x.reto || x) === r; }); };
    var calidad = tiene('firma') || tiene('calidad'), largo = tiene('largo');
    return { calidad: calidad, largo: largo, cumple: calidad && largo,
      veredicto: calidad && largo ? 'Calidad bloqueada y largo hechos; lo flexible (aventura/extras) se presupuesta aparte.'
        : 'Falta ' + (!calidad && !largo ? 'calidad bloqueada y largo' : !calidad ? 'la calidad bloqueada' : 'el largo') + ': queda no hecho, sin recuperación ni sustitución por aventura.' };
  }
  function precioDesplazarCalidad() {
    return { fichas: null, permitido: false, motivo: 'La calidad bloqueada no se desplaza a ningún precio: se hace en su fecha, o queda no hecha / cancelada médica sin reprogramar.' };
  }
  function tipoDiaMarco(dia, eleccion) {
    if (dia && (dia.bloqueada || dia.tipoDia)) return dia.tipoDia || 'entrenamiento';   // el registro manda: aventura no reetiqueta un día de calidad
    if (eleccion && /^(entrenamiento|aventura|mantenimiento)$/.test(eleccion)) return eleccion;
    var ses = (dia && dia.sesion) || '';
    if (/aventura|lodestone|explor|canal trail|cementerio/i.test(ses)) return 'aventura';
    if (!dia || /^(R|D)$/.test(dia.tipo || '') || /racha mínima|protector|viaje|vuelo/i.test(ses)) return 'mantenimiento';
    return 'entrenamiento';
  }
  function precioReto(reto, cuerpo, deseo, banderas) {
    banderas = banderas || [];
    var medica = banderas.some(function (b) { return BANDERAS_MEDICAS.indexOf(b) >= 0; });
    if (reto === 'firma' || reto === 'calidad' || reto === 'largo') {
      if (medica)   // rojo sin bandera médica estrecha NO cancela: el semáforo sólo informa
        return { fichas: null, permitido: false, bloqueada: true, estado: 'cancelada-medica',
          motivo: 'Bandera médica estrecha: se cancela la ejecución, no se reprograma ni se apila.' };
      return { fichas: 1, permitido: true, bloqueada: true, estado: 'obligatoria',
        motivo: 'Obligatoria tal cual en su fecha: el color del día no la recorta, no la mueve y no le añade repeticiones.' };
    }
    if (medica || cuerpo === 'rojo')
      return { fichas: null, permitido: false, estado: 'cancelada-medica', motivo: 'Bandera médica estrecha: hoy mínimo caminando si no duele; la racha se protege sin intensidad.' };
    var base = PRECIOS[reto] != null ? PRECIOS[reto] : 0.5, extra = 0, motivos = [];
    if (banderas.indexOf('sobregasto-ayer') >= 0) { extra += 0.5; motivos.push('sobregasto ayer (+0,5 de lo flexible)'); }
    return { fichas: base + extra, permitido: true, estado: 'flexible',
      motivo: motivos.length ? motivos.join('; ') : 'Flexible: se compensa sólo con menos aventura/extras futuros, nunca con la calidad bloqueada.' };
  }
  function presupuestoSemana(gastos) {
    var total = (gastos || []).reduce(function (s, g) { return s + (typeof g === 'number' ? g : (g.fichas || 0)); }, 0);
    return { fichasSemana: 3, gastado: total, saldo: 3 - total,
      veredicto: total <= 3 ? 'Dentro de presupuesto: elegiste y pagaste.' :
        'Sobregasto flexible de ' + F.num(total - 3, 1) + ' fichas: se compensa sólo con menos aventura/extras futuros. La calidad bloqueada y el largo no se tocan.' };
  }
  function firmaRepetible(reps, techo) {
    techo = techo || TECHO_SUBUMBRAL;
    if (!reps || reps.length < 2) return { estado: 'sin-datos', progresa: false, motivo: 'Sin reps medidas no invento ritmo de repetición ni lactato.' };
    var primera = reps[0], ultima = reps[reps.length - 1];
    var parejas = ultima <= primera + 3, techoOk = reps.every(function (r) { return r >= techo; });
    if (!techoOk) return { estado: 'sobregasto', progresa: false, motivo: 'Bajo el techo: pasarse no suma; la próxima cuenta si sale entera y pareja.' };
    if (!parejas) return { estado: 'apagada', progresa: false, motivo: 'Última rep más lenta que la primera +3 s/km: no cuenta para progresar.' };
    return { estado: 'repetible', progresa: true, motivo: 'Pareja y bajo techo: cuenta. Progresión 3→4→5 tras 2–3 repetibles; verde no compra rep extra.' };
  }
  function versionesDia(dia) {
    if (dia && /^(Q|H|S|T)$/.test(dia.tipo || '') && !dia.bloqueada) return { obligatoria: 'Calidad gobernada por el framework v2 (registro bloqueado hasta el 14 mar; después, dosis del martes en ajuste.js): tal cual, sin versión B/C. Sólo una bandera médica estrecha cancela la ejecución, sin reprogramar.' };
    if (dia && dia.bloqueada) return { obligatoria: '🔒 Sesión bloqueada tal cual: sin recorte, sin repetición extra, sin mover. Sólo una bandera médica estrecha cancela la ejecución, sin reprogramar.' };
    var t = tipoDiaMarco(dia);
    if (t === 'aventura') return { A:'Ruta completa elegida, seguridad sin drops y reserva al volver (1 ficha si grande).',
      B:'Ruta corta o con bailout TRAX/Uber (0,5 ficha).', C:'Racha mínima y guardar la bici (0 fichas).' };
    if (t === 'mantenimiento') return { A:'Racha fácil completa 1,6–2,5 km, techo 6:30 (0 fichas).',
      B:'Racha corta fácil (0 fichas).', C:'Mínimo caminando de la racha (la racha sigue; sólo una bandera médica estrecha cancela la intensidad).' };
    return { A:'Sesión completa como escrita, bajo techos.',
      B:'Flexible más corta sin romper techos (sólo días no bloqueados).', C:'Fácil/racha mínima en día flexible.' };
  }


  var METAS = {
    correr: ['resistencia','trail Retalhuleu','velocidad'],
    bici: ['escalada','equilibrio MTB/piedras sin saltos','resistencia century']
  };
  function escalonCentury(kmActual, respuesta48h) {
    var escalones=[50,60,70,85,100];
    if (respuesta48h==='rojo') return { km: kmActual, motivo:'Respuesta roja: repetir escalón, no subir.' };
    var sig=escalones.filter(function(x){return x>kmActual;})[0]||100;
    return { km: sig, motivo:'Próximo checkpoint '+sig+' km: comida 60 g/h, bailout escrito, decidir con datos no con aburrimiento.' };
  }
  function escalonTecnico(nivel) {
    var pasos=['equilibrio lento mirada lejos','piedra baja rodable a paso caminar','enlazar 3-5 obstáculos sin pie'];
    return { paso: pasos[Math.min(nivel||0,2)], regla:'Sin drops ni saltos; caminar la piedra es ejecución correcta.' };
  }


  /* Coach recalibrado v0.64.0: precio proporcional, no binario.
     puntos = (minutos de exceso sobre el plan + minutos bajo el techo ponderados
     por la brecha de intensidad) × cercanía a la próxima calidad bloqueada.
     Suelo de irrelevancia: <4 puntos = leve, se anota y no se cobra. La intención
     no se afirma: sin input elegido/deriva el copy es neutro. Una sola mención
     de precio en todo el relato (la sección Precio). */
  function precioDesviacion(o) {
    o = o || {};
    var techo = o.techo || TECHO_FACIL;
    var planMin = o.planMin != null ? o.planMin : (o.planKm ? o.planKm * FACIL_MEDIO / 60 : null);
    var realMin = o.realMin || 0;
    var excesoMin = planMin != null ? Math.max(0, realMin - planMin) : 0;
    var minBajo = 0, brecha = 0;
    if (o.splits && o.splits.length) {
      o.splits.forEach(function (spk) {
        if (spk && spk < techo) { minBajo += (techo - spk) / techo * (spk / 60); brecha = Math.max(brecha, (techo - spk) / 70); }
      });
    } else if (o.paceSpk && o.paceSpk < techo) {
      minBajo = realMin * (techo - o.paceSpk) / techo;
      brecha = (techo - o.paceSpk) / 70;
    }
    brecha = Math.min(1.5, brecha);
    var h = o.horasCalidad;
    var cercania = h == null ? 0.5 : h < 24 ? 3 : h < 48 ? 2 : h < 72 ? 1 : 0.5;
    var puntos = (excesoMin * 0.5 + minBajo * Math.max(brecha, minBajo ? 0.3 : 0)) * cercania;
    // Un sobregasto de volumen grande cuenta aunque el ritmo sea fácil.
    if (excesoMin >= 30) puntos = Math.max(puntos, excesoMin * 0.5 * Math.max(cercania, 1));
    var nivel = puntos < 4 ? 'leve' : puntos < 11 ? 'moderado' : 'alto';
    var fichas = nivel === 'leve' ? 0 : nivel === 'moderado' ? 0.5 : 1;
    var texto;
    if (nivel === 'leve') texto = 'Precio: leve, sin fichas ni compensación. Queda anotado; mañana lo escrito.';
    else if (o.intencion === 'elegida') texto = 'Precio: ' + nivel + ' y elegido (' + F.num(fichas, 1) + ' ficha flexible). La compensación sale de aventura/extras futuros; la calidad bloqueada y el largo no se tocan.';
    else if (o.intencion === 'deriva') texto = 'Precio: ' + nivel + ' por deriva (' + F.num(fichas, 1) + ' ficha flexible). Mañana lo escrito sin extra; la calidad bloqueada no se toca.';
    else texto = 'Precio: ' + nivel + ' (' + F.num(fichas, 1) + ' ficha flexible si fue elegido; si fue deriva, mañana lo escrito sin extra). La calidad bloqueada y el largo no se tocan.';
    return { nivel: nivel, puntos: Math.round(puntos * 10) / 10, excesoMin: Math.round(excesoMin * 10) / 10,
      minBajoTecho: Math.round(minBajo * 10) / 10, brecha: Math.round(brecha * 100) / 100,
      cercania: cercania, fichas: fichas, texto: texto, hayDesviacion: excesoMin > 2 || minBajo > 0.5 };
  }
  function proximaBloqueada(iso) {
    for (var i = 1; i <= 7; i++) {
      var d = planDe(addDias(iso, i));
      if (d && d.bloqueada) return { fecha: d.fecha, horas: i * 24 };
    }
    return null;
  }
  function patronFacilRapido(a, D) {
    var desde = addDias(a.fechaISO, -12);
    return (D.acts || []).filter(function (x) {
      return x.fechaISO >= desde && x.fechaISO < a.fechaISO && !x.anomalia && esRun(x) && x.km >= 3 && x.paceSpk && x.paceSpk < TECHO_FACIL;
    }).length;
  }

  function contextoDia(a, D, f, dia) {
    var acts = D.acts.filter(function (x) { return x.fechaISO === a.fechaISO && !x.anomalia; })
      .slice().sort(function (x, y) { return (x.hora || 0) - (y.hora || 0); });
    if (!acts.some(function (x) { return x.id === a.id; }) && !a.anomalia) acts.push(a);
    var cats = {}, totMin = 0, totRe = 0, conRe = 0, sinFC = 0;
    acts.forEach(function (x) {
      var c = categoria(x);
      cats[c] = cats[c] || { n: 0, km: 0, min: 0, re: 0 };
      cats[c].n++; cats[c].km += x.km || 0; cats[c].min += x.min || 0; cats[c].re += x.re || 0;
      totMin += x.min || 0; if (x.re != null) { totRe += x.re; conRe++; } if (!x.hr) sinFC++;
    });
    var tipo = dia ? dia.tipo : null;
    var catPrincipal = null;
    if (/^(Q|H|S|L|R|E|D|C|T)$/.test(tipo || '')) catPrincipal = 'correr';
    else if (tipo === 'B') catPrincipal = 'bici';
    else if (tipo === 'F') catPrincipal = 'fuerza';
    if (catPrincipal && !cats[catPrincipal]) catPrincipal = null; // plan no hecho: manda lo real
    if (!catPrincipal && acts.length) {
      var mejor = acts.slice().sort(function (x, y) {
        return ((y.re || 0) + y.min) - ((x.re || 0) + x.min);
      })[0];
      catPrincipal = categoria(mejor);
    }
    var principal = acts.filter(function (x) { return categoria(x) === catPrincipal; })
      .sort(function (x, y) { return (y.km || 0) - (x.km || 0) || y.min - x.min; })[0] || null;
    var fuerzaPlan = !!(dia && /fuerza|lumbar|core/i.test(dia.sesion || ''));
    var roles = {};
    acts.forEach(function (x) {
      var c = categoria(x), rol;
      if (principal && x.id === principal.id) rol = 'principal';
      else if (c === catPrincipal && (c === 'correr' || c === 'bici')) rol = 'parte';
      else if (c === 'fuerza' && fuerzaPlan) rol = 'componente';
      else if (c === 'bici' && dia && dia.minBici >= 20) rol = 'componente';
      else if (c === 'caminar' && dia && dia.caminar >= 1) rol = 'componente';
      else if (esDura(x, f)) rol = 'carga';
      else if (c === 'caminar' && ((x.ms && x.ms * 3.6 < 3.2) || /lunch|afternoon|airport|aeropuerto/i.test(x.nombre || ''))) rol = 'desplazamiento';
      else rol = 'apoyo';
      roles[x.id] = rol;
    });
    var calidad = /^(Q|H|S)$/.test(tipo || '');
    var inter = [], deudaDia = [];
    acts.forEach(function (x) {
      if (!principal || x.id === principal.id) return;
      var antes = (x.hora || 0) < (principal.hora || 0), rol = roles[x.id], c = categoria(x);
      if (rol === 'carga' && antes && calidad)
        inter.push('Ojo con el orden: ' + CAT_NOM[c] + ' dura (' + F.num(x.min, 0) + ' min, ' + horaTxt(x) + ') antes de la calidad de las ' + horaTxt(principal) + ' — la calidad se hace con piernas frescas o se convierte en supervivencia.');
      else if (rol === 'carga' && antes)
        inter.push(CAT_NOM[c].charAt(0).toUpperCase() + CAT_NOM[c].slice(1) + ' dura antes de la sesión principal (' + horaTxt(x) + ' → ' + horaTxt(principal) + '): cuenta en la carga del día, no es un extra gratis.');
      else if (rol === 'carga' && !antes && calidad)
        inter.push('Carga adicional después de la calidad (' + CAT_NOM[c] + ', ' + F.num(x.min, 0) + ' min): la recuperación de la calidad empieza al terminar, no después de otra sesión dura.');
      else if (c === 'fuerza' && antes && calidad && (principal.hora - x.hora) < 6)
        inter.push('Fuerza a menos de 6 h de la calidad: si fue pierna pesada, compite con las series; tren superior/core, sin problema.');
      else if (c === 'caminar' && !antes && esSuave(x, f))
        inter.push('La caminata posterior suave es descarga, no sobregasto: suma movimiento sin impacto y no se descuenta de nada.');
    });
    var resumen = acts.length > 1
      ? 'Día completo (' + acts.length + ' actividades): ' + Object.keys(cats).map(function (c) {
          var v = cats[c];
          return CAT_NOM[c] + ' ' + (v.km >= 0.3 ? F.num(v.km, 1) + ' km · ' : '') + F.num(v.min, 0) + ' min' + (v.n > 1 ? ' en ' + v.n + ' salidas' : '');
        }).join(' + ') + '. Total ' + F.num(totMin, 0) + ' min en movimiento' +
        (conRe ? ', esfuerzo relativo sumado ' + F.num(totRe, 0) + (conRe < acts.length ? ' (parcial: alguna actividad no lo trae)' : '') : '') +
        '. La sesión principal es ' + (principal ? CAT_NOM[categoria(principal)] + ' de las ' + horaTxt(principal) : '—') +
        '; lo demás se juzga como apoyo, desplazamiento o carga adicional, no como si cada actividad tuviera que cumplir el plan entero.'
      : null;
    /* cumplimiento del plan: una sola vez, a nivel de día */
    var kmRun = cats.correr ? cats.correr.km : 0, minBici = cats.bici ? cats.bici.min : 0;
    var rangoKm = dia && /(\d+(?:[.,]\d+)?)\s*[–—-]\s*(\d+(?:[.,]\d+)?)\s*km/.exec(dia.sesion || '');
    var kmMaxPlan = rangoKm ? parseFloat(rangoKm[2].replace(',', '.')) : (dia ? dia.km : 0);
    var excesoRun = dia && dia.km >= 1 && kmRun > Math.max(kmMaxPlan * 1.25, kmMaxPlan + 1);
    var cortoRun = dia && dia.km >= 2 && catPrincipal === 'correr' && kmRun > 0 && kmRun < dia.km * 0.6;
    var sinPrincipal = !!(dia && /^(Q|H|S|L|R|E|D|C|T|B|F)$/.test(tipo || '') && !cats[tipo === 'B' ? 'bici' : tipo === 'F' ? 'fuerza' : 'correr']);
    var extraDuro = acts.some(function (x) { return roles[x.id] === 'carga'; });
    if (extraDuro && calidad) deudaDia.push('Precio: carga dura extra en día de calidad; se compensa bajando el próximo extra flexible y protegiendo las 48 h, sin tocar la calidad bloqueada.');
    var veredictoDia = null;
    if (acts.length > 1) {
      if (sinPrincipal) veredictoDia = 'Día de movimiento sin la sesión principal escrita: lo hecho suma, pero el plan de hoy no se cumplió y no se recupera mañana.';
      else if (excesoRun) veredictoDia = 'Día con más carrera de la escrita (' + F.num(kmRun, 1) + ' km): el precio se lee en minutos e intensidad, no en el porcentaje sobre una base pequeña.';
      else if (cortoRun) veredictoDia = 'Día corto frente al plan (' + F.num(kmRun, 1) + ' km de carrera): si fue señal del cuerpo, bien; la dosis no se persigue mañana.';
      else if (extraDuro && calidad) veredictoDia = 'Calidad hecha, pero el día llevó carga dura extra: el conjunto cansa más de lo que el plan pedía.';
      else if (extraDuro) veredictoDia = 'Día completo con una segunda carga dura: válido si era buscado, y mañana toca suave de verdad.';
      else if (dia) veredictoDia = 'Día bien compuesto: la sesión principal cumplió su papel y lo demás fue apoyo suave, sin competir con ella.';
      else veredictoDia = 'Día de varias piezas suaves que se complementan: movimiento acumulado sin una sesión que lo domine todo.';
    }
    return { acts: acts, cats: cats, totMin: totMin, totRe: totRe, conRe: conRe, sinFC: sinFC,
      principal: principal, catPrincipal: catPrincipal, roles: roles, rol: roles[a.id] || 'principal',
      resumen: resumen, inter: inter, deudaDia: deudaDia, veredictoDia: veredictoDia,
      excesoRun: excesoRun, cortoRun: cortoRun, sinPrincipal: sinPrincipal, kmRun: kmRun, minBici: minBici };
  }
  function catsRun(ctx) { return ctx.cats.correr && ctx.cats.correr.n > 0; }
  var ROL_TXT = { principal: 'sesión principal del día', parte: 'parte de la sesión principal (misma categoría, se suma)',
    componente: 'componente escrito en el plan', apoyo: 'apoyo suave (no compite con la principal)',
    desplazamiento: 'desplazamiento / vida diaria suave', carga: 'carga adicional dura (cuenta en el total)' };

  /* ---------- generación del análisis ---------- */
  function analizar(a, D, f, opts) {
    var dia = planDe(a.fechaISO);
    var tipo = dia ? dia.tipo : null;
    var tipoNom = dia && App.plan && App.plan.TIPOS[dia.tipo] ? App.plan.TIPOS[dia.tipo].nom : null;
    var pp = parsePlan(dia && dia.sesion);
    var bien = [], mal = [], mejorar = [], deuda = [];
    var delDia = D.acts.filter(function (x) { return x.fechaISO === a.fechaISO && !x.anomalia; });
    var kmRunDia = delDia.filter(esRun).reduce(function (s, x) { return s + x.km; }, 0);
    var minBiciDia = delDia.filter(esBici).reduce(function (s, x) { return s + x.min; }, 0);
    var ayer = D.acts.filter(function (x) { return x.fechaISO === addDias(a.fechaISO, -1) && !x.anomalia; });
    var cargaAyer = ayer.reduce(function (s, x) { return s + (x.re || 0); }, 0);
    var manana = planDe(addDias(a.fechaISO, 1));
    var pausas = a.elapsed - a.min;
    var sp = esRun(a) ? splitsEnteros(a) : [];
    var mitad = Math.floor(sp.length / 2);
    var media = function (arr) { return arr.length ? arr.reduce(function (s, x) { return s + x; }, 0) / arr.length : null; };
    var p1 = mitad ? media(sp.slice(0, mitad).map(function (x) { return x.spk; })) : null;
    var p2 = mitad ? media(sp.slice(mitad).map(function (x) { return x.spk; })) : null;
    var mejorKm = sp.length ? Math.min.apply(null, sp.map(function (x) { return x.spk; })) : null;
    var zfc = zonaFC(f, a.hr);
    var racha = /Day\s+(\d+)\s*\/\s*365/i.exec(a.nombre || '');
    var semaforo = App.hoy && App.hoy.semaforoDe ? App.hoy.semaforoDe(a.fechaISO) : null;
    var ctx = contextoDia(a, D, f, dia);
    var esPrincipal = ctx.rol === 'principal', multi = ctx.acts.length > 1;
    var intencion = (opts && opts.intencion) || null;
    if (!intencion && App.data && App.data.pref) {
      var mapaInt = App.data.pref('coachIntencion', {}) || {};
      if (mapaInt[a.fechaISO] === 'elegida' || mapaInt[a.fechaISO] === 'deriva') intencion = mapaInt[a.fechaISO];
    }
    var proxBloq = proximaBloqueada(a.fechaISO);
    var minRunDia = delDia.filter(esRun).reduce(function (sum, x) { return sum + x.min; }, 0);
    var precioInfo = (esRun(a) && dia && dia.km >= 1 && /^(R|E|D|L)$/.test(tipo || ''))
      ? precioDesviacion({ planKm: dia.km, realKm: kmRunDia, realMin: minRunDia, paceSpk: a.paceSpk,
          techo: tipo === 'L' ? TECHO_LARGO : TECHO_FACIL,
          splits: sp.map(function (x) { return x.spk; }),
          horasCalidad: proxBloq ? proxBloq.horas : null, intencion: intencion })
      : null;
    var ponerPrecio = function (texto) { if (texto && !deuda.length) deuda.push(texto); };
    var fzPlan = dia && ((dia.fuerzaPM && 'A') || (dia.fuerzaB && 'B') || ((/fuerza ([ABCGUKO])/i.exec(dia.sesion || '') || [])[1] || '').toUpperCase() || null);
    var fuerzaHecha = delDia.some(function (x) { return categoria(x) === 'fuerza' && x.min >= 12; });
    var fuerzaFaltante = (fzPlan && !fuerzaHecha && esPrincipal) ? fzPlan : null;
    var patron = esRun(a) ? patronFacilRapido(a, D) : 0;

    if (a.anomalia) {
      return {
        dia: dia, tipoNom: tipoNom, pp: pp, anomalia: true,
        veredicto: 'Esta actividad trae datos inconsistentes: no la juzgo como entrenamiento.',
        bien: ['Queda fuera de las estadísticas, así que no contamina tus medias ni tu carga.'],
        mal: ['Lo registrado no es fiable (' + a.anomalia + '), así que ritmo, distancia o FC pueden mentir.'],
        mejorar: ['Espera a que el GPS fije señal antes de arrancar (30 s quieto) o graba con el reloj en vez del móvil.',
          'Si la sesión fue real, anota en el nombre qué hiciste: la bitácora vale más que un número roto.'],
        presupuesto: [], deuda: []
      };
    }

    /* ----- correr ----- */
    if (esRun(a)) {
      var facil = tipo === 'R' || tipo === 'E' || tipo === 'D';
      var calidad = tipo === 'Q' || tipo === 'H' || tipo === 'S';
      var largo = tipo === 'L';
      var techoDia = pp.techo || (facil ? TECHO_FACIL : largo ? TECHO_LARGO : tipo === 'Q' ? TECHO_SUBUMBRAL : null);

      if (racha) bien.push('Día ' + racha[1] + ' de la racha: saliste, que es lo que protege todo lo demás.');
      if (esPrincipal && dia && dia.km >= 1 && kmRunDia >= dia.km * 0.9 && kmRunDia <= dia.km * 1.15)
        bien.push('Volumen clavado: ' + F.num(kmRunDia, 1) + ' km del día frente a ' + F.num(dia.km, 1) + ' km previstos.');
      if (esPrincipal && dia && dia.km >= 1 && kmRunDia > dia.km * 1.15 && precioInfo && precioInfo.nivel === 'leve') {
        bien.push('Salieron ' + F.num(kmRunDia, 1) + ' km en ' + F.num(minRunDia, 0) + ' min frente a ' + F.num(dia.km, 1) +
          ' km escritos: en tiempo es casi la misma sesión, así que el porcentaje sobre una base pequeña no manda.');
      } else if (esPrincipal && ctx.excesoRun) {
        mal.push('Hubo más volumen del escrito: ' + F.num(kmRunDia, 1) + ' km frente a ' + F.num(dia.km, 1) +
          ' km previstos (' + pctTxt(100 * (kmRunDia - dia.km) / dia.km) + ', ' + F.num(minRunDia, 0) + ' min en movimiento).' +
          (calidad ? ' En un día de calidad eso mezcla dos sesiones en una.' : ''));
        if (precioInfo) ponerPrecio(precioInfo.texto);
        mejorar.push('Pon un techo de volumen antes de salir: el plan dice ' + F.num(dia.km, 1) + ' km y ahí se acaba, aunque te sientas bien.');
      } else if (esPrincipal && ctx.cortoRun) {
        mal.push('Te quedaste corto: ' + F.num(kmRunDia, 1) + ' km de los ' + F.num(dia.km, 1) + ' km previstos. Si fue por una señal del cuerpo, bien hecho; si fue por el reloj, la sesión no dio su dosis.');
        mejorar.push('Si acortas por molestia, anótalo en el nombre de la actividad: dentro de dos semanas ese dato vale oro.');
      }

      if (facil && a.paceSpk) {
        if (a.paceSpk < TECHO_FACIL) {
          mal.push('El ritmo medio fue ' + ritmo(a.paceSpk) + ', más rápido que el techo de recuperación de 6:30/km. No es contradicción: la E de Daniels puede ser más rápida; aquí 6:30 es el techo que protege la próxima calidad, no tu zona fácil fisiológica.');
          if (precioInfo && precioInfo.nivel !== 'leve') ponerPrecio(precioInfo.texto);
          mejorar.push('El chequeo del próximo fácil: salir con alarma en 6:30/km o por conversación, frases completas; con calor o altura manda el esfuerzo/conversación sobre el número.');
        } else if (a.paceSpk < 405) {
          bien.push('Respetaste el techo fácil de 6:30/km (' + ritmo(a.paceSpk) + '), aunque cerca del borde: el fácil de verdad vive en 6:45–7:30/km.');
          mejorar.push('Deja 15–20 s/km de colchón bajo el techo: el fácil se gana yendo más lento, no apurando.');
        } else {
          bien.push('Fácil de verdad: ' + ritmo(a.paceSpk) + ', dentro de 6:45–7:30/km y lejos del techo de 6:30/km. Así se protege la próxima calidad.');
        }
      }
      if (largo && a.paceSpk) {
        if (a.paceSpk < TECHO_LARGO && !(pp.paceMin && a.paceSpk >= pp.paceMin - 5)) {
          mal.push('El largo salió rápido: ' + ritmo(a.paceSpk) + ' frente al techo de 6:40/km. El largo construye resistencia, no es un segundo día de calidad.');
          if (precioInfo && precioInfo.nivel !== 'leve') ponerPrecio(precioInfo.texto);
          mejorar.push('En el largo manda la conversación de principio a fin; si quieres ritmo, que sea sólo los últimos 10 min y si el plan lo dice.');
        } else bien.push('Largo a ritmo honesto (' + ritmo(a.paceSpk) + '): resistencia sin convertirlo en calidad encubierta.');
        if (a.min > 75) mejorar.push('Pasó de 75 min: agua y 30–60 g/h de carbohidrato desde temprano, no cuando ya tienes hambre.');
      }
      if (calidad && esPrincipal) {
        if (pp.paceMin && mejorKm) {
          if (mejorKm < (pp.techo || TECHO_SUBUMBRAL) - 3)
            mal.push('Hubo un kilómetro a ' + ritmo(mejorKm) + ', más rápido que el techo de ' + ritmo(pp.techo || TECHO_SUBUMBRAL) + '. En sub-umbral, pasarse no suma: resta la siguiente repetición.');
          else if (mejorKm <= pp.paceMax + 10)
            bien.push('Tocaste la zona pedida: mejor kilómetro a ' + ritmo(mejorKm) + ' con objetivo ' + ritmo(pp.paceMin) + '–' + ritmo(pp.paceMax) + ' y techo respetado.');
          else
            mal.push('Ningún kilómetro entró en la zona pedida (' + ritmo(pp.paceMin) + '–' + ritmo(pp.paceMax) + '); el mejor fue ' + ritmo(mejorKm) + '. O faltó frescura o la dosis era otra: el esfuerzo manda sobre el número, pero hay que saber cuál de las dos fue.');
        }
        if (pp.reps && a.paceSpk && a.paceSpk >= TECHO_FACIL && (!mejorKm || mejorKm >= TECHO_FACIL)) {
          mal.push('Firma no cumplida: ningún kilómetro entró en la zona sub-umbral y el ritmo medio fue de fácil (' + ritmo(a.paceSpk) + '). Cuenta como no hecha/parcial, no como calidad; no se reprograma ni se apila.');
        }
        if (cargaAyer >= 60)
          mal.push('Llegaste con carga de ayer (esfuerzo relativo ' + F.num(cargaAyer, 0) + '): la calidad se hace con piernas frescas o se convierte en supervivencia.');
        mejorar.push('Primera repetición deliberadamente la más lenta y todas parejas: si la segunda sale más lenta al mismo esfuerzo, la sesión se acaba ahí.');
      }
      if (!dia && a.paceSpk) {
        if (a.paceSpk < TECHO_FACIL && a.km >= 3)
          mal.push('Sin plan escrito ese día, salió a ' + ritmo(a.paceSpk) + ': si era un fácil, rompió el techo de 6:30/km; si era calidad, que conste como calidad y el día siguiente fácil de verdad.');
        else if (a.paceSpk >= 405)
          bien.push('Ritmo de fácil honesto (' + ritmo(a.paceSpk) + ') incluso sin plan escrito: ese control es el hábito que sostiene el marco.');
      }
      if (tipo === 'C') bien.push('Día de carrera: lo hecho, hecho está. Lo que cuenta ahora es recuperar como si fuera parte del plan, porque lo es.');

      if (p1 && p2 && !(a.paceSpk && p1 > a.paceSpk + 45)) { // calentamiento/pausas en los primeros km distorsionan las mitades
        if (p2 <= p1 - 8) bien.push('Progresión negativa: ' + ritmo(p1) + ' en la primera mitad y ' + ritmo(p2) + ' en la segunda. Control de principio a fin.');
        else if (p2 >= p1 + 15) {
          mal.push('Te apagaste en la segunda mitad: ' + ritmo(p1) + ' → ' + ritmo(p2) + '. Casi siempre es salir 10–15 s/km demasiado alegre o llegar con sobregasto previo.');
          mejorar.push('Primeros 2 km 10–15 s/km más suaves de lo que pide el cuerpo: el cierre se compra al principio.');
        } else if (sp.length >= 4) bien.push('Ritmo parejo entre mitades (' + ritmo(p1) + ' → ' + ritmo(p2) + '): ejecución limpia.');
      }
      if (pausas > 3 && a.min > 10) {
        mal.push('Paradas acumuladas de ' + F.num(pausas, 0) + ' min (total ' + dur(a.elapsed) + ' frente a ' + dur(a.min) + ' en movimiento)' +
          (calidad ? ': las recuperaciones son al trote, nunca parado, o el estímulo se enfría.' : ': el cuerpo se enfría y el ritmo de después ya no es el mismo.'));
        mejorar.push(calidad ? 'Recupera trotando aunque sea a 7:30/km: moverte es parte de la repetición.' : 'Si paras, que sea una parada con propósito (agua, baño) y a seguir: el rodaje continuo vale más.');
      } else if (pausas <= 1 && a.min >= 20) bien.push('Sin pausas (' + dur(a.min) + ' continuos): la sesión fue una sola pieza.');
      if (a.cad) {
        var ppm = a.cad * 2;
        if (ppm < 168) {
          mal.push('Cadencia baja: ' + F.num(ppm, 0) + ' ppm. No perseguimos 180, pero una zancada larga y lenta carga más cada apoyo.');
          mejorar.push('4 × 20 s de rectas suaves al final, pasos cortos y rápidos, sin esprintar: técnica sin fatiga.');
        } else if (ppm >= 172) bien.push('Cadencia viva (' + F.num(ppm, 0) + ' ppm): pasos cortos, menos freno en cada apoyo.');
      }
      if (a.hr && zfc) {
        if ((facil || largo) && zfc !== 'Z1')
          mal.push('La FC media (' + F.num(a.hr, 0) + ' lpm, ' + zfc + ') dice que por dentro no fue tan fácil como marca el ritmo: calor, fatiga, desnivel o muñeca enganchada a la cadencia en frío.');
        else if ((facil || largo) && zfc === 'Z1')
          bien.push('FC en Z1 (' + F.num(a.hr, 0) + ' lpm de media): por dentro también fue fácil, que es lo que cuenta.');
        else if (calidad && a.hrMax) bien.push('Pulso controlado para ser calidad: media ' + F.num(a.hr, 0) + ' lpm, máxima ' + F.num(a.hrMax, 0) + ' lpm.');
      }
      if (pp.hora != null && Math.abs(a.hora - pp.hora) >= 1.5)
        mal.push('Saliste sobre las ' + a.hora + ':00 y el plan pedía las ' + Math.floor(pp.hora) + ':' + (pp.hora % 1 ? '30' : '00') + ': la hora también era parte de la sesión (viento, calor o luz).');
      if (a.elev >= 100 && a.km >= 3) bien.push('Desnivel serio: +' + F.num(a.elev, 0) + ' m (' + F.num(a.elev / a.km, 0) + ' m/km). Eso es fuerza específica para Cobán.');
    }

    /* ----- bici ----- */
    if (esBici(a)) {
      var picoKmh = a.maxMs ? a.maxMs * 3.6 : 0;
      if (picoKmh > 75) mal.push('Pico de velocidad irreal (' + F.num(picoKmh, 0) + ' km/h) por fallo de GPS: valen el tiempo y la FC, no la distancia ni los vatios estimados.');
      if (esPrincipal && dia && dia.minBici >= 20) {
        if (minBiciDia >= dia.minBici * 0.85 && minBiciDia <= dia.minBici * 1.2)
          bien.push('Tiempo de bici cercano a lo escrito: ' + F.num(minBiciDia, 0) + ' min frente a ' + dia.minBici + ' min previstos; los minutos solos no prueban la dosis, manda cómo respondas en 48 h.');
        else if (minBiciDia > dia.minBici * 1.35) {
          mal.push('Bici de más: ' + F.num(minBiciDia, 0) + ' min frente a ' + dia.minBici + ' min previstos. La bici también cansa las piernas que corren mañana.');
          ponerPrecio('Precio: bici grande con complicación (0,5–1 ficha flexible según desnivel/técnica); la bici Z1–Z2 base no gasta ficha y la calidad bloqueada no se toca.');
        }
      }
      if (tipoDiaMarco(dia) === 'aventura') bien.push('Día de aventura en el plan: se juzga por objetivo, exploración, seguridad sin drops, reserva al volver y disfrute; la complicación se presupuesta en fichas.');
      if (zfc === 'Z1' && a.min >= 45) bien.push('Pulso medio tranquilo (' + F.num(a.hr, 0) + ' lpm de muñeca, orientativo en frío): compatible con intensidad baja, sin llamarla zona porque no hay umbrales medidos. La carga vino del tiempo y el terreno, no de perseguir intensidad.');
      if (zfc === 'Z3' && tipo === 'B') mal.push('Era fondo Z2 y la FC media (' + F.num(a.hr, 0) + ' lpm) cayó en Z3: la bici suave que se calienta es una calidad que nadie planificó.');
      if (a.elev >= 300) bien.push('Subida de verdad: +' + F.num(a.elev, 0) + ' m. Piernas de montaña sin impacto.');
      if (pausas > 15) bien.push('Exposición larga con continuidad interrumpida: ' + F.num(pausas, 0) + ' min de pausas dentro de ' + dur(a.elapsed) + ' fuera. Las pausas no borran volumen, frío ni horas; sí entrenan menos la durabilidad continua que pide el century, y sin saber si fueron comida, fotos o técnica no invento el motivo.');
      if (a.watts && picoKmh <= 75) bien.push('Los ' + F.num(a.watts, 0) + ' W son estimados por Strava sin potenciómetro, con viento y superficie XC el error es grande: no los uso como veredicto ni como meta.');
      if (a.min >= 150) mejorar.push('No sé qué comiste en ruta, así que no diagnostico déficit. El siguiente escalón century sí es experimento: registrar comida y practicar 45–60 g/h, con nota de estómago 0–10 al volver.');
      if (cargaAyer >= 60 && zfc && zfc !== 'Z1') mal.push('Ayer ya hubo carga (esfuerzo ' + F.num(cargaAyer, 0) + ') y hoy la bici no fue suave: dos días seguidos así compiten con la próxima calidad.');
    }

    /* ----- fuerza / otros ----- */
    if (a.grupo === 'fuerza') {
      var fz = dia && /fuerza ([ABCGUKO])/i.exec(dia.sesion || '');
      var ru = fz && App.plan && App.plan.RUTINAS ? App.plan.RUTINAS[fz[1].toUpperCase()] : null;
      if (ru && a.min >= ru.min * 0.7) bien.push('Fuerza ' + fz[1].toUpperCase() + ' hecha: ' + F.num(a.min, 0) + ' min de los ~' + ru.min + ' previstos. La fuerza es lo que te deja correr fuerte sin romperte.');
      else if (a.min >= 12) bien.push(F.num(a.min, 0) + ' min de fuerza registrados: cuenta como sesión, y la constancia manda sobre la perfección.');
      else mal.push('Sólo ' + F.num(a.min, 0) + ' min de fuerza: por debajo de los 12 min que cuentan como dosis. Mejor poco que nada, pero no es la sesión.');
      mejorar.push('Termina cada serie con 2–3 repeticiones en reserva y baja en 3 s: fuerza pesada simple, sin llegar al fallo.');
      if (manana && /^(Q|H|S)$/.test(manana.tipo || '')) mejorar.push('Mañana hay calidad: hoy nada de pierna pesada a última hora; la fuerza se separa de la calidad unas 6 h si se puede.');
    }
    if (categoria(a) === 'caminar') {
      var velKmh = a.ms ? a.ms * 3.6 : (a.min ? a.km / (a.min / 60) : 0);
      if (ctx.rol === 'desplazamiento')
        bien.push('Esto es desplazamiento/vida diaria (' + F.num(a.km, 1) + ' km en ' + F.num(a.min, 0) + ' min en movimiento' + (pausas > 3 ? ', con ' + F.num(pausas, 0) + ' min de paradas propias de un aeropuerto o un recado' : '') + '): no es una sesión fallida ni tiene que cumplir el plan de carrera; cuenta como movimiento suave del día.');
      else
        bien.push('Caminata de apoyo: ' + F.num(a.km, 1) + ' km en ' + F.num(a.min, 0) + ' min. Suma sin impacto y no se descuenta de la carrera.');
      if (a.hr && zfc === 'Z1') bien.push('FC media ' + F.num(a.hr, 0) + ' lpm (Z1): descarga de verdad.');
      else if (a.hr && zfc === 'Z3') mal.push('FC media en Z3 (' + F.num(a.hr, 0) + ' lpm): para ser caminata de apoyo, eso ya es carga; si hubo cuestas o prisa, que conste.');
      if (!catsRun(ctx) && a.km >= 1.6) bien.push('Sin carrera ese día, esta caminata cubre la milla de la racha (caminando vale, según el marco).');
      if (velKmh && velKmh < 3.2 && a.min >= 30) mejorar.push('En días de viaje, caminar así es oro para las piernas; lo que sí vigila es agua y sueño, que el desplazamiento no se ve en la FC pero cansa.');
      else mejorar.push('La caminata funciona como apoyo si es regular y suave; no hace falta convertirla en otra sesión.');
    }
    if (!esRun(a) && !esBici(a) && a.grupo !== 'fuerza' && categoria(a) !== 'caminar') {
      if (a.min >= 20) bien.push(F.num(a.min, 0) + ' min de movimiento que suma sin impacto: en una racha larga, esto también es entrenar.');
      if (zfc === 'Z1' && a.hr) bien.push('Intensidad suave de verdad (FC media ' + F.num(a.hr, 0) + ' lpm, Z1): descarga, no sobregasto.');
      if (zfc === 'Z3' && a.hr) mal.push('FC media en Z3 (' + F.num(a.hr, 0) + ' lpm): si era descarga, no descargó.');
      mejorar.push('Lo complementario funciona si es regular y suave: misma hora, misma dosis, sin convertirlo en otra sesión dura.');
    }

    /* semáforo del día (v0.57.0): sólo si Emilio lo marcó esa mañana */
    if (semaforo === 'verde' && esRun(a) && facil && a.paceSpk && a.paceSpk < TECHO_FACIL)
      mal.push('Marcaste verde y aun así rompiste el techo fácil: el color no autoriza ni dosis ni ritmo extra.');
    else if (esPrincipal && semaforo === 'verde' && dia && dia.km >= 1 && esRun(a) && kmRunDia > Math.max(dia.km * 1.25, dia.km + 1))
      mal.push('Día verde con volumen de más: el color informa, no compra extra.');
    else if (semaforo === 'rojo' && dia && /^(Q|H|S|T|L)$/.test(tipo || '') && a.min >= 20)
      mal.push('Marcaste rojo médico y la sesión clave salió igual: con bandera médica estrecha se cancela y no se reprograma.');
    else if (esPrincipal && semaforo === 'amarillo' && dia && dia.km >= 1 && esRun(a) && kmRunDia > Math.max(dia.km * 1.25, dia.km + 1))
      mejorar.push('Era día amarillo (plan tal cual) y hubo extra de volumen: el color informa, no autoriza extra.');

    /* contexto: mañana importa */
    if (manana && /^(Q|H|S|L)$/.test(manana.tipo || '') && mal.length)
      mejorar.push('Mañana toca ' + (App.plan.TIPOS[manana.tipo] ? App.plan.TIPOS[manana.tipo].nom.toLowerCase() : 'sesión clave') +
        ': esta noche cena con carbohidrato, duerme y no intentes «compensar» nada de hoy.');

    if (fuerzaFaltante) {
      mejorar.unshift('Pendiente principal: la fuerza ' + fuerzaFaltante + ' escrita no quedó registrada. Antes que los km de más, eso es lo que falta para que la semana cierre (fuerza 2× protegida).');
    }
    if (patron >= 2 && esRun(a) && a.paceSpk && a.paceSpk < TECHO_FACIL) {
      mejorar.push('Patrón aparte del episodio: ' + patron + ' fáciles rápidos en los 12 días previos. Se corrige en el próximo fácil bajo techo; no añade un cargo extra a hoy.');
    }
    if (multi) {
      bien.unshift(ctx.resumen);
      bien.push('Esta actividad: ' + ROL_TXT[ctx.rol] + ' (' + CAT_NOM[categoria(a)] + ', ' + horaTxt(a) + ').');
      ctx.inter.forEach(function (t) { if (/Ojo|compite|después de la calidad|cuenta en la carga/.test(t)) mal.push(t); else bien.push(t); });
      ctx.deudaDia.forEach(function (t) { ponerPrecio(t); });
      if (ctx.sinFC && !a.hr) mejorar.push('Sin FC en esta actividad: el juicio sale de ritmo/tiempo y del conjunto del día, no se inventa pulso.');
      if (ctx.rol === 'apoyo' || ctx.rol === 'desplazamiento')
        mejorar.push('Lo de apoyo se queda suave y corto: su trabajo es sumar sin quitarle frescura a la sesión principal ni a mañana.');
    }
    if (!bien.length) bien.push('Saliste y lo registraste: con datos se puede corregir; sin salir, no hay nada que corregir.');
    if (!mal.length) mal.push('Sin señal de alarma en los datos registrados; eso no prueba reserva ni disfrute, que solo tú puedes contar.');
    if (!mejorar.length) mejorar.push('Consolida: repite esta ejecución tal cual la próxima vez que toque lo mismo. La mejora ahora es repetirla, no apretarla.');
    mejorar = mejorar.slice(0, 4);

    var veredicto;
    if (!multi && precioInfo && precioInfo.hayDesviacion && precioInfo.nivel === 'leve' && esPrincipal && dia && /^(R|E|D|L)$/.test(tipo || ''))
      veredicto = fuerzaFaltante
        ? 'Desviación leve frente al plan; el pendiente principal es la fuerza ' + fuerzaFaltante + ' no registrada.'
        : 'Desviación leve frente al plan: queda anotada, sin cargo.';
    else if (multi && ctx.veredictoDia) veredicto = ctx.veredictoDia;
    else if (esRun(a) && facil && a.paceSpk && a.paceSpk < TECHO_FACIL)
      veredicto = proxBloq && proxBloq.horas < 48
        ? 'Fácil rápido en la ventana de la calidad bloqueada: ahí sí compite con la sesión que importa.'
        : 'Fácil más rápido que el techo de recuperación, lejos de la calidad: se anota el patrón, sin condena del día.';
    else if (dia && dia.km >= 1 && esRun(a) && kmRunDia > Math.max(dia.km * 1.25, dia.km + 1))
      veredicto = intencion === 'elegida' ? 'Sobregasto grande elegido: válido con su precio en fichas flexibles.'
        : 'Hubo más dosis de la escrita; el precio va en su sección, una sola vez.';
    else if (calidad && pp.reps && a.paceSpk && a.paceSpk >= TECHO_FACIL && (!mejorKm || mejorKm >= TECHO_FACIL))
      veredicto = 'Firma no cumplida: salió fácil, sin dosis sub-umbral. Parcial/no hecha, sin reprogramar.';
    else if (calidad && p1 && p2 && p2 >= p1 + 15)
      veredicto = 'La calidad se apagó en la segunda mitad: el limitante fue la ejecución, no la forma.';
    else if (!mal.length || /^Nada que reprochar/.test(mal[0]))
      veredicto = dia ? 'Sesión ejecutada como estaba escrita. Esto es exactamente lo que construye forma.'
        : 'Sin plan escrito y sin nada que reprochar: sesión limpia según el marco.';
    else if (bien.length >= 2 && mal.length <= 1)
      veredicto = 'Sesión sólida con un detalle a pulir: la dirección es la correcta.';
    else
      veredicto = 'Sesión hecha, con tarea clara para la próxima: los datos ya dicen dónde apretar y dónde aflojar.';

    return { dia: dia, tipoNom: tipoNom, pp: pp, bien: bien, mal: mal, mejorar: mejorar, presupuesto: deuda, deuda: deuda, precioInfo: precioInfo, fuerzaFaltante: fuerzaFaltante, patron: patron, intencion: intencion, marco: { tipoDia: tipoDiaMarco(dia), versiones: versionesDia(dia) }, veredicto: veredicto, kmRunDia: kmRunDia, minBiciDia: minBiciDia, ctx: ctx };
  }

  /* ---------- versión estricta (contrafactual, con estimaciones etiquetadas) ---------- */
  function estricta(a, an) {
    var dia = an.dia, pp = an.pp, bloques = [], km = null, min = null, ritmoTxt = '—', esfuerzo = '—';
    if (an.anomalia) return { bloques: [], km: null, min: null, ritmoTxt: '—', esfuerzo: 'sin datos fiables', nota: 'Con datos inconsistentes no hay contrafactual honesto: primero un registro limpio.' };
    if (an.ctx && an.ctx.acts.length > 1 && an.ctx.rol !== 'principal') {
      var rol = an.ctx.rol;
      return { bloques: [{ nom: rol === 'carga' ? 'Igual, pero suave o otro día' : 'Igual, como apoyo suave',
          min: a.min, km: a.km >= 0.3 ? a.km : null,
          det: rol === 'carga' ? 'la carga dura extra no iba en el plan: Z1 o se mueve lejos de la calidad'
            : 'esta pieza no tenía que cumplir el plan entero; la versión estricta del día está en la tarjeta de la sesión principal' }],
        km: a.km >= 0.3 ? a.km : null, min: a.min, ritmoTxt: rol === 'carga' ? 'Z1' : 'suave, como salió',
        esfuerzo: 'sin competir con la sesión principal' };
    }
    if (esRun(a)) {
      if (pp.reps && pp.repMin && pp.paceMin) {
        var cal = pp.calMin || 15, rec = pp.recMin || 2, vuelta = 10;
        var paceRep = (pp.paceMin + pp.paceMax) / 2;
        bloques.push({ nom: 'Calentamiento fácil', min: cal, km: cal * 60 / FACIL_MEDIO, det: 'a ' + ritmo(FACIL_MEDIO) + ' aprox.' });
        bloques.push({ nom: pp.reps + ' × ' + F.num(pp.repMin, 0) + ' min', min: pp.reps * pp.repMin, km: pp.reps * pp.repMin * 60 / paceRep, det: 'a ' + ritmo(pp.paceMin) + '–' + ritmo(pp.paceMax) + ', techo ' + ritmo(pp.techo || TECHO_SUBUMBRAL) });
        if (pp.reps > 1) bloques.push({ nom: 'Recuperaciones al trote', min: (pp.reps - 1) * rec, km: (pp.reps - 1) * rec * 60 / 450, det: (pp.reps - 1) + ' × ' + F.num(rec, 0) + ' min trotando, nunca parado' });
        bloques.push({ nom: 'Vuelta a la calma', min: vuelta, km: vuelta * 60 / FACIL_MEDIO, det: 'fácil de verdad, frases completas' });
        ritmoTxt = ritmo(pp.paceMin) + '–' + ritmo(pp.paceMax) + ' en las series';
        esfuerzo = 'RPE 7/10 en las series (frases cortas), Z1 el resto';
      } else if (dia && dia.km >= 1) {
        km = dia.km;
        var pace = dia.tipo === 'L' ? 430 : FACIL_MEDIO;
        min = km * pace / 60;
        bloques.push({ nom: (an.tipoNom || 'Rodaje') + ' continuo', min: min, km: km, det: dia.tipo === 'L' ? 'a 6:50–7:30/km, techo 6:40/km' : 'a 6:45–7:30/km, techo 6:30/km que no es objetivo' });
        ritmoTxt = dia.tipo === 'L' ? '6:50–7:30/km' : '6:45–7:30/km';
        esfuerzo = 'Z1, conversación en frases completas';
      } else {
        km = a.km; min = km * FACIL_MEDIO / 60;
        bloques.push({ nom: 'Versión del marco (sin plan escrito)', min: min, km: km, det: 'misma distancia a ritmo fácil honesto, techo 6:30/km' });
        ritmoTxt = '6:45–7:30/km'; esfuerzo = 'Z1, sin sobregasto para mañana';
      }
      if (bloques.length && km == null) {
        km = bloques.reduce(function (s, b) { return s + b.km; }, 0);
        min = bloques.reduce(function (s, b) { return s + b.min; }, 0);
      }
    } else if (esBici(a)) {
      min = dia && dia.minBici ? dia.minBici : a.min;
      bloques.push({ nom: 'Bici continua', min: min, km: null, det: dia && dia.tipo === 'B' ? 'Z2 conversando, cadencia 85–95 rpm' : 'según la intensidad escrita en el plan' });
      ritmoTxt = dia && dia.tipo === 'B' ? 'Z2 (RPE 3–4)' : dia ? 'la del plan' : 'Z1–Z2 conversando';
      esfuerzo = 'base Z1–Z2 que deja la carrera de mañana intacta';
    } else if (a.grupo === 'fuerza') {
      var fz = dia && /fuerza ([ABCGUKO])/i.exec(dia.sesion || '');
      var ru = fz && App.plan && App.plan.RUTINAS ? App.plan.RUTINAS[fz[1].toUpperCase()] : null;
      min = ru ? ru.min : Math.max(a.min, 20);
      bloques.push({ nom: ru ? 'Fuerza ' + fz[1].toUpperCase() + ' completa' : 'Sesión completa', min: min, km: null, det: '2–3 repeticiones en reserva, sin llegar al fallo' });
      ritmoTxt = 'RPE 7–8,5'; esfuerzo = 'duro pero repetible mañana';
    } else {
      min = a.min;
      bloques.push({ nom: 'Igual, pero suave', min: min, km: a.km >= 0.3 ? a.km : null, det: 'Z1 de principio a fin' });
      ritmoTxt = 'Z1'; esfuerzo = 'descarga, no sobregasto';
    }
    return { bloques: bloques, km: km, min: min, ritmoTxt: ritmoTxt, esfuerzo: esfuerzo };
  }

  /* ---------- texto para voz (normalizado, sin símbolos crudos) ---------- */
  var PALABRAS = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez',
    'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte',
    'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve', 'treinta',
    'treinta y uno', 'treinta y dos', 'treinta y tres', 'treinta y cuatro', 'treinta y cinco', 'treinta y seis', 'treinta y siete', 'treinta y ocho', 'treinta y nueve', 'cuarenta',
    'cuarenta y uno', 'cuarenta y dos', 'cuarenta y tres', 'cuarenta y cuatro', 'cuarenta y cinco', 'cuarenta y seis', 'cuarenta y siete', 'cuarenta y ocho', 'cuarenta y nueve', 'cincuenta',
    'cincuenta y uno', 'cincuenta y dos', 'cincuenta y tres', 'cincuenta y cuatro', 'cincuenta y cinco', 'cincuenta y seis', 'cincuenta y siete', 'cincuenta y ocho', 'cincuenta y nueve'];
  function paraVoz(t) {
    return String(t || '')
      .replace(/(\d):(\d{2})\s*\/km/g, function (m, mm, ss) {
        return PALABRAS[+mm] + ' ' + (+ss === 0 ? 'en punto' : PALABRAS[+ss]) + ' por kilómetro';
      })
      .replace(/(\d+):(\d{2}):(\d{2})/g, '$1 horas $2 minutos')
      .replace(/(\d+):(\d{2})/g, function (m, mm, ss) { return mm + ' minutos ' + (+ss) + ' segundos'; })
      .replace(/(\d+),(\d+)\s*km/g, '$1 coma $2 kilómetros')
      .replace(/(\d+)\s*km/g, '$1 kilómetros')
      .replace(/(\d+)\s*min\b/g, '$1 minutos')
      .replace(/(\d+)\s*lpm/g, '$1 pulsaciones por minuto')
      .replace(/(\d+)\s*ppm/g, '$1 pasos por minuto')
      .replace(/(\d+)\s*m\/km/g, '$1 metros por kilómetro')
      .replace(/\+(\d+)\s*m\b/g, 'más $1 metros de desnivel')
      .replace(/(\d+)\s*%/g, '$1 por ciento')
      .replace(/×/g, ' por ')
      .replace(/[–—]/g, ' a ')
      .replace(/[«»“”"]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }


  /* ---------- relato humano (v0.61.0): selección, no acumulación ---------- */
  function narrar(a, an) {
    var ctx = an.ctx || {}, dia = an.dia, tipoDia = an.marco ? an.marco.tipoDia : 'entrenamiento';
    var pausas = Math.max(0, (a.elapsed || a.min) - a.min);
    var clima = null;
    try { clima = App.clima && App.clima.actividad ? App.clima.actividad(a.id) : null; } catch (e) { clima = null; }
    var viento = clima && clima.v >= 20 ? ' El registro marca viento de ' + F.num(clima.v, 0) + ' km/h' + (clima.f ? ' según ' + clima.f : '') + '; no sé de qué lado te pegó en cada tramo, pero suma exposición.' : '';
    var historia, lectura, precio, siguiente;
    if (an.anomalia) {
      historia = 'Este registro salió roto, así que no voy a fingir una historia de entrenamiento con números que pueden mentir.';
      lectura = 'Lo honesto es apartarlo de las medias y de la carga. Si la sesión fue real, tu nota en el nombre vale más que el GPS.';
      precio = 'Sin precio: un dato inconsistente no gasta fichas ni prueba nada.';
      siguiente = 'La próxima vez, espera a que el GPS fije señal antes de arrancar. ¿Qué hiciste de verdad en esta sesión?';
      return { historia: historia, lectura: lectura, precio: precio, siguiente: siguiente };
    }
    var piezas = ctx.acts && ctx.acts.length > 1 ? ctx.resumen + ' ' : '';
    if (tipoDia === 'aventura' && esBici(a) && a.fechaISO === '2026-12-20') {
      historia = 'Hoy elegiste aventura, no tachar una casilla. ' + piezas + 'Pedaleaste ' + F.num(a.km, 1) + ' km en ' + dur(a.min) + ' en movimiento, dentro de ' + dur(a.elapsed) + ' fuera, con +' + F.num(a.elev || 0, 0) + ' m de subida.' + viento;
      lectura = (a.hr ? 'El pulso medio de ' + F.num(a.hr, 0) + ' lpm, de muñeca y orientativo, es compatible con intensidad baja; sin umbrales medidos no lo llamo zona. ' : 'Sin FC registrada no invento pulso; el juicio sale de tiempo, terreno y conjunto del día. ') +
        (pausas > 15 ? 'Las pausas de ' + F.num(pausas, 0) + ' min no partieron el estímulo en pedazos: volumen, frío y horas cuentan enteros. Lo que sí entrenaste menos fue la continuidad, que es justo lo que pide el century. ' : '') +
        (a.km >= 50 ? 'Y cruzaste los 50 km, tu pared mental declarada: el cuerpo ya estuvo más de siete horas fuera en días así; el escalón siguiente es distancia continua con checkpoints, no repetir esto más grande por euforia.' : 'Esto entrenó volumen bajo y exploración; no sustituye la calidad de carrera ni la técnica fresca.');
      precio = 'Precio: 1 ficha flexible por aventura grande. La etiqueta cambia el veredicto, no la fisiología; se protege la firma del 29 de diciembre y su ventana de 48 h, y el veredicto final llega con cómo amanezcas en 48 h.';
      siguiente = 'Mañana, versión simple: racha corta fácil, comida de verdad y día social. El siguiente escalón con fecha es la firma 3×6 del 29, parejas y bajo techo. Para el century, el experimento que sigue es 60 km por checkpoints registrando comida 45–60 g/h; para piedras, sesión corta y fresca contando pies al suelo, sin drops. ¿Qué momento te quedó grabado: el técnico, el canal o el regreso con viento?';
    } else {
      var senales = (an.bien || []).filter(function (t) { return !/^Día completo|^Esta actividad|^Saliste y lo registraste/.test(t); }).slice(0, 2);
      var alertas = (an.mal || []).filter(function (t) { return !/^Sin señal de alarma/.test(t) && !/^Precio:/.test(t); }).slice(0, 2);
      historia = piezas + 'Esta pieza fue ' + (ctx.rol ? ROL_TXT[ctx.rol] : 'la sesión del día') + ': ' + (a.km >= 0.3 ? F.num(a.km, 1) + ' km en ' : '') + dur(a.min) + ' en movimiento' + (a.elev >= 100 ? ', con +' + F.num(a.elev, 0) + ' m' : '') + '.' + viento;
      lectura = (senales.length ? senales.join(' ') + ' ' : 'No hay una señal específica que merezca inflarse; mejor decirlo corto que inventar épica. ') +
        (alertas.length ? 'El pero es este: ' + alertas.join(' ') : 'Sin señal de alarma en lo registrado; reserva, disfrute y RPE solo los sabes tú.') +
        (!a.hr ? ' Sin FC en esta actividad, no se inventa pulso.' : '');
      precio = an.deuda && an.deuda.length ? an.deuda[0]
        : an.precioInfo && an.precioInfo.hayDesviacion ? an.precioInfo.texto
        : 'Precio: sin sobregasto visible en los datos. Eso no compra una rep extra ni convierte mañana en otro reto: la progresión se desbloquea repitiendo parejo.';
      var mejoras = (an.mejorar || []).filter(function (t) { return !/Consolida: repite|Lo de apoyo se queda|regular y suave/.test(t); }).slice(0, 2);
      siguiente = mejoras.length ? mejoras.join(' ') + ' Mañana toca lo escrito, tal cual.'
        : 'La ruta que sigue es lo escrito mañana, tal cual: la calidad bloqueada no se negocia y lo flexible se ajusta sin tocarla.';
    }
    return { historia: historia, lectura: lectura, precio: precio, siguiente: siguiente };
  }

  function audioPara(a, an, seccion) {
    if (a.fechaISO !== '2026-12-20' || !esBici(a) || !an.marco || an.marco.tipoDia !== 'aventura') return null;
    return { martin: 'martin-' + seccion, lucia: 'lucia-' + seccion, pregenerado: true };
  }
  function cargarAudioCoach(cb) {
    if (global.COACH_AUDIO_20261220) return cb(global.COACH_AUDIO_20261220);
    var sc = document.createElement('script'); sc.src = 'assets/audio-coach.js?v=0.64.3';
    sc.onload = function () { cb(global.COACH_AUDIO_20261220 || null); };
    sc.onerror = function () { cb(null); };
    document.head.appendChild(sc);
  }

  /* ---------- render ---------- */
  var REG = {}, contador = 0;
  function lista(items) {
    return '<ul class="coach-l">' + items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul>';
  }
  function seccion(a, D, f) {
    var an = analizar(a, D, f);
    var est = estricta(a, an);
    var coach = coachActual();
    var uid = 'coach-' + a.id + '-' + (++contador);
    var dia = an.dia;

    var planTxt = dia
      ? (an.tipoNom ? an.tipoNom + '. ' : '') + String(dia.sesion || 'Sin descripción.')
      : 'Sin plan escrito para este día: el análisis sale de tus zonas, tus splits y el marco (techos y presupuesto de fichas), no de una sesión programada.';
    var planMeta = dia
      ? [dia.km >= 1 ? F.num(dia.km, 1) + ' km previstos' : null,
         dia.minBici ? dia.minBici + ' min de bici previstos' : null].filter(Boolean).join(' · ')
      : '';

    var realDist = (a.km >= 0.3 ? F.num(a.km, 2) + ' km' : '—') + (an.ctx && an.ctx.acts.length > 1 ? ' (esta actividad; día: ' + F.num(an.ctx.totMin, 0) + ' min en total)' : '');
    var realRitmo = esRun(a) && a.paceSpk ? ritmo(a.paceSpk) + ' de media'
      : esBici(a) && a.ms ? F.kmh(a.ms) + ' de media' : '—';
    var filas = [
      ['Distancia', dia && dia.km >= 1 ? F.num(dia.km, 1) + ' km' : (dia && dia.minBici ? '—' : 'sin plan'), realDist,
        est.km ? '≈ ' + F.num(est.km, 1) + ' km' : '—'],
      ['Tiempo en movimiento', dia && dia.minBici ? dia.minBici + ' min de bici' : '—', dur(a.min),
        est.min ? '≈ ' + dur(est.min) : '—'],
      ['Ritmo / intensidad', an.pp.paceMin ? ritmo(an.pp.paceMin) + '–' + ritmo(an.pp.paceMax) : (dia ? 'la del plan' : 'sin plan'), realRitmo, est.ritmoTxt],
      ['Esfuerzo esperado', dia ? 'el de la sesión escrita' : '—',
        a.re ? 'esfuerzo relativo ' + F.num(a.re, 0) : (a.hr ? 'FC media ' + F.num(a.hr, 0) + ' lpm' : '—'), est.esfuerzo]
    ];
    var tabla = '<div class="tw coach-tw"><table><thead><tr><th></th><th>El plan</th><th>Lo que hiciste</th><th>Al pie de la letra (estimado)</th></tr></thead><tbody>' +
      filas.map(function (r) {
        return '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td><td><b>' + esc(r[2]) + '</b></td><td>' + esc(r[3]) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    var bloquesHtml = est.bloques.length
      ? '<ol class="coach-bloques">' + est.bloques.map(function (b) {
          return '<li><b>' + esc(b.nom) + '</b> · ' + dur(b.min) + (b.km ? ' · ≈ ' + F.num(b.km, 1) + ' km' : '') +
            '<small>' + esc(b.det) + '</small></li>';
        }).join('') + '</ol>'
      : '';
    var deltaMaterial = !!(est.min && a.min && Math.abs(est.min - a.min) / Math.max(a.min, 1) > 0.15);
    var deudaHtml = '';   // el precio se menciona una sola vez: en la sección Precio del relato

    var estrictaVoz = !deltaMaterial && est.min ? 'Al pie de la letra habría sido casi el mismo tiempo en movimiento (estimado ' + Math.round(est.min) + ' minutos frente a ' + Math.round(a.min) + '): sin tabla contrafactual, porque el delta no es material.' : est.bloques.length
      ? 'Al pie de la letra habría sido: ' + est.bloques.map(function (b) {
          return b.nom + ', ' + Math.round(b.min) + ' minutos' + (b.km ? ', unos ' + F.num(b.km, 1) + ' kilómetros' : '') + ', ' + b.det;
        }).join('. ') + '. En total, unos ' + (est.km ? F.num(est.km, 1) + ' kilómetros en ' : '') +
        (est.min ? Math.round(est.min) + ' minutos. ' : '') + 'Esfuerzo esperado: ' + est.esfuerzo + '.' +
        ''
      : (est.nota || '');
    var relato = narrar(a, an);
    REG[uid] = [
      { k: 'veredicto', titulo: 'Veredicto', texto: an.veredicto },
      { k: 'historia', audio: audioPara(a, an, 'historia'), titulo: 'Historia', texto: relato.historia },
      { k: 'lectura', audio: audioPara(a, an, 'lectura'), titulo: 'Lectura', texto: relato.lectura },
      { k: 'precio', audio: audioPara(a, an, 'precio'), titulo: 'Precio', texto: relato.precio },
      { k: 'siguiente', audio: audioPara(a, an, 'siguiente'), titulo: 'Siguiente ruta', texto: relato.siguiente },
      { k: 'plan', titulo: 'El plan', texto: 'El plan. ' + planTxt },
      { k: 'estricta', titulo: 'Al pie de la letra', texto: estrictaVoz }
    ];

    var rate = App.data.pref('coachRate', '1');
    return '<section class="coach-act" id="' + uid + '" data-coach-uid="' + uid + '" aria-label="Análisis de tu coach">' +
      '<header class="coach-cab">' +
        '<div class="coach-quien"><span class="coach-avatar-wrap" data-coach-avatar>' + avatar(coach.id) + '</span>' +
          '<div><p class="coach-nom" data-coach-nom>' + esc(coach.nom) + '</p>' +
          '<p class="coach-sub">Tu análisis de esta actividad</p></div></div>' +
        '<div class="coach-controles">' +
          '<div class="coach-toggle" role="group" aria-label="Elegir coach">' +
            ['martin', 'lucia'].map(function (id) {
              return '<button type="button" data-coach-elegir="' + id + '" aria-pressed="' + (coach.id === id) + '"' +
                (coach.id === id ? ' class="activo"' : '') + '>' + esc(COACHES[id].nom.replace('Coach ', '')) + '</button>';
            }).join('') +
          '</div>' +
          '<div class="coach-voz">' +
            '<button type="button" class="coach-play" data-coach-play aria-label="Escuchar el análisis">▶ Escuchar</button>' +
            '<button type="button" data-coach-pausa aria-label="Pausar o seguir" hidden>⏸ Pausa</button>' +
            '<button type="button" data-coach-stop aria-label="Detener la voz" hidden>⏹</button>' +
            '<label class="coach-rate">Velocidad <select data-coach-rate aria-label="Velocidad de la voz">' +
              ['0.9', '1', '1.1'].map(function (r) {
                return '<option value="' + r + '"' + (String(rate) === r ? ' selected' : '') + '>' + r.replace('.', ',') + '×</option>';
              }).join('') + '</select></label>' +
          '</div>' +
          '<p class="coach-voz-nota" data-coach-voz-nota>Voz del navegador · ' + esc(coach.voz) + '</p>' +
        '</div>' +
      '</header>' +
      '<p class="coach-veredicto" data-coach-sec="veredicto">' + esc(an.veredicto) + '</p>' +
      '<div class="coach-relato">' +
        '<div class="coach-bloque relato" data-coach-sec="historia"><h5>Historia <button type="button" class="coach-sec-play" data-coach-sec-play="historia" aria-label="Escuchar Historia">▶</button></h5><p>' + esc(relato.historia) + '</p></div>' +
        '<div class="coach-bloque relato" data-coach-sec="lectura"><h5>Lectura <button type="button" class="coach-sec-play" data-coach-sec-play="lectura" aria-label="Escuchar Lectura">▶</button></h5><p>' + esc(relato.lectura) + '</p></div>' +
        '<div class="coach-bloque relato" data-coach-sec="precio"><h5>Precio <button type="button" class="coach-sec-play" data-coach-sec-play="precio" aria-label="Escuchar Precio">▶</button></h5><p>' + esc(relato.precio) + '</p>' +
        (an.precioInfo && an.precioInfo.nivel !== 'leve' ? '<p class="coach-intencion">¿Fue elegido o deriva? <button type="button" data-coach-intencion="elegida" data-coach-fecha="' + esc(a.fechaISO) + '" aria-pressed="' + (an.intencion === 'elegida') + '">Elegido</button> <button type="button" data-coach-intencion="deriva" data-coach-fecha="' + esc(a.fechaISO) + '" aria-pressed="' + (an.intencion === 'deriva') + '">Deriva</button></p>' : '') + '</div>' +
        '<div class="coach-bloque relato" data-coach-sec="siguiente"><h5>Siguiente ruta <button type="button" class="coach-sec-play" data-coach-sec-play="siguiente" aria-label="Escuchar Siguiente ruta">▶</button></h5><p>' + esc(relato.siguiente) + '</p></div>' +
        '<div class="coach-bloque" data-coach-sec="plan"><h5>El plan escrito</h5><p>' + esc(planTxt) + '</p>' +
          (planMeta ? '<p class="coach-meta">' + esc(planMeta) + '</p>' : '') + '</div>' +
      '</div>' +
      '<div class="coach-estricta" data-coach-sec="estricta"><h5>Si lo hubieras seguido al pie de la letra</h5>' +
        (deltaMaterial ? tabla + bloquesHtml : '<p>Al pie de la letra habría sido casi el mismo tiempo en movimiento (estimado ' + (est.min ? Math.round(est.min) : '—') + ' min frente a ' + Math.round(a.min) + ' min): sin tabla contrafactual, porque el delta no supera el 15 %.</p>') + deudaHtml +
        '<p class="coach-meta">La columna estricta es una estimación a partir del plan escrito y de los ritmos del marco; no es una promesa de cómo habría salido.</p></div>' +
      '</section>';
  }

  /* ---------- voz (Web Speech API) ---------- */
  var NOMBRES_F = ['lucia', 'lucía', 'paulina', 'monica', 'mónica', 'helena', 'sabina', 'maria', 'maría', 'elena', 'carmen', 'laura', 'isabela', 'camila', 'sofia', 'sofía', 'female', 'mujer'];
  var NOMBRES_M = ['jorge', 'diego', 'pablo', 'raul', 'raúl', 'carlos', 'juan', 'miguel', 'enrique', 'alvaro', 'álvaro', 'andres', 'andrés', 'male', 'hombre'];
  function elegirVoz(coachId) {
    if (!global.speechSynthesis) return null;
    var voces = global.speechSynthesis.getVoices() || [];
    var es = voces.filter(function (v) { return /^es([-_]|$)/i.test(v.lang || ''); });
    if (!es.length) return null;
    var nombres = coachId === 'lucia' ? NOMBRES_F : NOMBRES_M;
    var mejor = null, mejorPts = -1;
    es.forEach(function (v) {
      var n = (v.name || '').toLowerCase(), pts = 0;
      nombres.forEach(function (x) { if (n.indexOf(x) >= 0) pts += 10; });
      if (/google/.test(n)) pts += 2;
      if (/microsoft|natural|neural|premium|enhanced/.test(n)) pts += 3;
      if (v.default) pts += 1;
      if (pts > mejorPts) { mejorPts = pts; mejor = v; }
    });
    return mejor;
  }

  var hablando = null; // {uid, i, pausado}
  function limpiarResalte() {
    App.$$('.coach-act.hablando').forEach(function (el) { el.classList.remove('hablando'); });
    App.$$('.coach-act [data-coach-sec].leyendo').forEach(function (el) { el.classList.remove('leyendo'); });
    App.$$('[data-coach-pausa],[data-coach-stop]').forEach(function (b) { b.hidden = true; });
    App.$$('[data-coach-play]').forEach(function (b) { b.textContent = '▶ Escuchar'; });
  }
  function detener() {
    if (hablando && hablando.audio) { hablando.audio.pause(); hablando.audio.src = ''; }
    if (global.speechSynthesis) global.speechSynthesis.cancel();
    hablando = null; limpiarResalte();
  }
  function hablarDesde(uid, i) {
    var secciones = REG[uid];
    var caja = document.getElementById(uid);
    if (!secciones || !caja || i >= secciones.length) { detener(); return; }
    if (!secciones[i].texto) { hablarDesde(uid, i + 1); return; }
    var coach = coachActual();
    if (secciones[i].audio) {
      cargarAudioCoach(function (mapa) {
        var src = mapa && mapa[secciones[i].audio[coach.id]];
        if (!src) { secciones[i].audio = null; hablarDesde(uid, i); return; }
        var au = new Audio(src); au.playbackRate = parseFloat(App.data.pref('coachRate', '1')) || 1;
        hablando = { uid: uid, i: i, pausado: false, audio: au };
        limpiarResalte(); caja.classList.add('hablando');
        var secEl = caja.querySelector('[data-coach-sec="' + secciones[i].k + '"]');
        if (secEl) secEl.classList.add('leyendo');
        var nota2 = caja.querySelector('[data-coach-voz-nota]');
        if (nota2) nota2.textContent = 'Audio natural pregenerado · voz sintética en español · ' + coach.voz;
        var pausa2 = caja.querySelector('[data-coach-pausa]'), stop2 = caja.querySelector('[data-coach-stop]');
        if (pausa2) { pausa2.hidden = false; pausa2.textContent = '⏸ Pausa'; }
        if (stop2) stop2.hidden = false;
        au.onended = function () { if (hablando && hablando.uid === uid && hablando.i === i) hablarDesde(uid, i + 1); };
        au.onerror = function () { secciones[i].audio = null; hablarDesde(uid, i); };
        au.play();
      });
      return;
    }
    /* TTS Piper pregenerado si existe para este texto; si no, navegador. */
    if (App.tts && !secciones[i]._ttsIntentado) {
      secciones[i]._ttsIntentado = true;
      App.tts.buscar(paraVoz(secciones[i].texto), coach.id).then(function (src) {
        if (src) {
          var au2 = new Audio(src);
          au2.playbackRate = parseFloat(App.data.pref('coachRate', '1')) || 1;
          hablando = { uid: uid, i: i, pausado: false, audio: au2 };
          limpiarResalte(); caja.classList.add('hablando');
          var secEl2 = caja.querySelector('[data-coach-sec="' + secciones[i].k + '"]');
          if (secEl2) secEl2.classList.add('leyendo');
          var nota3 = caja.querySelector('[data-coach-voz-nota]');
          if (nota3) nota3.textContent = 'Voz sintética Piper · ' + coach.voz + ' · audio pregenerado';
          var pausa3 = caja.querySelector('[data-coach-pausa]'), stop3 = caja.querySelector('[data-coach-stop]');
          if (pausa3) { pausa3.hidden = false; pausa3.textContent = '⏸ Pausa'; }
          if (stop3) stop3.hidden = false;
          au2.onended = function () { if (hablando && hablando.uid === uid && hablando.i === i) hablarDesde(uid, i + 1); };
          au2.onerror = function () { hablarDesde(uid, i); };
          au2.play();
        } else { hablarDesde(uid, i); }
      });
      return;
    }
    var u = new SpeechSynthesisUtterance(paraVoz(secciones[i].texto));
    var voz = elegirVoz(coach.id);
    if (voz) { u.voice = voz; u.lang = voz.lang; } else u.lang = 'es-ES';
    u.rate = parseFloat(App.data.pref('coachRate', '1')) || 1;
    u.pitch = coach.pitch;
    hablando = { uid: uid, i: i, pausado: false };
    limpiarResalte();
    caja.classList.add('hablando');
    var sec = caja.querySelector('[data-coach-sec="' + secciones[i].k + '"]');
    if (sec) sec.classList.add('leyendo');
    var nota = caja.querySelector('[data-coach-voz-nota]');
    if (nota) nota.textContent = voz ? 'Voz del dispositivo: ' + voz.name + ' (' + voz.lang + ') · ' + coach.voz
      : 'Sin voz en español instalada: se usa la voz por defecto del navegador.';
    var pausa = caja.querySelector('[data-coach-pausa]'), stop = caja.querySelector('[data-coach-stop]'), play = caja.querySelector('[data-coach-play]');
    if (pausa) { pausa.hidden = false; pausa.textContent = '⏸ Pausa'; }
    if (stop) stop.hidden = false;
    if (play) play.textContent = '▶ Escuchar';
    u.onend = function () { if (hablando && hablando.uid === uid && hablando.i === i) hablarDesde(uid, i + 1); };
    u.onerror = function () { if (hablando && hablando.uid === uid && hablando.i === i) hablarDesde(uid, i + 1); };
    global.speechSynthesis.speak(u);
  }

  function montar(el) {
    if (!el) return;
    if (global.speechSynthesis && global.speechSynthesis.getVoices) global.speechSynthesis.getVoices();
    App.$$('[data-coach-elegir]', el).forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-coach-elegir');
        App.data.setPref('coach', id);
        detener();
        App.$$('.coach-act').forEach(function (caja) {
          var av = caja.querySelector('[data-coach-avatar]');
          if (av) av.innerHTML = avatar(id);
          var nom = caja.querySelector('[data-coach-nom]');
          if (nom) nom.textContent = COACHES[id].nom;
          var nota = caja.querySelector('[data-coach-voz-nota]');
          if (nota) nota.textContent = 'Voz del navegador · ' + COACHES[id].voz;
          App.$$('[data-coach-elegir]', caja).forEach(function (x) {
            var activo = x.getAttribute('data-coach-elegir') === id;
            x.setAttribute('aria-pressed', String(activo));
            x.classList.toggle('activo', activo);
          });
        });
      });
    });
    App.$$('[data-coach-play]', el).forEach(function (b) {
      b.addEventListener('click', function () {
        var caja = b.closest('.coach-act');
        if (!caja) return;
        if (!global.speechSynthesis) {
          var nota = caja.querySelector('[data-coach-voz-nota]');
          if (nota) nota.textContent = 'Este navegador no tiene síntesis de voz: el análisis queda en texto.';
          return;
        }
        detener();
        hablarDesde(caja.getAttribute('data-coach-uid'), 0);
      });
    });
    App.$$('[data-coach-sec-play]', el).forEach(function (b) {
      b.addEventListener('click', function () {
        var caja = b.closest('.coach-act'); if (!caja) return;
        var uid = caja.getAttribute('data-coach-uid'), secs = REG[uid] || [];
        var idx = secs.findIndex(function (x) { return x.k === b.getAttribute('data-coach-sec-play'); });
        detener(); if (idx >= 0) hablarDesde(uid, idx);
      });
    });
    App.$$('[data-coach-pausa]', el).forEach(function (b) {
      b.addEventListener('click', function () {
        if (!hablando) return;
        if (hablando.audio) {
          if (hablando.pausado) { hablando.audio.play(); hablando.pausado = false; b.textContent = '⏸ Pausa'; }
          else { hablando.audio.pause(); hablando.pausado = true; b.textContent = '▶ Seguir'; }
          return;
        }
        if (!global.speechSynthesis) return;
        if (hablando.pausado) { global.speechSynthesis.resume(); hablando.pausado = false; b.textContent = '⏸ Pausa'; }
        else { global.speechSynthesis.pause(); hablando.pausado = true; b.textContent = '▶ Seguir'; }
      });
    });
    App.$$('[data-coach-stop]', el).forEach(function (b) {
      b.addEventListener('click', detener);
    });
    App.$$('[data-coach-intencion]', el).forEach(function (b) {
      b.addEventListener('click', function () {
        var m = App.data.pref('coachIntencion', {}) || {};
        m[b.getAttribute('data-coach-fecha')] = b.getAttribute('data-coach-intencion');
        App.data.setPref('coachIntencion', m);
        if (App.refrescar) App.refrescar('dia');
      });
    });
    App.$$('[data-coach-rate]', el).forEach(function (s) {
      s.addEventListener('change', function () { App.data.setPref('coachRate', s.value); });
    });
  }

  App.coaching = { seccion: seccion, montar: montar, avatar: avatar, _test: { analizar: analizar, contextoDia: contextoDia, categoria: categoria, estricta: estricta, tipoDiaMarco: tipoDiaMarco, precioReto: precioReto, presupuestoSemana: presupuestoSemana, sueloCalidad: sueloCalidad, precioDesplazarCalidad: precioDesplazarCalidad, BANDERAS_DURAS: BANDERAS_DURAS, firmaRepetible: firmaRepetible, versionesDia: versionesDia, PRECIOS: PRECIOS, METAS: METAS, escalonCentury: escalonCentury, escalonTecnico: escalonTecnico, narrar: narrar, audioPara: audioPara, precioDesviacion: precioDesviacion, proximaBloqueada: proximaBloqueada, patronFacilRapido: patronFacilRapido } };
})(this);
