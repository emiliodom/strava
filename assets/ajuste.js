/* ajuste.js — reglas de vida real sobre los tres planes base (plan.js), aplicadas una sola vez al cargar:
   1. La racha no para: mínimo 1 milla (1,6 km, caminando vale) cada día; el día 365 (5 ene 2027) es un hito, no una salida. La recuperación vive dentro de la racha (días mínimo/Z1 y descarga cada 4ª semana), nunca como días en cero. Sólo una bandera médica estrecha cancela una sesión.
   2. Extiende cada plan hasta el 31 ene 2027: Charlotte hasta el 13 ene y, desde el 14, la rutina del colegio (correr 5:00–6:00, bici de noche).
   3. Viaje a Charlotte (25 nov – 13 ene): con bici, calidad en el Sugar Creek Greenway por la mañana, un parque de montaña cada sábado, recordatorios.
   4. Natación opcional, una vez por semana. Boxeo (fuerza C) repartido: al menos una vez por semana.
   Además calcula el horario de cada día (Guatemala / Utah / Charlotte, con el fin del horario de verano de EE. UU.). */
(function (global) {
  'use strict';
  var App = global.App, P = App.plan, DT = App.date;

  var RACHA = { inicio: '2026-01-06', hito365: '2027-01-05', meta: '2027-01-05', milla: 1.6, sigue: true };
  var VIAJE = { ida: '2026-11-25', vuelta: '2027-01-13', aterrizaje: '15:27', regreso: '14:00', llegadaGT: '22:00' };
  var FIN_VERANO = '2026-11-01';          // domingo: EE. UU. vuelve al horario estándar (Guatemala no cambia nunca)
  var FIN_PLAN = '2027-05-31';            // hasta el Medio Maratón de Cobán (30 may 2027) y su día de recuperación
  var DESDE_EXTRAS = '2026-10-17';        // natación y boxeo se reparten desde esta fecha en adelante

  var DUROS = { Q: 1, H: 1, S: 1, T: 1, L: 1, C: 1 };
  var RE_FZ = /fuerza ([ABCGUKO])/i;

  /* ---------- 1. extensión del 1 dic al 13 ene (plantilla semanal por plan; lun…dom) ---------- */
  var FACTOR = [1, 1.06, 1.12, 0.8, 1.1, 1.16, 0.8];   // 3 semanas de carga y una de descarga (Navidad)
  var PLANTILLA = {
    estructurado: [['R', 'R', 3], ['Q', 'Q AM (calidad por la mañana)', 7], ['E', 'E + fuerza A', 5], ['R', 'R', 3], ['E', 'E + fuerza B', 5], ['E', 'E + 4 rectas', 6], ['L', 'L', 10]],
    intermedio: [['R', 'R', 3], ['H', 'HIIT AM (calidad por la mañana)', 8], ['E', 'E + fuerza A', 5], ['Q', 'Q AM (tempo, por la mañana)', 7], ['R', 'R + fuerza B', 3], ['E', 'E + 4 rectas', 6], ['L', 'L', 12]],
    brutal: [['Q', 'Q AM (calidad por la mañana)', 8], ['E', 'E + fuerza A', 6], ['H', 'HIIT AM (calidad por la mañana)', 9], ['R', 'R + fuerza B', 4], ['S', 'Sprints AM', 6], ['E', 'E + 4 rectas', 7], ['L', 'L', 14]]
  };
  function extender(id, dias) {
    var ult = dias[dias.length - 1].fecha, ini = DT.d('2026-11-30'), plantilla = PLANTILLA[id];
    for (var f = DT.addDays(DT.d(ult), 1); DT.iso(f) <= FIN_PLAN; f = DT.addDays(f, 1)) {
      var k = DT.iso(f), sem = Math.floor((f - ini) / 6048e5);
      var t = plantilla[DT.dowMon0(f)], fac = FACTOR[Math.min(sem, FACTOR.length - 1)];
      var km = Math.max(3, Math.round(t[2] * fac * 2) / 2);
      dias.push({ fecha: k, tipo: t[0], sesion: t[1], km: t[0] === 'R' ? Math.max(2, Math.round(t[2] * fac)) : km, minBici: 0, evento: null });
    }
  }
  function porFecha(dias, f) { for (var i = 0; i < dias.length; i++) if (dias[i].fecha === f) return dias[i]; return null; }

  /* ---------- 3. viaje ---------- */
  // Charlotte tiene bici y buen terreno: el Sugar Creek Greenway (Freedom Park → Pineville) es plano, ideal para velocidad, HIIT e intervalos;
  // cada sábado hay una salida única a un parque de montaña. Calidad por dow (0 = lunes) y plan.
  var GREENWAY = 'Sugar Creek Greenway (Freedom Park → Pineville)';
  var MONTANAS = ['Crowders Mountain State Park', 'U.S. National Whitewater Center (senderos)'];
  var CALIDAD_CLT = {
    estructurado: { 1: ['Q', 'Q AM · tempo en el ' + GREENWAY, 7], 3: ['H', 'HIIT AM · repeticiones en el ' + GREENWAY, 7], 5: ['T', null, 9] },
    intermedio: { 1: ['H', 'HIIT AM · repeticiones en el ' + GREENWAY, 8], 3: ['Q', 'Q AM · tempo en el ' + GREENWAY, 8], 4: ['S', 'Sprints AM · rectas del ' + GREENWAY, 6], 5: ['T', null, 10] },
    brutal: { 0: ['Q', 'Q AM · tempo en el ' + GREENWAY, 9], 2: ['H', 'HIIT AM · repeticiones en el ' + GREENWAY, 9], 4: ['S', 'Sprints AM · rectas del ' + GREENWAY, 7], 5: ['T', null, 12] }
  };
  // Frío en Charlotte (el usuario, 27 nov): de lunes a viernes, mañanas bajo cero o cerca, y el trabajo de 10:00 a 19:00. La bici
  // sale de entre semana y va al mediodía del fin de semana (12–15 h, lo más templado); correr sigue por la mañana con capas.
  // Para volver al esquema anterior: FRIO.activo = false.
  var FRIO = { activo: true, desde: '2026-11-27', regla: 'bici sólo si la sensación térmica a 25 km/h pasa de −5 °C y no hay hielo; si no, trote o trail' };
  var BICI_CLT = { estructurado: [4, 50], intermedio: [2, 45], brutal: [1, 60] };   // [dow, minutos]
  function aplicarViaje(id, dias) {
    var semMonte = 0;
    dias.forEach(function (d) {
      if (d.fecha < VIAJE.ida || d.fecha > VIAJE.vuelta) return;
      d.viaje = 'charlotte';
      if (d.evento || d.fecha === VIAJE.ida || d.fecha === VIAJE.vuelta || AGENDA[d.fecha]) return;
      var w = DT.dowMon0(DT.d(d.fecha)), fz = RE_FZ.exec(d.sesion || ''), cal = CALIDAD_CLT[id][w], bici = BICI_CLT[id];
      var fzTxt = fz ? ' + fuerza ' + fz[1].toUpperCase() + (/fuerza [ABC] PM/i.test(d.sesion) ? ' PM' : '') : '';
      if (cal) {
        d.tipo = cal[0]; d.km = cal[2]; d.minBici = 0;
        if (cal[0] === 'T') {
          var m = MONTANAS[semMonte++ % MONTANAS.length];
          if (/Whitewater/.test(m) && FRIO.activo && d.fecha >= FRIO.desde) {   // con frío, este sábado es el de la bici, al mediodía
            d.tipo = 'F'; d.km = 4; d.minBici = 75;
            d.sesion = 'Bici al mediodía (12:00–15:00, lo más templado): 15 min suave + 3 × 8 min fuerte (FC 158–168, o «difícil pero sostenible» si el pulso de muñeca falla) con 3 min suave + resto Z2, y después 20–30 min de trote en tierra (Revolution Park). Regla: ' + FRIO.regla;
            d.lugar = 'Irwin Creek / Sugar Creek Greenway al mediodía. Guantes gruesos, cubrezapatillas, cortavientos y algo seco para el trote de después.';
          } else if (/Whitewater/.test(m)) {   // a ~20 km de Barfield Dr: se llega en bici (senderos gratis; el parking sólo si vas en coche)
            d.minBici = 120;
            d.sesion = 'Bici + trail: ~1 h en bici hasta el ' + m + ' (de día, sin avenidas grandes), 60–90 min de trail (subidas caminando fuerte, bajadas con pasos cortos) y vuelta en bici · plan B: en coche con la familia';
            d.lugar = m + ': senderos gratis; sólo cuesta el parking si vas en coche. Lleva agua, algo de comer y luz trasera para la vuelta.';
          } else {
            d.sesion = 'Trail de montaña: ' + m + ' (≈50 km, en coche y con la familia): 1 h 30–2 h en pie, subidas caminando fuerte y bajadas técnicas';
            d.lugar = m + '. Sal temprano: el desnivel manda, no el ritmo.';
          }
        } else { d.sesion = cal[1] + fzTxt; d.lugar = GREENWAY + ': tramo plano y sin cruces, el mejor lugar de Charlotte para velocidad. Calienta 2 km, lo duro en el tramo recto y vuelve trotando.'; }
      } else if (w === bici[0] && (d.tipo === 'E' || d.tipo === 'R') && !d.hito && FRIO.activo && d.fecha >= FRIO.desde) {
        d.sesion = d.tipo + fzTxt + ' (la bici de la semana pasa al mediodía del fin de semana por el frío)';
      } else if (w === bici[0] && (d.tipo === 'E' || d.tipo === 'R') && !d.hito) {
        d.minBici = bici[1]; d.sesion = d.tipo + ' + bici por el ' + GREENWAY + ': 10 min suave + 3 × 8 min fuerte (FC 158–168) con 3 min suave + resto Z2' + fzTxt;   // la intensidad conserva la forma de bici en Charlotte
        d.lugar = 'Bici de Freedom Park a Pineville por el Sugar Creek Greenway (ida y vuelta); ajusta el retorno a los minutos del plan.';
      }
      if (d.tipo === 'E' && w === 2 && !d.hito && !d.minBici) {   // trail corto entre semana, dentro de 6:00–9:30 de Charlotte
        d.sesion += ' · trote en tierra: Revolution Park (≈3 km de sendero) o Renaissance Park (≈6 km), ya con luz (amanece ~7:20; antes, greenway iluminado)';
      }
      if (d.tipo === 'L' && /^L$/.test(d.sesion || '')) {
        d.sesion = 'L · tirada larga en el ' + GREENWAY + ' a 6:30–7:00/km con FC baja; agua y algo de comer si pasa de 75 min';
      }
      if (DUROS[d.tipo] && !d.evento) {
        d.recordatorio = d.tipo === 'L'
          ? 'Largo el fin de semana a las 7:00 hora de Charlotte: sin trabajo, sin prisa.'
          : 'Calidad de atletismo por la MAÑANA (6:00–7:15, hora de Charlotte). Por la noche, sólo lo suave.';
      }
    });
    var ida = porFecha(dias, VIAJE.ida), vuelta = porFecha(dias, VIAJE.vuelta);
    if (ida) {
      ida.tipo = 'R'; ida.minBici = 0; ida.km = 3; ida.evento = null; ida.hito = 'vuelo';
      ida.sesion = 'Vuelo a Charlotte (aterrizas 15:27) · trote suave de noche, desde las 18:00';
      ida.recordatorio = 'Mañana en Charlotte empieza la rutina: calidad de atletismo por la MAÑANA (6:00). Hoy sólo el trote de la noche, mínimo la milla.';
    }
    if (vuelta) {
      vuelta.tipo = 'R'; vuelta.minBici = 0; vuelta.km = 3; vuelta.evento = null; vuelta.hito = 'regreso';
      vuelta.sesion = 'R AM 6:00 en Charlotte · vuelo 14:00 · milla de la racha al llegar a Retalhuleu (~22:00)';
      vuelta.recordatorio = 'Si la racha sigue, la milla se corre al llegar (hacia las 22:00 de Guatemala). Si el vuelo se atrasa, corre la milla en la terminal o en el hotel de escala.';
    }
    var pre = porFecha(dias, '2026-11-24');
    if (pre) pre.recordatorio = 'Mañana vuelas a Charlotte. Deja lista la ropa de correr para el día siguiente a las 6:00 y reserva el trote de la noche.';
    var sil = porFecha(dias, FIN_VERANO);
    if (sil) sil.hito = 'hora';
  }

  /* ---------- 2. racha ---------- */
  function aplicarRacha(dias) {
    dias.forEach(function (d) {
      d.racha = 1;   // la racha sigue tras el hito 365: nunca opcional, nunca día en cero
      if (d.tipo === 'D') {
        d.tipo = 'R'; d.km = RACHA.milla; d.minBici = 0;
        d.sesion = 'Día mínimo de la racha (1,6 km, caminando vale) + movilidad: recuperación dentro de la racha, sin forzar';
      } else if (!(d.km >= RACHA.milla)) {
        d.km = RACHA.milla;
      }
    });
  }

  /* ---------- 4. natación opcional y boxeo ---------- */
  function semanas(dias) {
    var mapa = {}, orden = [];
    dias.forEach(function (d, i) {
      if (d.fecha < DESDE_EXTRAS) return;
      var f = DT.d(d.fecha), lunes = DT.iso(DT.addDays(f, -DT.dowMon0(f)));
      if (!mapa[lunes]) { mapa[lunes] = []; orden.push(lunes); }
      mapa[lunes].push(i);
    });
    return orden.map(function (l) { return mapa[l]; });
  }
  function dow(d) { return DT.dowMon0(DT.d(d.fecha)); }
  function sinFuerza(d) { return !RE_FZ.test(d.sesion || ''); }
  function aplicarExtras(id, dias) {
    semanas(dias).forEach(function (idx) {
      var sem = idx.map(function (i) { return dias[i]; });
      // natación: un día de recuperación (o fácil) a media semana, sin competencia ni vuelo; fuera en Charlotte/ene (vuelve en feb 2027)
      var cand = sem.filter(function (d) { return !d.evento && !d.hito && (d.tipo === 'R' || d.tipo === 'E') && d.fecha >= DESDE_EXTRAS && (d.fecha < '2026-11-25' || d.fecha >= '2027-02-01'); });
      cand.sort(function (a, b) {
        var pa = (a.tipo === 'R' ? 0 : 3) + (sinFuerza(a) ? 0 : 1.5) + Math.abs(dow(a) - 2) * 0.5;
        var pb = (b.tipo === 'R' ? 0 : 3) + (sinFuerza(b) ? 0 : 1.5) + Math.abs(dow(b) - 2) * 0.5;
        return pa - pb;
      });
      var nado = cand[0];
      if (nado) { nado.nat = 30; nado.sesion += ' + natación opcional 30 min'; }
      // boxeo (fuerza C, 20 min): una vez por semana, dos en el camino brutal, lejos de la calidad y de la natación
      var veces = sem.filter(function (d) { return /fuerza C/i.test(d.sesion || ''); }).length, meta = id === 'brutal' ? 2 : 1;
      var libres = sem.filter(function (d) {
        return d !== nado && !d.evento && !d.hito && sinFuerza(d) && (d.tipo === 'E' || d.tipo === 'R' || d.tipo === 'B') && d.fecha >= DESDE_EXTRAS;
      });
      libres.sort(function (a, b) { return Math.abs(dow(a) - 4) - Math.abs(dow(b) - 4); });   // prefiere viernes/jueves…
      var usados = [];
      while (veces < meta && libres.length) {
        var d = libres.shift();
        if (usados.some(function (u) { return Math.abs(dow(u) - dow(d)) < 2; })) continue;
        d.sesion += ' + fuerza C PM'; usados.push(d); veces++;
      }
    });
  }

  /* Prevención (espalda baja y equilibrio): lunes, miércoles y viernes (espalda), jueves y sábado (equilibrio),
     y al terminar cada MTB larga. Nunca en días de vuelo. */
  var DESDE_PREV = '2026-10-19', MTB_LARGAS = { rodada100: 1, colomba: 1, campana: 1, senderos: 1, xab: 1 };
  function aplicarPrevencion(dias) {
    dias.forEach(function (d) {
      if (d.fecha < DESDE_PREV || d.hito || /prevención lumbar|equilibrio 10 min/i.test(d.sesion || '')) return;
      var w = dow(d);
      if (d.evento && MTB_LARGAS[d.evento]) d.sesion += ' + prevención lumbar 12 min al terminar';
      else if (!d.evento && (w === 0 || w === 2 || w === 4)) d.sesion += ' + prevención lumbar 12 min';
      else if (!d.evento && (w === 3 || w === 5)) d.sesion += ' + equilibrio 10 min';
    });
  }

  /* V-taper (desde el 30 oct): trabajo diario de dorsales y hombros, 5–14 min, sin tocar el pie. Lunes y jueves V (dorsales + lateral),
     martes y viernes W (posterior + lateral + postura), miércoles y sábado L (sólo laterales); domingo libre. Los días de fuerza B/U ya llevan
     remo y dominadas, así que sólo suman laterales; la víspera y el día siguiente a un evento, también. Se registra a mano en «Cuerpo y ciencia» (vtaper.js). */
  var VT_DESDE = '2026-10-30', VT_RUT = ['V', 'W', 'L', 'V', 'W', 'L', null];
  function aplicarVTaper(dias) {
    dias.forEach(function (d, i) {
      if (d.fecha < VT_DESDE || d.evento || d.hito) return;
      // Si la fila de AGENDA ya trae el V-taper escrito (p. ej. un domingo pedido a mano), sólo se marca el icono.
      var ya = /V-taper \d+ min \((dorsales|hombro posterior|laterales)/.exec(d.sesion || '');
      if (ya) { d.vt = ya[1] === 'dorsales' ? 'V' : ya[1] === 'laterales' ? 'L' : 'W'; return; }
      var r = VT_RUT[dow(d)], sig = dias[i + 1], ant = dias[i - 1];
      if (!r) return;
      if (/fuerza [BUK]/i.test(d.sesion || '')) r = 'L';
      if ((sig && sig.evento) || (ant && ant.evento && MTB_LARGAS[ant.evento])) r = 'L';
      d.vt = r;
      d.sesion += ' + V-taper ' + P.RUTINAS[r].min + ' min (' + (r === 'V' ? 'dorsales' : r === 'W' ? 'hombro posterior y postura' : 'laterales') + (d.viaje === 'charlotte' && SIN_PESAS ? '; sin pesas: botellas, mochila o banda' : '') + ')';
    });
  }

  /* Golpe en el pie (20 oct): se pausan la calidad y la fuerza que carga el pie. 21–25 oct: milla lenta o caminata, core sin carga y,
     si no duele, trote corto el fin de semana. 26–28 oct: sólo fácil (la calidad vuelve el 29 si no hay dolor). */
  var LESION = { desde: '2026-10-21', hasta: '2026-10-25', vuelta: '2026-10-28' };
  var LESION_TXT = {
    '2026-10-21': ['Milla de la racha LENTA o caminada (pie golpeado): sin cojear, sin forzar', 'Sin intervalos hoy. Si al apoyar el pie duele o cojeas, camina la milla. Mira las señales de alarma en «Espalda y equilibrio».'],
    '2026-10-22': ['Milla lenta o caminata + core sin cargar el pie 15 min + prevención lumbar 12 min', null],
    '2026-10-23': ['Milla lenta o caminata + natación opcional 30 min (sin empujar la pared con el pie) + prevención lumbar 12 min', null],
    '2026-10-24': ['Prueba del pie: trote suave 2 km si llevas 2 días caminando sin dolor; si no, otra milla lenta + core sin cargar el pie 15 min', 'Si el dolor es mayor a 3/10 o cojeas, para y camina.'],
    '2026-10-25': ['Trote fácil de 3 km sólo si el pie está sin dolor; si no, la milla lenta', 'Si hay hinchazón, moretón grande o dolor al apoyar, no corras y consulta.']
  };
  function aplicarLesion(dias) {
    dias.forEach(function (d) {
      if (d.fecha < LESION.desde || d.hito || d.evento) return;
      if (d.fecha <= LESION.hasta) {
        var t = LESION_TXT[d.fecha];
        d.tipo = 'R'; d.minBici = 0; d.km = d.fecha === '2026-10-24' ? 2 : d.fecha === '2026-10-25' ? 3 : 1.6;
        d.sesion = t[0] + (d.nat && !/natación/.test(t[0]) ? ' + natación opcional ' + d.nat + ' min' : '');
        if (t[1]) d.recordatorio = t[1];
        d.lesion = 1;
      } else if (d.fecha <= LESION.vuelta) {
        d.sesion = d.sesion.replace(/ [+] fuerza [AC]( PM)?/g, '');   // sin zancadas ni boxeo mientras vuelve el pie
        if (d.tipo === 'Q' || d.tipo === 'H' || d.tipo === 'S') { d.tipo = 'E'; d.km = 4; d.minBici = 0; d.sesion = 'Fácil 4 km, sin calidad (reintroducción tras el golpe en el pie)'; d.lesion = 1; }
        else if (d.tipo === 'F' || d.tipo === 'V') { d.tipo = 'B'; d.km = 1.6; d.minBici = 60; d.sesion = 'Bici Z2 suave 60 min, sin esfuerzos de pie (reintroducción) + milla de la racha'; d.lesion = 1; }
      } else if (d.fecha === '2026-10-29') {
        d.recordatorio = 'La calidad vuelve sólo si el pie lleva 2 días sin dolor al caminar y al trotar. Si no, haz el fácil y pospón.';
      }
    });
  }

  /* PAUSA GENERAL (21 oct 2026): posible fractura de un dedo del pie. NO se borra ni se reescribe nada del plan: cada día desde `desde`
     lleva `d.pausa = 1` y la portada, el calendario y las proyecciones lo muestran en gris y sin exigencia. Para reanudar, pon `activa: false`
     (o cambia `desde`/`hasta`). Las rutas de lesión de arriba siguen en el plan, listas para usarse cuando el médico lo autorice. */
  var PAUSA = { activa: false, desde: '2026-10-21', hasta: '2026-10-21',   // levantada el 22 oct: el pie mejora; sigue RETORNO
    motivo: 'Posible fractura de un dedo del pie: todo en pausa hasta la radiografía y el visto bueno del médico.' };
  /* RETORNO (22 oct–4 nov): el pie golpeado mejora (2 km caminando con algo de dolor, la bici sin dolor). Dos semanas iguales en los
     tres planes: la bici manda (calidad sentado, sin pararse sobre los pedales), la racha se cumple CAMINANDO (1,6–2 km), pesas sin
     cargar el pie (U) 3×/semana y boxeo sin desplazamiento (G) 2×/semana, un descanso los lunes. El trote vuelve como prueba el 31 oct
     y el 3 nov sólo con 2 días caminando sin dolor. Fila: [tipo, km a pie, min de bici, sesión, recordatorio, trote (1), natación (min)]. */
  var RETORNO_DESDE = '2026-10-22', RETORNO_HASTA = '2026-11-06';
  var RETORNO = {
    '2026-10-22': ['B', 2, 45, 'Bici Z2 suave 45 min + caminata 2 km + fuerza U PM', null],
    '2026-10-23': ['R', 2, 0, 'Caminata 2 km + fuerza G (boxeo sin desplazamiento) + prevención lumbar 12 min', null],
    '2026-10-24': ['F', 1.6, 75, 'Bici FTP sentado 2 × 12 min (75 min) + caminata 1,6 km + fuerza U PM', 'Toda la calidad sentado: nada de pararse sobre los pedales ni de sprints de pie.'],
    '2026-10-25': ['B', 1.6, 120, 'Rodada Z2 de 120 min, terreno suave y subidas sentado + caminata 1,6 km + prevención lumbar 12 min al terminar', null],
    '2026-10-26': ['B', 1.6, 66, 'AM: MTB suave 66 min (hecha) + PM 18:30: trote de la racha 1,6 km a ~9:00/km (dolor máx. 3/10) + prevención lumbar 12 min', 'Primer trote con el pie: si al día siguiente no hay más dolor, mañana se repite.', 1],
    '2026-10-27': ['F', 1.6, 60, 'AM 6:00: bici calidad 5 × 4 min fuerte (60 min), puedes pararte sobre los pedales si no duele + PM 18:30: trote de la racha 1,6 km + fuerza U (pesas sin cargar el pie)', 'Sólo dos citas hoy: la bici de la mañana y el trote + pesas de la noche, todo seguido.', 1],
    '2026-10-28': ['B', 1.6, 60, 'AM 6:00: bici Z2 60 min + PM 18:30: trote de la racha 1,6 km + prevención lumbar 12 min', null, 1],
    '2026-10-29': ['F', 1.6, 60, 'AM 6:00: bici calidad 6 × 3 min fuerte (60 min) + PM 18:30: trote de la racha 1,6 km + fuerza U (pesas sin cargar el pie)', null, 1],
    '2026-10-30': ['B', 1.6, 120, 'AM 6:00: MTB Z2 ~30 km con ~500 m D+ (unas 2 h, subidas sentado y conversando, sin series) + PM: trote de la racha 1,6 km (mínimo: llega la familia)', 'A dos días de los 100 km: rodada de fondo, no de calidad. Si en una subida no puedes hablar, baja el ritmo. Come y bebe durante la salida como ensayo del domingo.', 1],
    '2026-10-31': ['R', 1.6, 0, 'Trote de la racha 1,6 km (mínimo) + natación recreativa con la familia (sin series)', 'Día de familia en Retalhuleu: nada más. Carga de carbohidrato, sombra y agua. Mañana salida a las 6:00: cena temprano, bidones con sodio, ropa lista y a dormir antes de las 21:00. Fin del horario de verano de Utah.', 1, 30],
    '2026-11-02': ['E', 4, 0, 'AM 5:30: trote fácil 4 km a ~8:30/km (piernas sueltas tras los 100 km) + PM 18:30: fuerza U (pesas sin cargar el pie) + core 15 min', 'Vuelve el entrenamiento en serio. Si las piernas siguen muy pesadas o el pie molesta, recorta a la milla de la racha y deja las pesas.', 1],
    '2026-11-03': ['F', 1.6, 60, 'AM 5:30: bici calidad 5 × 4 min fuerte (60 min) + PM 18:30: trote de la racha 1,6 km + prevención lumbar 12 min', 'Calidades de la semana: hoy, la activación del jueves y Campanabaj el domingo.', 1],
    '2026-11-04': ['E', 5, 0, 'AM 5:30: trote fácil 5 km a ~8:30/km + PM 18:30: fuerza G (boxeo sin desplazamiento) + prevención lumbar 12 min', 'Si los trotes de esta semana van sin dolor, la calidad corriendo vuelve después de Campanabaj.', 1],
    '2026-11-05': ['B', 1.6, 45, 'AM 5:30: bici activación 45 min con 4 × 1 min fuerte (3 días antes de Campanabaj) + PM 18:30: trote de la racha 1,6 km + prevención lumbar 12 min', null, 1],
    '2026-11-06': ['R', 2, 0, 'Trote suave 2 km (racha) + prevención lumbar 12 min; revisa la bici, llantas y comida de la carrera', 'Víspera de la víspera: nada duro, duerme bien.', 1],
  };
  function aplicarRetorno(dias) {
    dias.forEach(function (d) {
      if (d.fecha < RETORNO_DESDE || d.evento) return;
      if (d.fecha > RETORNO_HASTA) return;
      var r = RETORNO[d.fecha]; if (!r) return;
      ponerFila(d, r); d.caminar = r[5] ? 0 : r[1]; d.retorno = 1; delete d.lesion;
    });
  }
  function ponerFila(d, r) {
    d.tipo = r[0]; d.km = r[1]; d.minBici = r[2]; d.sesion = r[3]; d.recordatorio = [d.hito ? d.recordatorio : null, r[4]].filter(Boolean).join(' · ') || null;
    d.nat = r[6] || 0;
  }

  /* AGENDA (6 nov): la vida real de aquí al regreso, igual en los tres planes. Noviembre encadena cuatro eventos (Campanabaj 8, Entre
     Senderos 15, Guatemágica 21 sin buscar marca y Sibaná 22); los lunes no son de paseo (bici Z2 con trabajo + trote + fuerza). El 24 y el
     25 nov, viaje a la capital y a Charlotte: sólo la milla segura. El 26, Thanksgiving: bici de ruta en el Sugar Creek Greenway. Del 14 ene en
     adelante, la rutina del colegio (RUTINA_ENE). Fila: [tipo, km a pie, min de bici, sesión, recordatorio, -, natación (min)]. */
  var AGENDA = {
    '2026-11-07': ['B', 1.6, 180, 'MTB 3 h con ~700 m D+ en Z2 (víspera de Campanabaj: conversando, subidas sentado, sin atacar) + PM: trote de la racha 1,6 km', 'Mañana Campanabaj (32 km, 1.000 m, técnico, lodo y frío): hoy come carbohidrato en cada comida y 60 g/h en la salida. Deja lista la ropa de frío, guantes largos, impermeable ligero, luz y la llanta con agarre. A dormir temprano.'],
    '2026-11-09': ['B', 4, 75, 'AM 5:30: bici Z2 75 min con 6 × 30 s a cadencia alta (no es un paseo) + PM 18:30: trote 4 km fácil + fuerza B', 'Lunes de trabajo, no de recuperación muy suave: si las piernas siguen cargadas de Campanabaj, quita los 30 s y deja el resto.'],
    '2026-11-10': ['B', 3, 180, 'AM 6:00–9:00: MTB ~30 km con ~480 m D+ (Z2 con las subidas firmes, no a fondo: ayer fue Candelaria full gas) + PM 18:30: trote 3 km + fuerza A', 'Llevas 15 días seguidos de bici: hoy las subidas con ritmo, el llano suave. Come durante la salida.'],
    '2026-11-11': ['L', 4, 60, 'AM 5:30: bici Z2 60 min, de verdad suave (FC por debajo de ~130) + PM 18:30: trote 4 km fácil + fuerza B', 'Tres días seguidos fuertes (Campanabaj, Candelaria a fondo y la MTB del 10 con FC máx. 193): hoy se absorbe. Los 30/15 pasan al jueves.'],
    '2026-11-12': ['L', 3, 45, 'Sin entreno duro (los 30/15 se quitan): bici suave 45 min en Z1–Z2 si te apetece + PM 18:30: trote 3 km fácil + prevención lumbar 12 min', 'Paraste lo duro y es lo correcto: el bloque de 26 oct–10 nov ya está hecho. Hasta el domingo se trata de llegar fresco, no de ganar forma.'],
    '2026-11-13': ['L', 3, 50, 'AM 5:30: bici Z2 50 min con 3 × 1 min a ritmo de subida (sólo para despertar las piernas) + PM 18:30: trote 3 km fácil; revisa la bici para Entre Senderos', 'Pastillas (la bajada larga es en asfalto), cadena, presión para piedra, repuestos y la comida de 5 h listos hoy. Sin pesas de pierna.'],
    '2026-11-14': ['R', 2, 30, 'AM: bici 30 min con 3 × 1 min fuerte (activación) + trote 2 km suave; prepara la comida de 5 h', 'Mañana Entre Senderos (50 km de montaña, 1.100 m, ~5 h, a tu ritmo): 300 g de carbohidrato repartidos para la salida (geles, barras, bebida con sodio). Cena temprano.'],
    '2026-11-16': ['B', 4, 75, 'AM 5:30: bici Z2 75 min con 6 × 30 s a cadencia alta + PM 18:30: trote 4 km fácil + fuerza B (2 rondas)', 'Lunes sin paseo, pero tras 5 h de montaña: si las piernas no responden, deja la bici en 45 min.'],
    '2026-11-17': ['L', 5, 60, 'AM: MTB del hito de 10.000 km (hecha) + PM 18:30: trote fácil 4–5 km a 7:00–7:30/km con FC por debajo de 140; opcional 4 × 20 s sueltos al final; sin pesas', 'Cambiado de calidad a fácil: era el cuarto día fuerte seguido (Entre Senderos, Candelaria y FC 148 con 118 W esta mañana). Las series a 6:10–6:15 son más rápidas que tu ritmo de 10K y hoy sólo sumarían fatiga antes de la Guatemágica.'],
    '2026-11-18': ['L', 3, 40, 'AM: bici Z1 40 min o descanso (FC por debajo de 125) + PM 18:30: trote 3 km fácil + prevención lumbar 12 min', 'Descanso de verdad: Entre Senderos, Candelaria y la MTB del 17 seguidos. Sin intervalos. Desde hoy, carbohidrato normal-alto, 2–3 l de agua y a dormir temprano.'],
    '2026-11-20': ['R', 2, 40, 'AM: bici suave 40 min + PM: trote 2 km + 4 rectas de 20 s (víspera de la Guatemágica) + revisa la bici para Sibaná', 'Mañana 15K a las 19:00 (~6:00/km) y el domingo Sibaná a las 8:00: deja la mochila de la MTB lista desde hoy.'],
    '2026-11-23': ['B', 3, 60, 'AM: rodada social 60–75 min sin sprints, en llano y en Z1–Z2 (FC por debajo de ~135; deja ir los segmentos). Candelaria no: tu «recuperación» en Candelaria del 16 nov dio esfuerzo relativo 142 · PM: trote fácil 3–5 km (FC < 130) sólo si el pie derecho no duele al caminar; si molesta, basta la milla. Sin fuerza de pierna; empieza a hacer maletas', 'Llevas ocho días sin un día suave y el sábado y el domingo sumaron un esfuerzo relativo de unos 550. Hoy se gana descansando: el corazón ya se recuperó (FC 125 anoche), los cuádriceps y el pie no. Ajusta la lazada de la zapatilla derecha antes del trote.'],
    '2026-11-24': ['R', 3, 0, 'AM: trote corto de 3 km fácil (o la milla si el pie molesta), sin bici · PM: viaje a la Ciudad de Guatemala (duermes allí)', 'Mañana te levantas a las 3:00 y el vuelo sale a las 6:00: ropa de correr en el equipaje de mano, cena temprano y a dormir antes de las 21:00. Mete las zapatillas que mejor te ajustan.'],
    '2026-11-25': ['R', 1.6, 0, 'Vuelo a Charlotte: despierta 3:00, despega 6:00 de Guatemala (7:00 de Charlotte) · por la noche la milla mínima en Charlotte', 'Día largo y con poco sueño: sólo la milla. Mañana Thanksgiving.'],
    '2026-11-26': ['B', 5, 60, 'Thanksgiving: bici corta ~60 min alrededor de Revolution Park + trote 5 km (unas millas)', 'Día de familia: entrena temprano y llega a la cena. Charlotte va una hora por delante de Guatemala.'],
    '2026-11-27': ['R', 3.5, 0, 'Trote 3–5 km al mediodía (sin bici larga por el frío: la bici pasa al fin de semana al mediodía)', 'Ajuste por frío acordado el 27 nov: entre semana sólo correr; la bici, sábados al mediodía si la sensación térmica a 25 km/h pasa de −5 °C.'],
    '2026-11-28': ['B', 5, 60, 'Mediodía (12:00–15:00): bici 45–60 min en Z2 por el Irwin Creek Greenway sólo si la sensación térmica a 25 km/h pasa de −5 °C y no hay hielo; después, trote 5 km fácil. Si hace demasiado frío: sólo el trote, por la mañana o al mediodía', 'Con frío, guíate por ritmo y sensación: el pulso de muñeca falla (el 26 marcó 173 a 6:26/km).'],
    '2026-11-29': ['R', 2, 0, 'Trote suave de recuperación 2 km por resfriado (reemplaza al trail de 60 min)', 'Con congestión y agenda familiar, basta un trote corto en Z1 y retomar progresivo el lunes.'],
    '2026-11-30': ['R', 3, 0, 'Trote corto 3 km suave + fuerza K (banda de resistencia y peso corporal, sin llegar al fallo)', 'Recupera tras el resfriado del domingo antes de retomar el bloque matutino el martes.'],
    '2026-12-01': ['Q', 7, 0, 'AM 6:00–10:00 (antes del trabajo): calidad a pie en el Greenway (o E 6 km si las piernas quedaron cargadas)', 'Ventana matutina 6:00–10:00 antes de trabajar (8:00 Utah); calienta 10 min en casa si hace frío.'],
    '2026-12-02': ['E', 5, 0, 'Trote fácil 5 km en Z2 + fuerza K (banda de resistencia y peso corporal, sin pasar piernas al fallo)', 'Mantén V-taper, banda/pesas y prevención lumbar cuando puedas sin pasar piernas al fallo. Jueves y viernes sin bici antes del test del sábado 5 (22 °C).'],
    '2026-12-03': ['E', 6, 0, 'Tarde (12:00–17:00, 15–17 °C): trote fácil 5–6 km en Z2 con la banda de pecho · la mañana de 3 °C se salta sin bici (calidad H sustituida por suave antes del test del sábado 5) · pendientes de ayer, sin quitar: fuerza K (banda y peso corporal) + prevención lumbar 12 min + equilibrio 10 min', 'La mañana empezó a 3 °C (sensación −0,1 °C) y al mediodía sube a 15 °C: si sales, que sea a correr por la tarde. Si no sales, sólo la milla de la racha. Jueves y viernes sin bici; el sábado 5 (22 °C) es la referencia de bici 1.'],
    '2026-12-04': ['B', 7, 60, 'Bici suave ~60 min en Z1–Z2 + trote 7 km (4+ mi) · pendientes: fuerza K (banda y peso corporal, sin pasar piernas al fallo)', 'Si mañana vas al Parkrun + 2 h de bici, no cargues piernas hoy en fuerza K. Calienta en casa 10 min antes de salir en frío.'],
    '2026-12-06': ['R', 4, 0, 'Sin bici · R: trote muy suave 3–5 km a 6:45–7:15/km por sensación (puede ser de noche; si las piernas siguen pesadas, sólo la milla de la racha) + fuerza K sólo tren superior y core con banda (flexiones, remo con banda o toalla, face pull, plancha; sin búlgaras ni zancadas) + prevención lumbar 12 min + V-taper 12 min (hombro posterior y postura; sin pesas: botellas, mochila o banda)', 'Piernas cargadas tras el Parkrun (23:44) + 32 km de bici: hoy nada de bici ni de pierna en la fuerza. Si corres de noche: desde las 18:00 sube la probabilidad de lluvia (30 % → ~70 % a las 20–22 h) con viento de 20–25 km/h y ~19 °C; luz frontal o ropa reflectante. La tirada larga se aplaza; la calidad vuelve el martes.'],
        '2026-12-29': ['Q', 7, 0, 'FIRMA #1 bloqueada 3×6 (texto canónico en el registro CALIDAD_BLOQUEADA)', 'Protección 48 h.'],
    '2026-12-27': ['L', 8, 0, 'Fácil 8 km techo 6:30/km · dos días antes de la firma bloqueada del martes 29; mañana es la víspera protegida', 'Resistencia primero sin robar la firma bloqueada del martes 29.'],
    '2027-01-03': ['L', 10, 0, 'Largo 10 km fácil techo 6:40/km · precio 1 ficha etiquetada largo', 'Semana 28 dic–3 ene cierra en 3 fichas: firma 1 + largo 1 + libre 1.'],
    '2027-01-02': ['B', 3, 75, 'Aventura media: bici Z2 75 min técnica/escalada suave + suelo racha · SIN referencia a tope (cancelada: robaría firma y largo) · precio 0,5 ficha libre', 'Sin A en enero: la referencia a tope queda fuera; escalada repetible a igual RPE sí cuenta.'],
    '2026-12-07': ['R', 1.6, 0, 'AM: MTB suave (hecha) · PM: sólo la milla de la racha muy suave (para si el isquio izquierdo tira) + fuerza K de tren superior y core con banda (remo, face pull, flexiones, press Pallof, plancha; nada de peso muerto, puente a una pierna ni zancadas)', 'El isquiotibial izquierdo se siente cargado tras la MTB: hoy no se estira fuerte ni se hacen rectas. Si al caminar rápido o subir escaleras hay dolor punzante, un tirón o moretón, no corras y consúltalo. La referencia de bici 1 sigue el sábado 12 al mediodía.'],
    '2026-12-08': ['E', 4, 0, 'Trote fácil 4–5 km a 6:30–7:00/km sólo si el isquio izquierdo está normal (sin dolor al caminar rápido ni en el puente de glúteo a dos piernas); si sigue cargado, la milla · sin series ni rectas esta semana + prevención lumbar 12 min', 'La calidad del martes se quita: con el isquio cargado, la velocidad es lo que más lo arriesga, y el sábado 12 es la referencia de bici (piernas frescas).'],
    '2026-12-09': ['R', 2, 0, 'AM: bici South End (hecha, fuera de plan) · PM: trote corto de la racha, 2 km (hecho: la rodilla se quejó con el frío al final) · sin 5 km hoy · fuerza K sólo tren superior y core con banda, sin flexión de rodilla cargada', 'Rodilla: información general, no diagnóstico. Hoy hielo o frío local 10–15 min si molesta, y nada de estirarla a la fuerza. Si mañana hay hinchazón, bloqueo, sensación de que falla o duele al bajar escaleras, no corras y consúltalo.'],
    '2026-12-10': ['E', 5, 0, 'Día de logística con tu suegro, sin bici · la racha donde estés (hecha en Hickory, junto al lago: 5,01 km con calentamiento caminando, 2 km de paseo y 3 km de trote suave a ~6:50/km, sin molestia en la rodilla)', 'La rodilla respondió: el masaje de ayer alivió y el calentamiento en movimiento hizo su trabajo. Esa es la rutina con frío desde hoy: 10 min de calentar antes de trotar.'],
    '2026-12-11': ['B', 3, 45, 'AM: bici suave 45–60 min en Z1–Z2 (FC por debajo de ~135), mejor desde las 10:00 (8 °C, pero viento de 16–22 km/h: sensación de 4 °C; a las 7:00 hay 4 °C y sensación de 1 °C) · malla larga sobre las rodillas, guantes y capa cortavientos · los primeros 10 min muy suaves son el calentamiento · sale contra el viento y vuelve con él a favor · PM: trote suave 3 km con pasos cortos (~160 ppm) tras 10 min de calentamiento, o la milla si la rodilla protesta (hecho: bici de ruta 66 min a FC 113 a las 8:20 + 5,16 km a 6:33/km con cadencia ~164 al anochecer, frenando en los km 2–3 al sentir la rodilla y sin molestia después)', 'Si en los 10 min suaves la rodilla duele al pedalear, vuelve a casa y deja sólo la milla. No es la referencia de bici: ésa pasa al sábado 19.'],
    '2026-12-12': ['R', 1.6, 0, 'Sin Parkrun · AM: trabajo con tu suegro (cuenta como carga: desayuna bien, bebe agua; al cargar, rodillas dobladas y espalda neutra) · Tarde 14:00–16:00 (12–13 °C, viento ~10 km/h, seco; anochece 17:11): 10 min de calentamiento en movimiento y después la milla o 5 km fáciles a 6:45–7:15/km, según cómo llegues del trabajo (mejor la milla o 3 km: llevas tres días seguidos de 5 km) (hecho: 5,00 km a las 18:51 en progresión, 7:48 → 6:20/km, sin bici) · sin la bici opcional: el domingo es el primer largo desde la Guatemágica', 'La referencia de bici 1 pasa al sábado 19 por la tarde: hoy no hay piernas frescas (trabajo por la mañana y bici el viernes). Mañana vuelve el plan con el largo: si el trabajo fue duro, mejor la milla hoy.'],
    '2026-12-13': ['L', 10, 0, 'Largo 9–11 km a 6:45–7:15/km entre las 9:00 y las 12:00 (7–13 °C; lluvia probable desde las 14:00) · sin acelerar al final y frenando en las bajadas · agua y algo de comer si pasa de 75 min (no salió: bici 33 min en Z1 + 5,29 km a 6:15/km por la tarde; el largo pasa al domingo 20 en Utah)', 'Primer largo desde la Guatemágica (15 km, 21 nov) y con la rodilla recién tranquila: más lento que tu fácil de siempre y con 10 min de calentamiento caminando antes de empezar (a las 9:00 hay ~8 °C). Si la rodilla o el isquio izquierdo tiran, corta en 6 km y vuelve caminando.'],
    '2026-12-14': ['R', 5, 0, 'Fácil 5 km a 6:45–7:15/km antes del trabajo (7:30–9:30; 15 °C, lluvia casi segura hasta las 10:00: capa ligera, sin frío) o después de las 19:00 si llueve fuerte · sin el km rápido del final · PM: fuerza O (boxeo de sombra) 20 min · V-taper de dorsales en casa', 'HECHO (a las 18:00, 19 °C): 5,01 km a 5:06/km, FC 144, esfuerzo relativo 36; salió a ritmo de umbral, no fácil. Mañana es la primera calidad desde el Parkrun del 5 dic: hoy tocaba fácil de verdad.'],
    '2026-12-15': ['Q', 7, 0, 'CALIDAD 1 de la semana · umbral cómodo · 7:30–9:30 (≈15 °C y húmedo, lluvia posible; amanece 7:24): 10 min de calentamiento en casa + 15 min fácil + 4 rectas progresivas de 15 s (sin esprintar) + 3 × 6 min a 5:10–5:20/km con 2 min de trote + 10 min fácil · si el isquio o la rodilla avisan durante el calentamiento, o las piernas van pesadas tras el 5:06 del lunes, haz sólo 2 × 6 min y termina con fácil · techo 5:15/km: hoy ya demostraste que el ritmo está, no hace falta más', 'Es el día templado de la semana: aprovéchalo para la calidad. Umbral cómodo es 7 de 10, puedes decir frases cortas; si el reloj marca 5:05, frena. El pulso de muñeca no sirve para dosificar (el 13 dic dos relojes dieron hasta 26 pulsaciones de diferencia): ritmo y sensación. NO SALIÓ: a las 8:10, con 16 °C (la ventana templada), bici de 90 min por Elizabeth Park (29,6 km, FC 121); a las 20:46, con 7 °C, sensación 3 °C y viento de 18 km/h, 2,27 km fáciles de verdad (7:17/km). La calidad pasa al miércoles 16.'],
    '2026-12-16': ['Q', 7, 0, 'CALIDAD 1 de la semana (movida del martes) · umbral cómodo · sal a las 8:00 en punto, antes de que suba el viento (0–1 °C, sensación −3 °C, viento 5 km/h; a las 9:00 ya son 14 km/h) · sin bici antes: la bici del martes se comió la calidad · 10 min de calentamiento en casa + 15 min fácil (con este frío, los primeros 5 min a 7:30 o más lento) + 4 rectas progresivas de 15 s (sin esprintar) + 3 × 6 min a 5:15–5:25/km con 2 min de trote + 10 min fácil · si el isquio o la rodilla avisan en el calentamiento, haz 2 × 6 min y termina fácil · techo 5:10/km · cuello sobre la boca en las series · PM: prevención lumbar 12 min', 'Con 0 °C el mismo esfuerzo da unos segundos más por km que a 15 °C: el umbral cómodo es 7 de 10 (frases cortas), no un número. Mantén la ropa de 0–5 °C, guantes y gorro, y no te quites capas entre series: las recuperaciones son al trote, nunca parado. Es también el ensayo de ropa para el tempo del domingo en Utah. Al volver, ducha caliente y desayuno con proteína y carbohidrato antes del trabajo.'],
    '2026-12-17': ['R', 5, 0, 'Fácil 5 km a 6:45–7:15/km (sin un solo km por debajo de 6:30) a las 8:00–9:30 (0–2 °C, sensación −3 °C, viento flojo) con 10 min de calentamiento en movimiento · o a mediodía si el trabajo lo permite (7 °C) · fuerza K suave + prevención lumbar · sin cuestas esta semana', 'El fácil que protege la calidad de ayer y el viaje de mañana. Las cuestas salen de la semana: hacerlas hoy serían dos calidades seguidas con el isquio del 7 dic recién calmado, y el domingo en Utah ya está el tempo. Vuelven después de Utah, cuando el umbral no deje rastro (la regla del muro de ladrillos: un escalón a la vez).'],
    '2026-12-18': ['R', 1.6, 0, 'Viaje a Utah · por la mañana en Charlotte, antes de ir al aeropuerto (vuelo 14:00): la milla mínima o 2–3 km muy suaves tras 10 min de calentamiento · nada más: piernas sueltas para el viaje', 'Llegas a Salt Lake City a las 22:00 de allá (medianoche en Charlotte). En el avión, agua y levantarte cada hora: el aire de cabina y el de Utah son muy secos. Ropa de frío en el equipaje de mano: guantes, gorro, cuello, mallas y cortavientos.'],
    '2026-12-19': ['B', 1.6, 45, 'Utah, día 1 (West Jordan / Salt Lake City, ~1.300 m) · sin despertador tras la llegada · 12:00–15:00 (4–6 °C, viento flojo): bici compartida (GREENbike) 30–60 min por el centro en Z1, de paseo · la milla de la racha a la misma hora: la prueba de altura y frío, a ritmo de conversación y mirando cómo respiras · semáforo: verde = paseo Z1 un poco más largo, nunca intensidad la víspera del tempo; amarillo/rojo = milla mínima y a descansar · 18:00–22:00 fiesta de Navidad de la empresa', 'Primera prueba de altura: a 1.300 m el mismo ritmo cuesta algo más (el VO₂máx baja ≈ 6 % frente a Charlotte). Anota la sensación y la FC media de la milla para compararla con tus fáciles de Charlotte (~128–137). En la fiesta, agua entre copa y copa: alcohol + aire seco + altura deshidratan y empeoran el sueño, y mañana domingo es el tempo de Utah (hoy, fácil corto). La referencia de bici 1 pasa al 2 ene.'],
    '2026-12-20': ['B', 2.5, 240, 'AVENTURA UTAH · tempo reemplazado, no debido: racha fácil 1,6–2,5 km techo 6:30 + Oval exterior + Lodestone XC verde sin drops + canal/cementerio · precio: aventura grande 1 ficha flexible · viento SSE fuerte: sur contra viento, norte a favor; no vuelta oscura contra viento', 'Framework A (20 dic): aventura flexible elegida; la calidad bloqueada empieza el 29 dic y no se negocia. Hecho: racha día 349 + bici mixta sightseeing/XC; se juzga como aventura, con su precio en fichas.'],
    '2026-12-21': ['R', 2, 0, 'MANTENIMIENTO · suelo de racha 1,6–2,5 km caminar/trotar 6:45–7:30/km, nunca más rápido que 6:30, plano y despejado · sin rectas, bici ni fuerza · nieve mañana, almuerzo Mason, tour Vox, cena Nathan, apertura Bonjou Founding · precio 0 fichas; sin extra', 'El reto de hoy es llegar fresco a Nathan, no correr. Sólo una bandera médica estrecha cancela; mínimo caminando si no duele.'],
    '2026-12-22': ['R', 1.6, 0, 'Vuelta a Charlotte · Uber reservado 5:25 desde el Airbnb · vuelo AA 2066 a las 8:17 desde Salt Lake City a Dallas/Fort Worth, conexión AA 1121 y llegada a Charlotte 17:58 · al llegar por la noche, la milla mínima caminando/trotando en calle iluminada · nada más', 'Día de viaje tras Utah (ayer mantenimiento, sin calidad): agua en el vuelo y piernas en movimiento en la conexión. Mañana vuelve el fácil de Charlotte.'],
    '2027-01-09': ['B', 3, 90, 'Bici Z2 75–90 min sin referencia a tope (cancelada) + suelo racha · precio 0,5 ficha libre', 'Última semana en Charlotte (vuelta el 13 ene): proteger cuestas del 7 y largo del 10.'],
    '2027-01-04': ['R', 3, 0, 'R: trote 3 km fácil por la mañana · sin referencia de bici (cancelada el 2 ene: aventura media sin tope)', null],
    '2027-01-07': ['Q', 7, 0, 'Cuestas 6×45 s fuertes-relajadas, bajada caminando, dentro de fácil 7 km techo 6:30 · precio 1 ficha calidad · TT 5K cancelado: sin A en enero, el test fresco es el 10K del 23 feb', 'Calidad bloqueada de forma, no de marca: 6×45 s tal cual.'],
    '2027-01-30': ['B', 1.6, 75, 'Escalada repetible 2×8 min sub-umbral en la misma subida (sin FTP a tope: cancelado, sin potenciómetro es mantenimiento no A) + racha 1,6 km · precio 0,5 ficha libre', 'Mejora = más desnivel a igual FC/RPE, no un número inventado.'],
    '2027-01-15': ['E', 5, 45, 'Base en casa (Barrancas fuera del plan, decisión 16 dic): trote fácil 5 km a 6:45–7:15/km + bici Z2 45 min + fuerza B suave · semana normal de base/recuperación, sin víspera de evento', 'Reentrada al calor y a la rutina del colegio: volumen normal, nada que descargar. Si el viaje aún pesa, recorta la bici, no el sueño.'],
    '2027-01-16': ['B', 1.6, 120, 'Base de sábado: MTB Z2 2 h con subidas suaves a ritmo de conversación + milla de la racha · sin evento (Barrancas quedó fuera el 16 dic)', 'Sábado normal de base, no una prueba: come y bebe como en cualquier salida larga y termina con piernas para el largo fácil de mañana.'],
    '2027-01-18': ['E', 4, 45, 'Recuperación: trote 4 km fácil + bici Z1 45 min', 'Semana de la prueba de Candelaria (sábado 23): martes y jueves normales, viernes suave.'],
    '2027-02-04': ['E', 5, 45, 'Semana de Panajachel: trote 5 km fácil + bici 45 min con 3 × 1 min fuerte (sin HIIT largo)', 'El sábado Tecpanpana: desde hoy carbohidrato normal-alto y revisa la bici (pastillas, cubiertas, cambios).'],
    '2027-02-05': ['R', 1.6, 30, 'Viaje a Tecpán: bici 30 min soltando (si se puede) + milla de la racha; cena temprano', 'Altura: más agua, nada de alcohol y a dormir temprano. Ropa para el frío de la madrugada y de la bajada al lago.'],
    '2027-02-08': ['R', 3, 40, 'Recuperación tras Panajachel: bici Z1 40 min + trote 3 km muy suave', 'Dos días de montaña en altura: sin intensidad hasta el miércoles.'],
    '2027-01-22': ['R', 3, 30, 'Víspera de la prueba de Candelaria: trote 3 km suave + bici 30 min soltando con 3 × 1 min', 'Mañana prueba: menos de 6 h de bici en la semana, cena con carbohidrato, revisa la presión y carga la banda de pulso.'],
    '2027-01-23': ['F', 1.6, 90, 'Prueba de la ruta Candelaria (≈24 km, ≈500 m) a ritmo de prueba, 17:00–19:00, con banda de pulso y la misma presión + trote de la racha 1,6 km', 'Primera prueba en temporada seca. Meta: 19,5 km/h. Anota si llovió y regístrala; la página Ruta Candelaria la compara sola.'],
    '2027-01-14': ['E', 4, 45, 'Primer día en casa: trote fácil 4 km + bici Z1–Z2 45 min para soltar el viaje y empezar a sentir el calor · semana normal de base/recuperación (Barrancas fuera del plan)', 'Llegaste anoche a las 22:00 desde el frío: hidrátate con sal, duerme bien y retoma la rutina sin descargar para ningún evento.'],
  };
  /* Rutina del colegio (15 ene en adelante): la hija entra al colegio, así que se corre de 5:00 a 6:00 y la bici (ruta o MTB) va de noche;
     respaldo 7:00–9:00, porque el trabajo empieza a las 8:00 de Utah (9:00 en Guatemala). Lunes…domingo. */
  /* v0.60.0: máx. 2 calidades/semana y 3 fichas etiquetadas (1 calidad + 1 largo + 1 libre; fuerza 2x fuera).
     Antes sumaba 5 fichas y se comía la calidad que decía proteger. */
  var RUTINA_ENE = [
    ['E', 5, 0, 'AM 5:00–6:00: trote fácil 5 km techo 6:30 + prevención 12 min (víspera de firma protegida)'],
    ['E', 5, 0, 'AM 5:00–6:00: trote fácil 5 km techo 6:30 (la calidad de los martes sólo existe si el registro bloqueado la pone en esta fecha)'],
    ['E', 5, 45, 'AM 5:00–6:00: trote fácil 5 km + PM bici Z1–Z2 45 min + core'],
    ['E', 5, 0, 'AM 5:00–6:00: trote fácil 5 km + 4 rectas sueltas  · sin segunda calidad: la única calidad es la bloqueada del registro · PM fuerza B (protegida, no compra ni desplaza calidad)'],
    ['R', 3, 45, 'AM 5:00–6:00: trote suave 3 km + PM bici Z2 45 min (sin umbral: sería 3ª calidad)'],
    ['B', 1.6, 120, 'Aventura media MTB Z2 2 h técnica/escalada sin drops + racha 1,6 km · 0,5–1 ficha libre según desnivel; si es grande, el largo de mañana baja a B'],
    ['L', 11, 0, 'Largo corriendo 10–11 km fácil techo 6:40 desde las 7:00 · 1 ficha largo, +10 % máx. vs mayor de 30 días']
  ];
  var RUTINA_DESDE = '2027-01-15';
  /* Bloque Medio Maratón de Cobán (9 feb–29 may 2027, carrera el 30 may). Decidido el 7 dic 2026 tras revisar el plan del club Atletas
     Independientes de Retalhuleu (lun 5K, mar velocidad, mié 8K, jue repeticiones, vie trote, sáb descanso, dom 15K ≈ 47 km/sem sólo a pie).
     Se queda su esqueleto (largo el domingo, medio el miércoles, sábado sin correr fuerte) y se corrige lo que no encaja: 26,6 km/sem de
     media en las 16 semanas previas → se empieza en ~30 km con descarga cada 3–4 semanas y el largo nunca >10 % sobre el largo mayor de los 30 días previos (regla de la sesión única, no 10 %/sem); UNA calidad a pie (martes, sub-umbral) + Q2 rotando sólo si el largo va fácil,
     no dos (el límite es la resistencia, Riegel 5K→15K ≈ 1,21, no la velocidad); el largo sube de 10 a 18 km; se conservan 2 bicis y 2 fuerzas.
     Ritmos re-anclados (ciencia 16 dic): fácil 6:45–7:30/km con techo 6:30 (techo, no objetivo), sub-umbral 5:30–5:35 ganando 5:20 con series parejas (techo 5:20, sin permiso rutinario de 5:15), Q2 rotando VO2/cuestas desde feb/ritmo de media, intervalo ≈ 4:45/km sólo en semanas VO2,
     ritmo de media 5:40–5:50/km (≈ 2 h 00–2 h 03; se ajusta tras la prueba de 10K del 25 abr). Vive en Retalhuleu: calor y humedad,
     así que lo duro y el largo van temprano. El club entrena a las 17:00 en el CDAG, que choca con el trabajo (termina a las 18:00 de
     Guatemala hasta el 13 mar y a las 17:00 después): sirve para algún domingo, no para el día a día.
     Fila por semana (desde el lunes): [largo dom km, sesión de calidad del martes, km del martes, km del miércoles, km lun, km vie, min bici sáb, nota]. */
  var MEDIO = { desde: '2027-02-09', hasta: '2027-05-29', lunes0: '2027-02-08', carrera: '2027-05-30' };
  var MEDIO_SEM = [
    [10, 'fartlek 8 × 1 min alegre / 1 min suave', 6, 6, 3, 4, 90, 'Semana 1: vuelve a correr tras Panajachel; todo por sensación.'],
    [11, 'sub-umbral 3 × 1,6 km a 5:30–5:35/km (techo 5:20) (2 min trotando entre series)', 7, 6, 5, 4, 120, null],
    [12, 'sub-umbral 4 × 1,6 km a 5:30–5:35/km (techo 5:20) (2 min trotando)', 8, 7, 5, 5, 120, null],
    [10, 'umbral 2 × 2 km a ~5:05/km (3 min trotando)', 7, 6, 5, 4, 90, 'Semana de descarga: menos volumen para asimilar.'],
    [13, 'sub-umbral 3 × 2 km a 5:30–5:35/km (techo 5:20) (3 min trotando)', 8, 7, 5, 5, 120, null],
    [14, 'sub-umbral continuo 20 min a 5:30–5:35/km (techo 5:20)', 8, 8, 5, 5, 120, 'Desde el 14 mar el trabajo acaba a las 17:00 de Guatemala: el club del CDAG queda a tiro algún día.'],
    [10, '5 × 1 km a ~4:45/km (2 min trotando)', 7, 6, 5, 4, 90, 'Semana Santa: descarga. Calor fuerte: lo duro antes de las 6:30.'],
    [15, 'sub-umbral 3 × 2,5 km a 5:25–5:35/km (techo 5:20) (3 min trotando)', 9, 8, 5, 5, 120, 'Primer 15K de entrenamiento: el «domingo 15K» del club, ya con base.'],
    [16, '6 × 1 km a ~4:45/km (2 min trotando)', 8, 9, 5, 5, 120, null],
    [17, 'sub-umbral continuo 25 min a 5:25–5:35/km (techo 5:20) + cuestas cortas en la semana (Cobán)', 9, 9, 5, 5, 120, 'Largo con los 3 últimos km a ritmo de media (5:40–5:50/km).'],
    [0, 'fácil 6 km + 6 rectas de 20 s (sin series: el domingo es la prueba de 10K)', 6, 7, 5, 4, 60, 'Descarga y prueba de 10K el domingo 25 abr: fija el ritmo de media real.'],
    [18, 'sub-umbral 4 × 2 km a 5:25–5:35/km (techo 5:20) (3 min trotando)', 10, 9, 5, 5, 120, null],
    [16, 'sub-umbral continuo 30 min a 5:25–5:35/km (techo 5:20)', 10, 9, 5, 5, 120, 'Largo con 8 km a ritmo de media en el medio.'],
    [18, '3 × 3 km a ritmo de media (5:40–5:50/km; 2 min trotando)', 11, 9, 5, 5, 90, 'Semana pico: el largo de 18 km es el más largo antes de Cobán. Ensaya geles y bebida de la carrera.'],
    [14, '2 × 3 km a ritmo de media (2 min trotando)', 9, 8, 5, 4, 60, 'Puesta a punto (10–14 días): volumen −41–60 %, intensidad mantenida, fuerza 1× mantenimiento.'],
    [0, '4 × 1 km a ritmo de media (2 min trotando)', 6, 5, 4, 3, 0, 'Semana de carrera (taper): nada nuevo; duerme y come carbohidrato desde el jueves.']
  ];
  function filaMedio(f) {
    var sem = Math.floor((DT.d(f) - DT.d(MEDIO.lunes0)) / 6048e5), s = MEDIO_SEM[sem], w = dow({ fecha: f });
    if (!s) return null;
    var nota = s[7], ult = sem === MEDIO_SEM.length - 1;
    switch (w) {
      case 0: return ['E', s[4], 60, 'AM 5:00–6:00: trote fácil ' + s[4] + ' km a 6:45–7:30/km (techo 6:30) + PM 18:30: bici Z2 60 min + fuerza B', nota];
      case 1: if (sem === 0) return ['E', 5, 0, 'AM 5:00–6:00: trote fácil 5 km sin series (aún asimilando Panajachel) + PM: fuerza B ligera', 'Sin intensidad hasta el miércoles, como pide la recuperación tras dos días de montaña.'];
        return ['Q', s[2], 0, 'AM 5:00–6:00 (antes del calor): ' + s[1] + ', ' + s[2] + ' km en total con calentamiento y enfriamiento + PM: fuerza B ligera o nada', 'La única calidad a pie de la semana: no la conviertas en carrera con el grupo.'];
      case 2: return ['E', s[3], 0, 'AM 5:00–6:00: trote medio ' + s[3] + ' km fácil (el «8K del miércoles» del club, a tu ritmo)', null];
      case 3: return ult ? ['R', 3, 30, 'AM: trote 3 km suave + PM: bici 30 min soltando', null]
        : ['F', 3, 60, 'AM 5:00–6:00: trote fácil 3 km + PM 18:30: bici 3 × 10 min a sub-umbral (60 min) + fuerza A pesada simple RPE 7–8,5 (sin fallo ni 1RM)', null];
      case 4: return ['R', s[5], 0, 'AM: trote suave ' + s[5] + ' km + 4 rectas de 20 s + estiramientos y movilidad 10 min', ult ? 'Pasado mañana Cobán: viaja temprano el sábado, cena con carbohidrato.' : null];
      case 5: return s[6] ? ['B', 1.6, s[6], 'Bici Z2 ' + s[6] + ' min (ruta o MTB, sin series; el largo es mañana) + milla de la racha opcional', 'Sábado sin correr fuerte, como el descanso del club.'] : ['R', 1.6, 0, 'Viaje a Cobán: milla suave para soltar las piernas + recoge el número', 'Mañana medio maratón: 60 g/h de carbohidrato desde el km 5 y sal a ritmo de media, no más rápido.'];
      case 6:
        if (sem === 10) return ['Q', 12, 0, 'Prueba de 10K desde las 6:00: 2 km suaves + 10 km a tope controlado (empieza a ~5:25/km y aprieta desde el km 6)', 'Con el tiempo de hoy se fija el ritmo de media para mayo (ritmo de 10K + 20–25 s/km).'];
        return ['L', s[0], 0, 'Largo ' + s[0] + ' km fácil desde las 5:30 (antes del calor) a 6:50–7:30/km (techo 6:40); agua y sal, y 30–60 g/h de carbohidrato si pasa de 75 min · opción: con el club del CDAG si sale temprano o el día está nublado', null];
    }
    return null;
  }
  /* Eventos que caen en días generados (extender no les pone evento). Fila: [tipo, km a pie, min de bici, sesión, id de evento]. */
  var DIAS_EVENTO = {
    '2026-12-05': ['C', 5, 120, 'Parkrun Sugar Creek 5K (tentativo) + 1 h bici antes y 1 h después (~120 min Z2) · si hay trabajo con tu suegro: referencia de bici 1 al mediodía (15 min + 20 min a tope + 15 min + 3 km) o sólo la milla de la racha', 'parkrun_sc'],
    '2027-01-17': ['L', 9, 0, 'Largo fácil 9 km (8–10) a 6:50–7:30/km, techo 6:40/km · opción: 5K Bomberos controlado dentro del total (2 km suaves + 5K a ritmo cómodo-fuerte sin esprintar + 2 km suaves) · Travesía San Pablo sólo si sustituye a todo lo demás, en Z2', 'Domingo normal de base tras la vuelta a casa: el largo manda y el evento, si va, va dentro de él. Sin Barrancas el sábado no hay nada que recuperar; tampoco hay nada que demostrar.'],
    '2027-02-06': ['M', 1.6, 240, 'Travesía Tecpanpana (Tecpán → Panajachel), MTB o ruta: por pulso, comiendo 60–90 g/h + milla de la racha', 'tecpanpana'],
    '2027-02-07': ['B', 1.6, 150, 'Opcional: travesía de la Pana Epic Race (≈25 km, 600 m) en Z2 sin competir; si las piernas no responden, sólo la milla', 'panaepic'],
    '2027-05-30': ['C', 21.1, 0, 'Medio Maratón de Cobán 21K: primeros 5 km a 5:50–6:00/km, después ritmo de media (5:40–5:50/km) y aprieta sólo desde el km 16; 60 g/h de carbohidrato desde el km 5, agua en cada puesto', 'coban21']
  };
  function aplicarEventosNuevos(dias) {
    dias.forEach(function (d) {
      var r = DIAS_EVENTO[d.fecha];
      if (!r) return;
      d.tipo = r[0]; d.km = r[1]; d.minBici = r[2]; d.sesion = r[3]; d.evento = r[4];
    });
  }
  function aplicarAgenda(dias) {
    dias.forEach(function (d) {
      if (d.evento) return;
      var r = AGENDA[d.fecha];
      if (!r && d.fecha >= MEDIO.desde && d.fecha <= MEDIO.hasta) {
        r = filaMedio(d.fecha);
        if (r) { r = [r[0], r[1], r[2], r[3], r[4], 0, 0]; d.colegio = 1; d.medio = 1; }
      }
      if (!r && d.fecha >= RUTINA_DESDE) {
        var base = RUTINA_ENE[dow(d)], conNado = d.fecha >= '2027-02-01' && dow(d) === 6;
        r = [base[0], base[1], base[2], base[3] + (conNado ? ' + natación opcional 30 min' : ''), null, 0, conNado ? 30 : 0];
        d.colegio = 1;
      }
      if (!r) return;
      ponerFila(d, r); d.caminar = 0; d.agenda = 1;
    });
  }

  /* Charlotte sin pesas: la fuerza con mancuernas (A, B, U) pasa a peso corporal (K) y el boxeo con saco (C, G) a boxeo de sombra (O).
     Si consigues pesas o un gimnasio, cambia SIN_PESAS a false. */
  var SIN_PESAS = true;
  function aplicarSinPesas(dias) {
    if (!SIN_PESAS) return;
    dias.forEach(function (d) {
      if (d.viaje !== 'charlotte') return;
      d.sesion = (d.sesion || '').replace(/fuerza [ABU]\b/g, 'fuerza K').replace(/fuerza [CG]\b/g, 'fuerza O');
    });
  }

  /* Viaje a West Jordan (Utah), confirmado: vuelo el viernes 18 dic a las 14:00 desde Charlotte (llega 22:00 a Salt Lake City) y vuelta el
     martes 22 AA 2066 8:17 de allá (Uber 5:25, llegada Charlotte 17:58). Los días 19–21 van en hora de la montaña (MST); el 18 y el 22 son días de viaje con la milla en Charlotte.
     Las sesiones de esos días viven en AGENDA (aventura el domingo 20 (tempo reemplazado); suelo de racha el lunes 21); si falta una fila, queda la milla mínima. `bloques` alimenta
     el horario del día (horas locales de Utah). */
  var UTAH = {
    ida: '2026-12-18', vuelta: '2026-12-22', fechas: ['2026-12-19', '2026-12-20', '2026-12-21'], confirmado: true, altitud: 1300,
    bloques: {
      '2026-12-19': [[12, 15, 'sesion', 'Bici compartida en Z1 + la milla (prueba de altura y frío)'], [18, 22, 'noche', 'Fiesta de Navidad de la empresa']],
      '2026-12-20': [[8, 15, 'sesion', 'Aventura Utah: racha + Oval + Lodestone XC + canal (tempo reemplazado)']],
      '2026-12-21': [[7.5, 8.5, 'sesion', 'Suelo de racha 1,6–2,5 km fácil (nieve)'], [11.5, 13, 'trabajo', 'Almuerzo Mason'], [13, 17, 'trabajo', 'Tour Vox + cena Nathan']]
    }
  };
  function aplicarUtah(dias) {
    dias.forEach(function (d) {
      var viaje = d.fecha === UTAH.ida || d.fecha === UTAH.vuelta;
      if (UTAH.fechas.indexOf(d.fecha) < 0 && !viaje) return;
      d.utah = UTAH.confirmado ? 1 : 2;
      if (!UTAH.confirmado) {
        d.recordatorio = [d.recordatorio, 'Viaje tentativo a West Jordan (Utah): si viajas, hoy sólo la milla mínima y el resto queda libre.'].filter(Boolean).join(' · ');
      } else if (!d.agenda) {
        d.tipo = 'R'; d.km = 1.6; d.minBici = 0; d.nat = 0;
        d.sesion = viaje ? 'Día de viaje a Utah: la milla mínima, segura' : 'West Jordan (Utah): la milla mínima, segura (frío y altura de 1.300 m: abrígate)';
        d.recordatorio = 'Utah va 2 h detrás de Charlotte y 1 h detrás de Guatemala.';
      }
    });
  }

  function aplicarPausa(dias) {
    if (!PAUSA.activa) return;
    dias.forEach(function (d) { if (d.fecha >= PAUSA.desde && (!PAUSA.hasta || d.fecha <= PAUSA.hasta)) d.pausa = 1; });
  }


  /* ---------- CALIDAD BLOQUEADA (v0.63.0, decisión de Emilio 21 dic 2026) ----------
     Registro canónico y ÚNICA fuente de calidad entre el 21 dic 2026 y el 14 mar 2027.
     Fecha, dosis y techo inmutables: ninguna plantilla, selector de plan, semáforo,
     aventura, replan o export puede crear, borrar, mover ni alterar estas sesiones,
     ni generar otra calidad en la ventana. La única salida es médica estrecha
     (dolor que altera la zancada/agudo, fiebre/enfermedad sistémica, mareo, pecho):
     cancela la ejecución, se marca cancelada médica y NUNCA se reprograma ni se apila.
     No hecha por otro motivo = no hecha, sin recuperación. */
  var CALIDAD_BLOQUEADA = {
    desde: '2026-12-21', hasta: '2027-03-14', proteccionHoras: 48,
    dias: {
      '2026-12-29': { id: 'firma-1', fecha: '2026-12-29', tipo: 'Q', km: 7, minBici: 0, dosis: '3×6 min', techo: '5:20/km',
        sesion: '🔒 CALIDAD BLOQUEADA · FIRMA #1 · 3×6 min a 5:30–5:35/km (techo 5:20/km, primera repetición la más lenta, recuperación 2 min trotando) + 15 min fácil con 4 rectas + 10 min fácil. Obligatoria tal cual: no se mueve, no se recorta, no se sustituye.' },
      '2027-01-07': { id: 'cuestas-1', fecha: '2027-01-07', tipo: 'Q', km: 7, minBici: 0, dosis: '6×45 s', techo: '6:30/km fuera de las cuestas',
        sesion: '🔒 CALIDAD BLOQUEADA · CUESTAS 6×45 s fuertes-relajadas, bajada caminando, dentro de 7 km fácil (techo 6:30/km fuera de las cuestas). Obligatoria tal cual: no se mueve, no se recorta, no se sustituye.' },
      '2027-01-26': { id: 'firma-2', fecha: '2027-01-26', tipo: 'Q', km: 7, minBici: 0, dosis: '3×6 min', techo: '5:20/km',
        sesion: '🔒 CALIDAD BLOQUEADA · FIRMA #2 · 3×6 min a 5:30–5:35/km (techo 5:20/km, primera repetición la más lenta, recuperación 2 min trotando) + 15 min fácil con 4 rectas + 10 min fácil. Obligatoria tal cual: no se mueve, no se recorta, no se sustituye.' },
      '2027-02-02': { id: 'firma-3', fecha: '2027-02-02', tipo: 'Q', km: 7, minBici: 0, dosis: '3×6 min', techo: '5:20/km',
        sesion: '🔒 CALIDAD BLOQUEADA · FIRMA #3 · 3×6 min a 5:30–5:35/km (techo 5:20/km, primera repetición la más lenta, recuperación 2 min trotando) + 15 min fácil con 4 rectas + 10 min fácil. Obligatoria tal cual: no se mueve, no se recorta, no se sustituye.' },
      '2027-02-16': { id: 'firma-4', fecha: '2027-02-16', tipo: 'Q', km: 8, minBici: 0, dosis: '4×6 min si las dos firmas anteriores fueron repetibles; si no, 3×6 min en esta misma fecha', techo: '5:20/km',
        sesion: '🔒 CALIDAD BLOQUEADA · FIRMA #4 · 4×6 min a 5:30–5:35/km sólo si las dos firmas anteriores fueron repetibles; si no, 3×6 min en esta misma fecha (techo 5:20/km, primera repetición la más lenta, recuperación 2 min trotando) + 15 min fácil con 4 rectas + 10 min fácil. La fecha no se mueve y la dosis no se negocia el día.' },
      '2027-02-23': { id: 'test-10k', fecha: '2027-02-23', tipo: 'Q', km: 13, minBici: 0, dosis: '10 km de test', techo: 'primera mitad controlada, sin esprintar',
        sesion: '🔒 CALIDAD BLOQUEADA · TEST 10K fresco · 2 km fácil + 10 km controlado progresivo (primera mitad controlada, sin esprintar) + 1 km fácil. Obligatorio tal cual: no se mueve, no se recorta, no se sustituye.' },
      '2027-03-02': { id: 'firma-5', fecha: '2027-03-02', tipo: 'Q', km: 8, minBici: 0, dosis: '4×6 min', techo: '5:20/km',
        sesion: '🔒 CALIDAD BLOQUEADA · FIRMA #5 · 4×6 min a 5:30–5:35/km (techo 5:20/km, primera repetición la más lenta, recuperación 2 min trotando) + 15 min fácil con 4 rectas + 10 min fácil. Obligatoria tal cual: no se mueve, no se recorta, no se sustituye.' },
      '2027-03-11': { id: 'firma-6', fecha: '2027-03-11', tipo: 'Q', km: 8, minBici: 0, dosis: '4×6 min', techo: '5:20/km',
        sesion: '🔒 CALIDAD BLOQUEADA · FIRMA #6 · 4×6 min a 5:30–5:35/km (techo 5:20/km, primera repetición la más lenta, recuperación 2 min trotando) + 15 min fácil con 4 rectas + 10 min fácil. Obligatoria tal cual: no se mueve, no se recorta, no se sustituye.' }
    }
  };
  Object.keys(CALIDAD_BLOQUEADA.dias).forEach(function (f) {
    var r = CALIDAD_BLOQUEADA.dias[f];
    r.bloqueada = true; r.proteccionHoras = 48;
    r.uid = 'calidad-bloqueada-' + r.id + '@strava-analyzer';
    r.recordatorio = 'Protección 48 h antes y después: sin fuerza pesada ni intensidad añadida. Sólo una bandera médica estrecha cancela la ejecución; no se reprograma ni se apila.';
    Object.freeze(r);
  });
  Object.freeze(CALIDAD_BLOQUEADA.dias); Object.freeze(CALIDAD_BLOQUEADA);
  function diffDias(a, b) { return Math.round((DT.d(a) - DT.d(b)) / 864e5); }
  function cercaDeBloqueada(f, dias) {
    return Object.keys(CALIDAD_BLOQUEADA.dias).some(function (q) { return Math.abs(diffDias(f, q)) <= dias; });
  }
  // 48 h reales: fuerza de tarde dos días antes cae dentro; dos días después ya salió.
  function enProteccion48(f) {
    return Object.keys(CALIDAD_BLOQUEADA.dias).some(function (q) { var dd = diffDias(f, q); return dd >= -2 && dd <= 1; });
  }
  function sufijosSuaves(sesion) {
    var out = [];
    String(sesion || '').split(' + ').forEach(function (seg) {
      if (/^(prevención lumbar|equilibrio 10 min|V-taper|natación opcional|core|movilidad)/i.test(seg.trim())) out.push(seg.trim());
    });
    return out;
  }
  function sinFuerzaPesada(txt) {
    return String(txt || '')
      .replace(/\s*\+\s*fuerza [ABCGUKO](\s*PM)?(\s*\([^)]*\))?/gi, '')
      .replace(/\s*·\s*PM fuerza [ABCGUKO][^·]*/gi, '')
      .replace(/\s*\+\s*boxeo[^·+]*/gi, '');
  }
  function limpiarIntensidad(txt) {
    return String(txt || '')
      .replace(/Q2 cuestas[^·]*/gi, 'sin segunda calidad')
      .replace(/\b(HIIT|tempo|sprints?|umbral|sub-umbral|a tope|referencia a tope|calidad por la mañana)\b/gi, 'fácil')
      .replace(/3\s*×\s*(8|10) min fuerte[^·+]*/gi, 'rodaje Z1–Z2 continuo')
      .replace(/3\s*×\s*1 min fuerte/gi, '3 × 1 min suave')
      .replace(/versión [ABC](\/[ABC])?/gi, 'la sesión escrita')
      .replace(/precio 0 fichas; sin extra/gi, 'precio 0 fichas; sin extra')
      .replace(/semáforo[^·]*/gi, 'sin negociación')
      .replace(/\b(verde|amarillo|rojo)\b/gi, 'el cuerpo')
      .replace(/se mueve( una vez)?/gi, 'no se reprograma')
      .replace(/\s{2,}/g, ' ').trim();
  }
  /* Última pasada sobre TODOS los planes: impone el registro y degrada cualquier
     otra calidad de la ventana a fácil/aventura flexible conservando volumen.
     Los eventos/aventuras se conservan desintensificados (Tecpanpana, Candelaria
     controlada, escalada repetible): aventura no es calidad bloqueada ni la sustituye. */
  function aplicarCalidadBloqueada(dias) {
    dias.forEach(function (d) {
      if (d.fecha < CALIDAD_BLOQUEADA.desde || d.fecha > CALIDAD_BLOQUEADA.hasta) return;
      var reg = CALIDAD_BLOQUEADA.dias[d.fecha];
      var protegido = enProteccion48(d.fecha);
      if (reg) {
        var suf = sufijosSuaves(d.sesion);
        d.tipo = reg.tipo; d.km = reg.km; d.minBici = reg.minBici; d.nat = 0;
        d.sesion = reg.sesion + (suf.length ? ' + ' + suf.join(' + ') : '');
        d.recordatorio = reg.recordatorio;
        d.bloqueada = 1; d.calidadId = reg.id; d.uid = reg.uid; d.dosis = reg.dosis; d.techoCalidad = reg.techo;
        d.tipoDia = 'entrenamiento'; delete d.evento; delete d.hito;
        return;
      }
      delete d.bloqueada; delete d.calidadId;
      if (/^(Q|H|S|T|F|V)$/.test(d.tipo || '')) {
        var suf2 = sufijosSuaves(d.sesion);
        var fz = RE_FZ.exec(d.sesion || '');
        if ((d.minBici || 0) >= 20) {
          d.tipo = 'B';
          d.sesion = 'Aventura flexible' + (/candelaria/i.test(d.sesion || '') ? ' · Candelaria controlada' : '') + ' · bici Z1–Z2 ' + d.minBici + ' min (sin series ni tope; la calidad sólo vive en el registro bloqueado)' + ((d.km || 0) >= 1 ? ' + trote fácil ' + String(d.km).replace('.', ',') + ' km techo 6:30/km' : '');
        } else {
          d.tipo = 'E'; d.minBici = 0;
          d.sesion = 'Fácil ' + String(d.km || 5).replace('.', ',') + ' km techo 6:30/km (sin calidad: la calidad sólo vive en el registro bloqueado)';
        }
        if (fz && !protegido) d.sesion += ' + fuerza ' + fz[1].toUpperCase();
        if (suf2.length) d.sesion += ' + ' + suf2.join(' + ');
        d.recordatorio = protegido ? 'Protección 48 h de la calidad bloqueada: fácil de verdad, sin fuerza pesada ni rectas.' : limpiarIntensidad(d.recordatorio);
      } else {
        d.sesion = limpiarIntensidad(d.sesion);
        d.recordatorio = limpiarIntensidad(d.recordatorio);
        // Aventuras/eventos: se conservan, desintensificados.
        d.sesion = d.sesion
          .replace(/a ritmo de prueba[^·]*/gi, 'controlada en Z1–Z2, sin buscar marca')
          .replace(/opción: 5K Bomberos[^·]*/gi, 'sin 5K dentro del largo')
          .replace(/escalada repetible 2×8 min[^·]*/gi, 'escalada repetible suave en Z1–Z2, misma subida, sin series')
          .replace(/por pulso, comiendo/gi, 'aventura grande en Z1–Z2, comiendo');
        if (d.tipo === 'L') d.largoBloqueado = 1;
      }
      if (protegido) {
        d.sesion = sinFuerzaPesada(d.sesion).replace(/\s*\+\s*\d+[–-]\d+ rectas[^·+]*/gi, '').replace(/\s*·\s*[^·]*rectas[^·]*/gi, '');
        if (!d.recordatorio) d.recordatorio = 'Protección 48 h de la calidad bloqueada: sin fuerza pesada ni intensidad añadida.';
      }
      d.tipoDia = /aventura|travesía|tecpanpana|candelaria/i.test(d.sesion || '') || d.tipo === 'M' ? 'aventura'
        : (/^(R|D)$/.test(d.tipo || '') || /mantenimiento|suelo de racha/i.test(d.sesion || '')) ? 'mantenimiento' : 'entrenamiento';
    });
  }

  /* ---------- FRAMEWORK ATLETA v2 (v0.64.0, decisión de Emilio 25 dic 2026) ----------
     80/20 es distribución de intensidad, no techo de volumen. Métrica titular:
     horas semanales con suelo y progresión por fases; distribución por tiempo
     ~85–90 % bajo LT1 / 8–12 % sub-umbral / 2–5 % alto. La bici Z1–Z2 es volumen
     base programado (0 fichas; ficha sólo si hay complicación: desnivel, técnica
     o checkpoint). Escalera de impacto: carrera 25–30 → 50–58 km/sem, larga
     10 → 19–20 km, +3 km/sem máx. frente a la última semana de carga comparable,
     larga ≤35 % del km semanal y ≤+10 % sobre la mayor de los 30 días previos,
     desnivel semanal 100 → 350 m+. Desbloqueo por repetibilidad limpia (larga sin
     desplome, pies/uñas ok, firma repetible, fuerza 2× hecha, fueling >90 min).
     La racha no para: día 365 = hito; recuperación = días mínimo/Z1 + descarga
     cada 4ª semana. Fuerza A martes PM consolidada tras la calidad/firma y B
     corta el viernes: la protección 48 h es contra intensidad añadida en días
     separados, no contra la fuerza consolidada programada el mismo día.
     Este overlay NUNCA toca el registro CALIDAD_BLOQUEADA (fecha/dosis/techo/
     sesión): en días bloqueados sólo añade campos de semana y fuerzaPM. */
  var FRAMEWORK_V2 = {
    distribucion: '85–90 % bajo LT1 · 8–12 % sub-umbral · 2–5 % alto (por tiempo)',
    fases: [
      { fase: 'enero', horas: '6–8 h/sem', carrera: '25–33 km/sem', larga: '10–11,5 km', desnivel: '100–150 m/sem' },
      { fase: 'febrero', horas: '8–10 h/sem', carrera: '28–38 km/sem', larga: '8–12 km (test/century mandan)', desnivel: '150–220 m/sem' },
      { fase: 'marzo', horas: '9–11 h/sem', carrera: '38–46 km/sem', larga: '11–15 km', desnivel: '220–300 m/sem' },
      { fase: 'abril–mayo pico', horas: '9–11,5 h/sem', carrera: '46–56 km/sem', larga: '16–19 km', desnivel: '300–350 m+/sem' },
      { fase: 'taper Cobán', horas: '5–6 h/sem antes de la carrera', carrera: 'baja el volumen, se mantiene la intensidad', larga: '14 km → carrera', desnivel: 'bajo' }
    ],
    desbloqueo: ['larga sin desplome (segunda mitad pareja)', 'pies y uñas sin daño nuevo', 'firma repetible bajo techo', 'fuerza 2× hecha esa semana', 'fueling practicado si la sesión pasa de 90 min'],
    // [lunes, horasObjetivo, protagonista, desnivelSem, kmCarrera lun..dom, minBici lun..dom, nota]
    semanas: [
      ['2026-12-28','6–8','carrera',100,[2.5,7,4,4,3.5,2,10],[0,0,45,0,0,75,0],'Firma #1 bloqueada el martes; largo 10 el domingo. Bici del sábado = base programada.'],
      ['2027-01-04','6–8','carrera',120,[2,4,3.5,7,2,1.6,10.5],[45,0,0,0,0,90,0],'Día 365 el 5 ene: hito, la racha sigue. Cuestas bloqueadas el jueves; fuerza A consolidada ese jueves PM.'],
      ['2027-01-11','6–8','viaje/descarga',100,[2,5,4,3,4,1.6,9],[0,0,45,0,30,90,0],'Semana de viaje (vuelta 13 ene): sin ficha libre. Todo base/mínimo; largo fácil 9 el domingo.'],
      ['2027-01-18','6–8','bici',150,[3,5,5,5,3,1.6,10],[45,0,45,0,0,90,0],'Protagonista bici: Candelaria controlada el sábado (complicación técnica, 0,5 ficha). Largo del domingo fácil, no protagonista.'],
      ['2027-01-25','6–8','carrera',150,[3,7,4,5,3,1.6,11.5],[0,0,45,45,0,75,0],'Firma #2 bloqueada el martes; escalada repetible suave el sábado como base con complicación menor.'],
      ['2027-02-01','8–10 + evento','bici',180,[3,7,4,4,1.6,1.6,2],[0,0,45,45,30,240,45],'Firma #3 bloqueada el martes y Tecpanpana el sábado (aventura grande, 1 ficha). Domingo mínimo/Z1: recuperación dentro de la racha.'],
      ['2027-02-08','8–10','bici/descarga',180,[3,5,5,3,3,1.6,8],[40,0,45,45,0,180,0],'Descarga de carrera con checkpoint century 60 controlado el sábado 13 (0,5 ficha), antes de la Firma #4: domingo largo corto y fácil estricto, lunes mínimo.'],
      ['2027-02-15','8–10','carrera',200,[3,8,5,4,3,2,9],[45,0,45,45,0,60,0],'Firma #4 bloqueada el martes. Fin de semana sin larga protagonista: el test 10K del 23 manda.'],
      ['2027-02-22','8–10','carrera/test',180,[3,13,5,4,3,2,7],[45,0,30,45,0,60,0],'Test 10K bloqueado el martes. Domingo anterior ya fue fácil estricto; esta semana se absorbe, no se apila.'],
      ['2027-03-01','9–11','carrera',240,[3.5,8,6,5,3,2,11],[45,0,45,60,0,75,0],'Firma #5 bloqueada el martes. Desde marzo la bici se subordina a Cobán: base, sin protagonismo.'],
      ['2027-03-08','9–11','carrera',260,[4,6,6,8,3,2,14],[60,0,60,0,0,75,0],'Firma #6 bloqueada el jueves 11 y larga 14 fácil estricta el domingo 14: sin cierre rápido ni bici grande el sábado.'],
      ['2027-03-15','9–11','carrera',280,[4,8,7,5,4,2,15],[60,0,60,60,0,75,0],'Bloque Cobán: martes 16 fácil de absorción (firma#6 el 11 y larga 14 el 14 mandan); la calidad gobernada vuelve el 23. Bici base subordinada.'],
      ['2027-03-22','descarga','descarga',200,[3,6,6,4,3,1.6,10],[45,0,45,45,0,90,0],'Descarga cada 4ª semana: baja el volumen, la racha sigue con días mínimo/Z1. Sin century: 70/85/100 quedan para junio, tras Cobán.'],
      ['2027-03-29','9–11','carrera',300,[4.5,9,8,5,4,2,16],[60,0,60,60,0,75,0],'Larga 16 con fueling practicado (>90 min). Desnivel semanal hacia 300 m sin inventar rutas.'],
      ['2027-04-05','9–11,5','carrera',320,[5,8,9,5,4,2,17],[60,0,60,60,0,75,0],'Firma progresiva gated por repetibilidad; bici base.'],
      ['2027-04-12','9–11,5','carrera',350,[5,9,9,5,4,2,18],[60,0,45,60,0,60,0],'Pico de desnivel (350 m+ si los pies/uñas y la larga salen limpios).'],
      ['2027-04-19','descarga/test','carrera/test',220,[4,6,7,4,3,1.6,12],[45,0,45,45,0,60,0],'Descarga con test 10K el domingo 25: fija el ritmo de media real. El martes 27 es fácil de absorción, no 5×6.'],
      ['2027-04-26','9–11,5','carrera',340,[5,10,9.5,5,4,2,19],[60,0,45,60,0,60,0],'Larga 19: desbloqueo sólo si la anterior salió sin desplome y con fueling.'],
      ['2027-05-03','9–11','carrera',300,[5,10,9,5,4,2,16],[60,0,45,45,0,60,0],'Semana de absorción antes del pico final.'],
      ['2027-05-10','9–11,5','carrera',350,[5.5,11,9.5,5,4,2,19],[60,0,45,45,0,60,0],'Pico: larga 19 (≤35 % semanal), fuerza 2×, bici subordinada.'],
      ['2027-05-17','taper','taper',180,[4,8,7,4,3,1.6,14],[45,0,45,30,0,60,0],'Taper: volumen abajo, intensidad breve mantenida, racha con mínimos.'],
      ['2027-05-24','5–6 + carrera','coban',120,[3.5,6,5,3,3,1.6,21.1],[45,0,0,30,0,0,0],'Semana Cobán: 5–6 h antes de la carrera; domingo 30 may, Medio Maratón de Cobán.']
    ]
  };
  function kmTxtV2(km) { return String(km).replace('.', ','); }
  function aplicarFrameworkV2(id, dias) {
    var escalaBici = id === 'brutal' ? 1.1 : id === 'intermedio' ? 1.05 : 1;
    var porLunes = {};
    FRAMEWORK_V2.semanas.forEach(function (s) { porLunes[s[0]] = s; });
    dias.forEach(function (d) {
      if (d.fecha === '2026-12-27') { d.tipo = 'E'; d.sesion = 'Fácil estricto 8 km techo 6:30/km, dos días antes de la firma bloqueada (#1): sin larga protagonista ni intensidad añadida'; }
      if (d.fecha === '2027-05-31') { d.tipo='R'; d.km=1.6; d.minBici=0; d.sesion='Día mínimo de la racha tras Cobán: 1,6 km caminando/trotando muy suave + movilidad. La racha sigue; century 70/85/100 es proyecto de junio'; d.recordatorio='Recuperación dentro de la racha.'; return; }
      var lunes = DT.iso(DT.addDays(DT.d(d.fecha), -DT.dowMon0(DT.d(d.fecha))));
      var sem = porLunes[lunes];
      if (!sem) return;
      var dowI = DT.dowMon0(DT.d(d.fecha));
      d.horasSemana = sem[1]; d.protagonista = sem[2]; d.desnivelSemana = sem[3];
      d.semanaV2 = sem[6];
      d.distribucion = FRAMEWORK_V2.distribucion;
      // Fuerza consolidada: A el día de calidad (martes; jueves 7 ene cuestas), B corta el viernes.
      var diaFuerzaA = (lunes === '2027-01-04') ? 3 : 1;
      if (dowI === diaFuerzaA) d.fuerzaPM = 'A';
      if (dowI === 4) d.fuerzaB = 'B corta';
      if (d.bloqueada) return;   // el registro manda: sesión/dosis/techo intactos
      var km = sem[4][dowI], minBici = Math.round(sem[5][dowI] * escalaBici / 5) * 5;
      var especial = { '2027-01-13': 1, '2027-02-06': 1, '2027-04-25': 1, '2027-05-30': 1 }[d.fecha];
      d.km = km; d.minBici = minBici; delete d.nat; delete d.evento;
      if (d.fecha === '2027-02-06') d.evento = 'tecpanpana';
      if (d.fecha === '2027-05-30') d.evento = 'coban21';
      if (especial) {
        if (d.fecha === '2027-01-13') d.sesion = 'Viaje de vuelta: fácil/mínimo en Charlotte AM + milla de la racha al llegar a Retalhuleu. Semana de viaje sin ficha libre';
        if (d.fecha === '2027-02-06') d.sesion = 'Travesía Tecpanpana (Tecpán → Panajachel) en Z1–Z2 comiendo 60–90 g/h + milla de la racha · aventura grande (1 ficha): la complicación es el evento, no la intensidad';
        if (d.fecha === '2027-04-25') { d.tipo = 'Q'; d.sesion = 'Test 10K fresco: 2 km fácil + 10 km controlado progresivo + 1 km fácil. Fija el ritmo de media para Cobán'; }
        if (d.fecha === '2027-05-30') { d.tipo = 'C'; d.sesion = 'Medio Maratón de Cobán 21K: primera mitad controlada, fueling desde temprano, aprieta sólo al final si la forma aguanta'; }
      } else if (dowI === 6) {
        var largaEstricta = /fácil estricto|sin larga protagonista|absorbe/.test(sem[6]) || d.fecha === '2027-03-14' || d.fecha === '2027-02-14' || d.fecha === '2027-02-21';
        d.tipo = km >= 10 ? 'L' : 'E'; if (d.tipo === 'L') d.largoBloqueado = 1; else delete d.largoBloqueado;
        d.sesion = (d.tipo === 'L' ? 'Larga ' : 'Fácil ') + kmTxtV2(km) + ' km ' + (largaEstricta ? 'fácil estricta ' : '') +
          'techo 6:40/km, conversando; desnivel de la semana objetivo ' + sem[3] + ' m (progresivo, rutas conocidas)' +
          (km * 7 > 90 ? '; fueling practicado: carbohidrato y sodio desde temprano' : '') +
          '; desbloqueo siguiente sólo con repetibilidad limpia (sin desplome, pies/uñas ok, fuerza 2×)';
      } else if (dowI === 5 && !minBici) {
        d.tipo = 'R';
        d.sesion = 'Día mínimo de la racha: ' + kmTxtV2(km) + ' km caminando/trotando muy suave + movilidad (víspera de Cobán: sin bici)';
      } else if (dowI === 5) {
        d.tipo = 'B';
        var complicacion = d.fecha === '2027-01-23' ? ' · Candelaria controlada: complicación técnica (0,5 ficha), sin buscar marca'
          : d.fecha === '2027-02-13' ? ' · checkpoint century 60 controlado (0,5 ficha): checkpoints de comida/bailout, Z1–Z2, sin convertirlo en carrera'
          : d.fecha === '2027-01-30' ? ' · escalada repetible suave, misma subida (complicación menor, 0,5 ficha)'
          : lunes === '2027-01-11' ? ' · base de viaje/reentrada, sin ficha libre'
          : ' · volumen base programado (0 fichas)';
        d.sesion = 'Bici Z1–Z2 ' + minBici + ' min' + complicacion + ' + racha ' + kmTxtV2(km) + ' km fácil techo 6:30/km' +
          (sem[2] === 'bici' || sem[2] === 'bici/descarga' ? ' · protagonista del finde: mañana fácil' : ' · subordinada al largo/calidad');
      } else if (dowI === 1 && d.fecha >= '2027-03-15' && d.fecha <= '2027-05-25' && d.fecha !== '2027-03-16' && d.fecha !== '2027-04-27') {
        d.tipo = 'Q';
        var dosisQ = d.fecha >= '2027-04-26' ? 'firma 5×6 min gated por repetibilidad (si no, 4×6)' : d.fecha >= '2027-03-29' ? 'firma 4×6 min / sub-umbral por tiempo' : 'sub-umbral por tiempo 3–4×6 min';
        if (d.fecha === '2027-04-20' || d.fecha === '2027-05-18' || d.fecha === '2027-05-25') dosisQ = 'calidad breve de taper/test: rectas y ritmo de media corto, sin dosis nueva';
        d.sesion = 'Calidad Cobán: ' + dosisQ + ' a 5:30–5:35/km (techo 5:20/km, primera repetición la más lenta, recuperación trotando) dentro de ' + kmTxtV2(km) + ' km';
      } else {
        d.tipo = (dowI === 0 || dowI === 4) ? 'R' : 'E';
        var base = dowI === 0 ? 'Día mínimo/Z1 de la racha: fácil ' + kmTxtV2(km) + ' km techo 6:30/km (recuperación dentro de la racha)'
          : dowI === 4 ? 'Racha fácil ' + kmTxtV2(km) + ' km techo 6:30/km'
          : 'Fácil ' + kmTxtV2(km) + ' km techo 6:30/km (fácil de verdad 6:45–7:30/km; el techo no es objetivo)';
        if (d.fecha === '2027-01-05') base = 'Día 365 de la racha: hito, no salida. Fácil ' + kmTxtV2(km) + ' km techo 6:30/km y la racha sigue mañana';
        d.sesion = base + (minBici ? ' + bici Z1–Z2 base ' + minBici + ' min (0 fichas)' : '');
      }
      // Fuerza visible en la sesión sólo fuera de la protección 48 h de una bloqueada;
      // dentro, vive en el campo (consolidada el mismo día o B corta ligera).
      var enProt = enProteccion48(d.fecha);
      if (d.fuerzaPM && !enProt) d.sesion += ' + PM fuerza A consolidada (tras la sesión; la protección 48 h es contra intensidad en días separados)';
      if (d.fuerzaB && !enProt) d.sesion += ' + fuerza B corta';
      if (d.fuerzaB && enProt) d.sesion += ' + movilidad/core ligero (sin pierna pesada)';
      d.recordatorio = 'Semana ' + sem[1] + ' h · protagonista: ' + sem[2] + ' · ' + sem[6];
      d.tipoDia = /aventura grande|Tecpanpana/.test(d.sesion) ? 'aventura'
        : (d.tipo === 'R' ? 'mantenimiento' : 'entrenamiento');
    });
  }


  Object.keys(P.PLANES).forEach(function (id) {
    var dias = P.PLANES[id].dias;
    extender(id, dias);
    aplicarViaje(id, dias);
    aplicarRacha(dias);
    aplicarExtras(id, dias);
    aplicarLesion(dias);
    aplicarRetorno(dias);
    aplicarEventosNuevos(dias);
    aplicarAgenda(dias);
    aplicarPrevencion(dias);
    aplicarSinPesas(dias);
    aplicarUtah(dias);
    aplicarVTaper(dias);
    aplicarPausa(dias);
    aplicarCalidadBloqueada(dias);   // el registro manda sobre todo lo anterior
    aplicarFrameworkV2(id, dias);    // v2: horas/escalera/fuerza consolidada; nunca toca días bloqueados
  });

  /* ---------- horario del día (hora local de donde estás) ----------
     Trabajo: 8:00–17:00 de Utah (West Jordan). Guatemala no cambia nunca de hora (UTC−6); Charlotte (America/New_York) y Utah
     (America/Denver) usan el horario de verano de EE. UU. del 8 mar al 1 nov 2026 y desde el 14 mar 2027. Las diferencias se calculan
     con Intl para cada fecha, así que siguen bien después de marzo. */
  var ZONAS = {
    gt: { nom: 'Guatemala', tz: 'America/Guatemala' },
    clt: { nom: 'Charlotte', tz: 'America/New_York' },
    ut: { nom: 'West Jordan (Utah)', tz: 'America/Denver' }
  };
  var TRABAJO_UT = [8, 17];
  // minutos respecto a UTC de una zona a mediodía de la fecha dada
  function desfase(tz, f) {
    var t = new Date(f + 'T18:00:00Z');
    var loc = new Date(t.toLocaleString('en-US', { timeZone: tz })), utc = new Date(t.toLocaleString('en-US', { timeZone: 'UTC' }));
    return Math.round((loc - utc) / 6e4);
  }
  // hora decimal de la zona `a` equivalente a la hora `h` de la zona `de`
  function convertir(h, de, a, f) { return h + (desfase(ZONAS[a].tz, f) - desfase(ZONAS[de].tz, f)) / 60; }
  function hh(h) { h = (h + 24) % 24; var m = Math.round((h % 1) * 60); return Math.floor(h) + ':' + (m < 10 ? '0' : '') + m; }
  function trabajoEn(z, f) { return [convertir(TRABAJO_UT[0], 'ut', z, f), convertir(TRABAJO_UT[1], 'ut', z, f)]; }
  function equivalencia(f) {
    return 'Trabajo 8:00–17:00 en Utah = ' + hh(convertir(8, 'ut', 'gt', f)) + '–' + hh(convertir(17, 'ut', 'gt', f)) + ' en Guatemala = ' +
      hh(convertir(8, 'ut', 'clt', f)) + '–' + hh(convertir(17, 'ut', 'clt', f)) + ' en Charlotte.';
  }

  function fase(f) {
    if (UTAH.confirmado && UTAH.fechas.indexOf(f) >= 0) return 'utah';
    if (f >= VIAJE.ida && f <= VIAJE.vuelta) return 'charlotte';
    if (f > VIAJE.vuelta) return 'colegio';
    return f < FIN_VERANO ? 'verano' : 'invierno';
  }
  // Bloques en horas decimales. tipo: sueno | sesion | trabajo | noche | viaje | libre
  function horarioDe(f, d) {
    var fs = fase(f), finde = dow({ fecha: f }) >= 5, bl = [], notas = [], zona, titulo, despertar;
    var w = trabajoEn(fs === 'charlotte' ? 'clt' : fs === 'utah' ? 'ut' : 'gt', f);
    var bTrabajo = { h0: w[0], h1: w[1], t: 'trabajo', txt: 'Trabajo de Utah (8:00–17:00 allá)' };
    if (fs === 'utah') {
      zona = 'West Jordan, Utah (hora de la montaña, ' + (desfase(ZONAS.ut.tz, f) === -360 ? 'MDT' : 'MST') + ')';
      titulo = 'En Utah (~1.300 m)'; despertar = '7:30';
      var bu = UTAH.bloques[f];
      if (bu) bu.forEach(function (x) { bl.push({ h0: x[0], h1: x[1], t: x[2], txt: x[3] }); });
      else bl.push({ h0: 7.5, h1: 8, t: 'sesion', txt: 'La milla mínima, abrigado' });
      notas.push('Altura de ~1.300 m y aire seco: el mismo ritmo cuesta algo más y se pierde más agua al respirar. Ritmo por sensación y agua durante todo el día.');
      notas.push('Utah va 2 h detrás de Charlotte y 1 h detrás de Guatemala: las 7:30 de aquí son las 9:30 de Charlotte.');
    } else if (fs === 'charlotte') {
      zona = 'Charlotte (hora del este, EST, UTC−5): una hora por delante de Guatemala';
      if (UTAH.confirmado && f === UTAH.ida) {
        titulo = 'Viaje a Utah'; despertar = '6:30';
        bl.push({ h0: 7.5, h1: 8.25, t: 'sesion', txt: 'La milla mínima (o 2–3 km suaves) antes de salir' }, { h0: 14, h1: 24, t: 'viaje', txt: 'Vuelo 14:00 · llega a Salt Lake City a las 22:00 de allá (24:00 de Charlotte)' });
        notas.push('Ropa de frío en el equipaje de mano y agua en el vuelo. Al llegar, a dormir: el sábado sin despertador.');
      } else if (UTAH.confirmado && f === UTAH.vuelta) {
        titulo = 'Vuelta de Utah'; despertar = '6:45 (4:45 de Utah)';
        bl.push({ h0: 7.5, h1: 18, t: 'viaje', txt: 'Uber 5:25 de Utah · AA 2066 8:17 Salt Lake City → Dallas/Fort Worth · AA 1121 llegada Charlotte 17:58' }, { h0: 18.5, h1: 19.5, t: 'sesion', txt: 'La milla mínima por la noche, calle iluminada' });
        notas.push('Poco sueño tras el viaje: hoy sólo la milla. Mañana, el fácil de siempre.');
      } else if (f === VIAJE.ida) {
        titulo = 'Día de vuelo'; despertar = '4:00 (3:00 de Guatemala)';
        bl.push({ h0: 7, h1: 8, t: 'viaje', txt: 'Despega 6:00 de Guatemala = 7:00 de Charlotte' }, { h0: 18, h1: 19, t: 'noche', txt: 'La milla mínima en Charlotte' });
        notas.push('Te levantas a las 3:00 en la Ciudad de Guatemala (4:00 en Charlotte). Con tan poco sueño, la milla y a dormir temprano.');
      } else if (f === VIAJE.vuelta) {
        titulo = 'Día de regreso'; despertar = '7:00';
        bl.push({ h0: 14, h1: 15, t: 'viaje', txt: 'Vuelo 14:00' }, { h0: 23, h1: 23.5, t: 'noche', txt: 'Milla mínima en Retalhuleu (22:00 GT)' });
        notas.push('A las 23:00 de Charlotte son las 22:00 en Guatemala: ahí va la milla, o una caminata en el aeropuerto si el vuelo se complica.');
      } else if (finde) {
        titulo = 'Fin de semana en Charlotte'; despertar = '6:30';
        bl.push({ h0: 7, h1: 9.5, t: 'sesion', txt: DUROS[d && d.tipo] || (d && (d.tipo === 'M' || d.tipo === 'F' || d.tipo === 'V' || d.tipo === 'B')) ? 'Largo o sesión principal' : 'Sesión del día' }, { h0: 18, h1: 19.5, t: 'noche', txt: 'Peso corporal, boxeo de sombra o la milla si falta' });
      } else {
        titulo = 'Día laboral en Charlotte'; despertar = '5:30';
        bl.push({ h0: 6, h1: 7.25, t: 'sesion', txt: d && d.bloqueada ? 'Calidad bloqueada por la mañana (obligatoria tal cual)' : 'Sesión fácil por la mañana (techo 6:30/km)' }, { h0: 7.5, h1: 9.5, t: 'sesion', txt: 'Segunda sesión suave: bici Z1–Z2 por el Sugar Creek Greenway o movilidad' },
          bTrabajo, { h0: 19.5, h1: 20.5, t: 'noche', txt: 'Lo pendiente y la milla si falta' });
        notas.push('Tu cuerpo viene de Guatemala: las 5:30 de Charlotte son las 4:30 de allá. Con el trabajo hasta las 19:00, la mañana es tu ventana grande.');
      }
    } else if (fs === 'verano') {
      zona = 'Guatemala (UTC−6; Utah va en horario de verano, MDT, a la misma hora)';
      if (finde) { titulo = 'Fin de semana'; despertar = '5:00'; bl.push({ h0: 5.5, h1: 8.5, t: 'sesion', txt: DUROS[d && d.tipo] ? 'Largo o sesión principal' : 'Sesión del día' }, { h0: 18, h1: 20, t: 'noche', txt: 'Lo pendiente o pesas' }); }
      else {
        titulo = 'Día laboral · horario de verano de Utah'; despertar = '5:00';
        bl.push({ h0: 5.5, h1: 6.75, t: 'sesion', txt: 'Sesión de la mañana (máx. 75 min)' }, { h0: 7, h1: 16, t: 'trabajo', txt: 'Trabajo de Utah (7:00–16:00, igual que Guatemala)' }, { h0: 18, h1: 20, t: 'noche', txt: 'Pesas o lo pendiente' });
      }
    } else if (fs === 'colegio') {
      zona = 'Guatemala (UTC−6; Utah una hora detrás, Charlotte una hora delante)';
      if (finde) { titulo = 'Fin de semana'; despertar = '6:30'; bl.push({ h0: 7, h1: 10, t: 'sesion', txt: DUROS[d && d.tipo] || (d && d.tipo === 'M') ? 'Largo o MTB larga' : 'Sesión del día' }); }
      else {
        titulo = 'Día laboral con colegio'; despertar = '4:40';
        bl.push({ h0: 5, h1: 6, t: 'sesion', txt: 'Correr (la sesión de atletismo)' }, { h0: 7, h1: 8.75, t: 'libre', txt: 'Respaldo si la mañana falla (colegio)' }, bTrabajo,
          { h0: 18.5, h1: 20, t: 'noche', txt: 'Bici de ruta o MTB, o fuerza' });
        notas.push('La ventana 7:00–9:00 es el respaldo: el trabajo empieza a las 8:00 de Utah, que son las 9:00 aquí. Acuéstate antes de las 21:30 para despertar a las 4:40.');
      }
    } else {
      zona = 'Guatemala (UTC−6; Utah en horario estándar, MST, una hora detrás)';
      if (finde) { titulo = 'Fin de semana'; despertar = '5:00'; bl.push({ h0: 5.5, h1: 8.5, t: 'sesion', txt: DUROS[d && d.tipo] ? 'Largo o sesión principal' : 'Sesión del día' }, { h0: 18, h1: 20, t: 'noche', txt: 'Lo pendiente o pesas' }); }
      else {
        titulo = 'Día laboral · horario estándar de Utah'; despertar = '5:00';
        bl.push({ h0: 5.5, h1: 8.5, t: 'sesion', txt: 'Sesión de la mañana (hasta 3 h)' }, bTrabajo, { h0: 18.5, h1: 20, t: 'noche', txt: 'Trote de la racha, pesas o boxeo' });
      }
    }
    if (fs !== 'verano') notas.push(equivalencia(f));
    if (d && d.utah === 2) notas.push('Viaje tentativo a West Jordan: si se confirma, ese día cambia a la hora de Utah y a la milla mínima.');
    return { fase: fs, zona: zona, titulo: titulo, despertar: despertar, bloques: bl, notas: notas };
  }

  /* ---------- racha: número de día ---------- */
  function diaRacha(f) { return Math.round((DT.d(f) - DT.d(RACHA.inicio)) / 864e5) + 1; }

  P.CALIDAD_BLOQUEADA = CALIDAD_BLOQUEADA; P.FRAMEWORK_V2 = FRAMEWORK_V2; P.RACHA = RACHA; P.VIAJE = VIAJE; P.horarioDe = horarioDe; P.diaRacha = diaRacha; P.FIN_VERANO = FIN_VERANO; P.FIN_PLAN = FIN_PLAN; P.PAUSA = PAUSA; P.RETORNO = { desde: RETORNO_DESDE, hasta: RETORNO_HASTA }; P.UTAH = UTAH; P.ZONAS = ZONAS; P.desfase = desfase; P.convertir = convertir; P.TRABAJO_UT = TRABAJO_UT; P.faseDe = fase;
})(this);
