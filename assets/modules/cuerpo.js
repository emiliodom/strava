/* cuerpo.js — Módulo 6: escáner corporal 360 (medidas + fotos con cara difuminada) y plan de composición. */
(function (global) {
  'use strict';
  var App = global.App, U = App.ui, F = App.fmt, esc = App.esc;
  var MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  var fechaLarga = function (d) { return d.getDate() + ' ' + MES[d.getMonth()] + ' ' + d.getFullYear(); };

  /* ---------- cálculos (todas son estimaciones) ---------- */
  function analizar(m) {
    var kg = m.weight, cm = m.height, imc = kg / Math.pow(cm / 100, 2);
    var sexo = m.gender === 'male' ? 0 : 1, edad = m.age;
    // CUN-BAE (Gómez-Ambrosi 2012) y Deurenberg (1991): % de grasa a partir de IMC, edad y sexo
    var cun = -44.988 + 0.503 * edad + 10.689 * sexo + 3.172 * imc - 0.026 * imc * imc + 0.181 * imc * sexo -
      0.02 * imc * edad - 0.005 * imc * imc * sexo + 0.00021 * imc * imc * edad;
    var deu = 1.2 * imc + 0.23 * edad - 10.8 * (1 - sexo) - 5.4;
    var grasa = (cun + deu) / 2, magra = kg * (1 - grasa / 100);
    var bmr = 10 * kg + 6.25 * cm - 5 * edad + (sexo ? -161 : 5);       // Mifflin–St Jeor
    return {
      kg: kg, cm: cm, imc: imc, grasa: grasa, grasaMin: Math.min(cun, deu), grasaMax: Math.max(cun, deu), magra: magra,
      cintura: m.waist, whtr: m.waist / cm, cinturaPecho: m.waist / m.chest, brazo: m.bicep, muslo: m.hamstring,
      bmr: bmr, tdee: bmr * 1.55,                                         // ×1,55: ~1 h diaria de entrenamiento
      pesoParaGrasa: function (g) { return magra / (1 - g / 100); }
    };
  }

  function galeria(e) {
    var fotos = e.fotos.map(function (f, i) {
      return "<figure style='margin:0;flex:0 0 min(70%,15rem);scroll-snap-align:start'>" +
        "<img src='" + esc(f.f) + "' loading='lazy' alt='Escaneo " + esc(e.fecha) + ', ' + esc(f.vista) +
        "' style='width:100%;border-radius:var(--pico-border-radius)'>" +
        '<figcaption><small>' + (i + 1) + ' · ' + esc(f.vista) + '</small></figcaption></figure>';
    }).join('');
    return "<div style='display:flex;gap:.75rem;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:.5rem'>" + fotos + '</div>';
  }

  function render(D) {
    var B = global.__BODY360__, atleta = B && Object.keys(B)[0], e = atleta && B[atleta][B[atleta].length - 1];
    var cab = U.modhead('6', 'Cuerpo 360', 'Un escáner experimental: tus medidas y fotos convertidos en un plan que une entrenamiento, comida guatemalteca, sueño y estrés.');
    if (!e) {
      return cab + U.note('Aún no hay escaneo', 'Coloca las fotos y <code>measurements.txt</code> en <code>data/body360/&lt;atleta&gt;/&lt;fecha&gt;/</code> y ejecuta <code>python connector/body360.py</code>. Las fotos quedan en tu equipo y la cara se difumina antes de mostrarlas.', 'warn');
    }
    var A = analizar(e.medidas), hoy = new Date(), carrera = new Date(2027, 0, 16);
    var diasCarrera = Math.max(0, Math.round((carrera - hoy) / 864e5));
    var meta = A.pesoParaGrasa(17), meta15 = A.pesoParaGrasa(15), cinturaMeta = A.cm * 0.5;
    var cinturaCm = A.cintura;                               // body360.py ya convierte pulgadas a cm

    var rutas = [
      { n: 'Camino normal', ini: hoy, def: 400, pre: 500, prot: 2.0, nota: 'Déficit moderado; sostenible durante meses sin dañar el rendimiento.' },
      { n: 'Camino brutal', ini: new Date(carrera.getTime() + 3 * 864e5), def: 750, prot: 2.2, nota: 'Cerca del 1 % del peso por semana: el tope razonable. Dos días de mantenimiento y fecha de fin fija.' }
    ].map(function (r) {
      var porSem = r.def * 7 / 7700, sem = Math.ceil((A.kg - meta) / porSem);
      var fin = new Date(r.ini.getTime() + (sem * 7 + 7) * 864e5);
      var comer = r.pre ? F.num(A.tdee - r.pre, 0) + ' kcal en fase moderada; luego ' + F.num(A.tdee - r.def, 0) : F.num(A.tdee - r.def, 0) + ' kcal';
      return [esc(r.n), comer, F.num(r.prot * A.kg, 0) + ' g', '−' + F.num(porSem, 2) + ' kg',
        sem + ' sem · ' + fechaLarga(fin), esc(r.nota)];
    });

    var nivel = A.whtr >= 0.6 ? 'bad' : A.whtr >= 0.5 ? 'warn' : 'ok';
    return cab +
      U.kpis([
        U.kpi('IMC', F.num(A.imc, 1), 'sobrepeso leve (25–30)', 'warn'),
        U.kpi('Cintura / talla', F.num(A.whtr, 2), 'meta: menos de 0,50', nivel),
        U.kpi('Grasa estimada', F.num(A.grasa, 0) + '%', 'rango ' + F.num(A.grasaMin, 0) + '–' + F.num(A.grasaMax, 0) + '%'),
        U.kpi('Masa magra', F.num(A.magra, 1) + ' kg', 'lo que hay que proteger')
      ]) +
      U.note('Qué significan los números',
        'Con ' + F.num(cinturaCm, 0) + ' cm de cintura para ' + F.num(A.cm, 0) + ' cm de estatura estás en ' + F.num(A.whtr, 2) +
        ': por encima de 0,5 sube el riesgo cardiometabólico aunque el peso parezca normal. Es la medida que más conviene bajar. ' +
        'Meta concreta: <b>' + F.num(cinturaMeta, 0) + ' cm de cintura</b> (' + F.num(cinturaCm - cinturaMeta, 0) + ' cm menos), unos <b>' +
        F.num(meta, 0) + ' kg</b> con la masa magra intacta.', nivel) +
      U.note('Honestidad sobre el método',
        'El % de grasa sale de fórmulas (CUN-BAE y Deurenberg) con IMC, edad y sexo: error típico de ±4 puntos, no es una densitometría. ' +
        'Úsalo como brújula y compárate <i>contigo mismo</i> cada 4 semanas, con la misma cinta y las mismas fotos. No sustituye a un médico.', 'warn') +

      '<h3>Tus fotos · ' + esc(fechaLarga(new Date(e.fecha + 'T12:00:00'))) + '</h3>' + galeria(e) +
      U.note('Lo que se ve y lo que falta',
        'Cintura y vientre miden lo mismo (37 in) y la relación cintura/pecho es ' + F.num(A.cinturaPecho, 2) + ' (un torso atlético ronda 0,80): ' +
        'el cambio pendiente es de composición, no de falta de entrenamiento. Para que la próxima comparación valga: en ayunas, solo ropa interior, luz frontal, ' +
        'cámara a la altura del ombligo a 2 m, cuatro vistas (frente, ambos perfiles, espalda) y cinta a la altura del ombligo exhalando. ' +
        'Estas fotos mezclan pantalón, ropa interior y lentes distintos: sirven de línea base, no de comparación exacta.', 'ok') +
      U.note('Privacidad',
        'La cara se difumina con pixelado grueso más desenfoque (no es reversible) y se borran los metadatos GPS. Los originales (con cara) no se versionan; sólo las copias difuminadas y las medidas, que el autor decidió publicar.', 'ok') +

      '<h3>Dos caminos para la misma meta</h3>' +
      U.tabla([{ t: 'Ruta' }, { t: 'Comer', n: 1 }, { t: 'Proteína', n: 1 }, { t: 'Por semana', n: 1 }, { t: 'Llegas a ' + F.num(meta, 0) + ' kg' }, { t: 'Cómo' }], rutas,
        { pie: 'Gasto estimado ' + F.num(A.tdee, 0) + ' kcal/día (Mifflin–St Jeor ×1,55); 7.700 kcal ≈ 1 kg de grasa. Con 17 % de grasa pesarías ' + F.num(meta, 1) + ' kg y con 15 %, ' + F.num(meta15, 1) + ' kg.' }) +
      U.note('Faltan ' + diasCarrera + ' días para el Reto Las Barrancas (16 ene)',
        'Mientras subes volumen a pie en Charlotte y preparas las 55 km / 2.250 m D+ de enero, <b>mantén el camino normal</b> (déficit suave y proteína alta): un recorte agresivo en pleno bloque recorta la calidad de los entrenos clave y sube el riesgo de lesión. ' +
        'En ambos caminos, sin déficit la semana de carrera ni los dos días después.', 'warn') +

      U.acc('Comer bien en Guatemala', U.coach('El plato base',
        '<p><b>½ plato</b> de verdura (güisquil, ejotes, brócoli, chipilín, hierbamora, tomate), <b>¼</b> de proteína (huevo, pollo, pescado, res magra, frijol), <b>¼</b> de carbohidrato (2 tortillas, arroz, plátano, camote o papa).</p>' +
        '<p><b>Lo que ya ayuda:</b> frijol (proteína y fibra), tortilla de maíz, huevo con tomate, caldo de gallina o res, pollo en pepián o jocón con poca grasa, media pieza de aguacate, papaya y piña de postre, atol de avena sin azúcar.</p>' +
        '<p><b>Lo que más pesa en la cintura:</b> gaseosas y jugos azucarados (un litro ≈ 400 kcal líquidas), pan dulce y pan francés en cantidad, fritanga y chicharrón, el cafecito con tres cucharadas de azúcar y la cerveza del fin de semana. Cámbialos por agua o café sin azúcar y deja el tamal para el sábado.</p>' +
        '<p><b>Alrededor del entreno:</b> antes, banano con pan o tortilla con frijol; después, huevos con frijol y tortilla o pollo con arroz. Ahí van los carbohidratos; el resto del día, menos.</p>' +
        '<p><b>Proteína:</b> en 4 tomas de 30–40 g (' + F.num(1.8 * A.kg, 0) + '–' + F.num(2.2 * A.kg, 0) + ' g al día). Un huevo ≈ 6 g, una pechuga mediana ≈ 40 g, una taza de frijoles ≈ 15 g, un vaso de leche ≈ 8 g.</p>' +
        '<p><b>Calor y sodio:</b> en Retalhuleu sudarás mucho; en los entrenos largos agrega electrolitos o sal al agua.</p>'), true) +

      U.acc('Rutinas en casa (fuerza A, B y C)', U.coach('Con lo que tienes en casa',
        '<p><b>Material:</b> kettlebell 15 lb, mancuernas de 17,8 y 25 lb, barra de 40 lb en total sin soportes, bandas, barra de dominadas, rueda abdominal, soportes para flexiones/fondos, colchoneta, saco y guantes de boxeo y cuerda. Las cargas son ligeras: se compensa con <b>una pierna a la vez, tempo lento (3 s bajando) y repeticiones cerca del fallo</b> (deja 1–2 en reserva).</p>' +
        '<p><b>Fuerza A · pierna y empuje (25 min, 3 rondas):</b> sentadilla búlgara con la mancuerna de 25 lb (8–10 por pierna) · peso muerto rumano a una pierna con la kettlebell (8–10 por lado) · flexiones con soportes (8–15) · press de hombros de pie con la barra (10–12) · rueda abdominal (6–10).</p>' +
        '<p><b>Fuerza B · espalda y cadera (25 min, 3 rondas):</b> dominadas con banda o negativas de 4 s (3–6) · remo inclinado con la barra (10–12) · puente de glúteo con la barra, luego a una pierna (12–15) · balanceo de kettlebell (20) · elevación de talones a una pierna (15 por lado) · pájaro-perro (8 por lado).</p>' +
        '<p><b>Fuerza C · boxeo (20 min, camino brutal):</b> 5 rounds de 3 min en el saco con 1 min de pausa + 3 × 2 min de cuerda. Es cardio y core, no fuerza máxima.</p>' +
        '<p><b>Progresión:</b> semanas 1–2, 2 rondas; desde la 3, 3 rondas; cuando completes todas las repeticiones limpias, añade una repetición, alarga el tempo o pasa a una variante a una pierna. Con estas cargas no hay fuerza máxima: si en 2–3 meses se quedan cortas, una mancuerna ajustable es la mejor compra. Siempre después del trote fácil o en el día suave, nunca antes de una sesión de calidad ni los 6 días previos a la Guatemágica (sólo 10 min de bandas el 18).</p>')) +

      U.acc('Sueño', U.coach('Dormir es parte del plan',
        '<p>Dormir poco sube el apetito por azúcar y grasa y, en déficit, tiende a hacer que pierdas más músculo y menos grasa (estudios en déficit, efecto moderado). Meta: <b>7,5–9 h</b> y hora de levantarte fija, también sábado y domingo.</p>' +
        '<p>Último café a las 14:00. Cena ligera 2–3 h antes de dormir. Cuarto oscuro y fresco; sin pantallas 30 min antes. Si entrenas de madrugada, acuéstate antes en vez de recortar horas. Una siesta de 20 min antes de las 16:00 ayuda sin robarle a la noche.</p>')) +

      U.acc('Estrés', U.coach('Entrenar todos los días también es estrés',
        '<p>Llevas una racha de ' + F.num(D.habitos.maxRachaSinDescanso, 0) + ' días seguidos. La racha no para: la recuperación es <b>día mínimo/Z1 + descarga cada 4ª semana</b>, sin intensidad escondida.</p>' +
        '<p>Respiración 4-6 (inhalar 4 s, exhalar 6 s) 5 min al acostarte; caminar 10 min después de comer; una hora al día sin teléfono; hablar de lo que preocupa antes de que se vuelva comida de madrugada. Si el estrés o la ansiedad te desbordan, un psicólogo es parte del entrenamiento.</p>')) +

      U.acc('Fuerza: lo que más cambia la silueta', U.coach('Dos o tres sesiones a la semana',
        '<p>Si bajas peso sin fuerza pierdes músculo junto con la grasa. Dos sesiones de 40 min: sentadilla o prensa, peso muerto rumano, remo, press, plancha y cargas de campesino. Tu brazo (' + F.num(A.brazo, 0) + ' cm) y tu muslo (' + F.num(A.muslo, 0) + ' cm) deberían mantenerse o subir mientras la cintura baja: esa es la señal de que vas bien.</p>' +
        '<p>En el camino brutal, tres sesiones y los días de mantenimiento calórico en las semanas de más carga.</p>'));
  }


  /* Rodada de 100 km / 2.000 m D+ (1 nov): carga el sábado, comer y beber durante la salida, recuperar el lunes.
     Gasto de la salida ≈ 6,5 h × 140–160 W ≈ 3.300 kcal (estimación; con el peso de bici y mochila). El día de la rodada el techo es el 90 % del gasto total
     (≈ −10 %, consistente con el déficit de −500 de la cintura, sin pasar hambre en la bici); sábado y lunes, sin déficit. */
  var GASTO_RODADA = 3300;
  var RODADA = {
    '2026-10-31': { modo: 'víspera de la rodada: sin déficit, carbohidrato alto (6 g/kg)', extra: 450, carbKg: 6, carbTxt: 'carga: 6 g/kg repartido en 5 tomas, poca fibra desde la tarde' },
    '2026-11-01': { modo: 'rodada de 100 km: techo = 90 % del gasto (≈ 5 400 kcal)', carbKg: 9, carbTxt: 'día largo: 60 g/h en la bici (≈ 390 g) + comidas antes y después', dia: 1 },
    '2026-11-02': { modo: 'recuperación de la rodada: sin déficit, glucógeno y proteína', extra: 200, carbKg: 5, carbTxt: 'recuperación: 5 g/kg, proteína en 4–5 tomas' }
  };

  /* Metas de comida de un día del plan (para «Lo que te toca hoy»). Mismo cálculo que la tabla de rutas. */
  function metaDia(pid, dia) {
    var B = global.__BODY360__, at = B && Object.keys(B)[0], e = at && B[at][B[at].length - 1];
    if (!e) return null;
    var A = analizar(e.medidas), f = dia.fecha, brutal = pid === 'brutal', def, modo;
    if (f >= '2026-11-16' && f <= '2026-11-23') { def = 0; modo = 'semana de carrera: sin déficit'; }
    else if (brutal && f < '2026-11-24') { def = 0; modo = 'mantenimiento hasta la carrera'; }
    else if (brutal) { def = 750; modo = 'déficit brutal'; }
    else if (f < '2026-11-21') { def = 500; modo = 'déficit para la cintura (−500)'; }
    else { def = 400; modo = 'déficit moderado (−400)'; }
    if (def && dia.evento) { def = 0; modo = 'día de evento: sin déficit'; }
    if (dia.pausa) { def = 0; modo = 'pausa por lesión: sin déficit mientras sana el hueso'; }
    var rod = RODADA[f];
    if (rod) { def = 0; modo = rod.modo; }
    var kcal = A.tdee - def + (rod && rod.extra ? rod.extra : 0);
    if (rod && rod.dia) kcal = 0.9 * (A.bmr * 1.3 + GASTO_RODADA);
    var prot = (rod ? 1.8 : brutal && def ? 2.2 : def >= 500 ? 2.0 : 1.8) * A.kg, grasa = kcal * 0.25 / 9;
    var carbG = rod ? rod.carbKg * A.kg : Math.max(120, (kcal - prot * 4 - grasa * 9) / 4);
    var duro = /^(Q|C|L|R|E)$/.test(dia.tipo) && (dia.km >= 12 || dia.minBici >= 90 || dia.evento);
    return { kcal: kcal, modo: modo, prot: prot, carbG: carbG, rodada: !!rod,
      carbTxt: rod ? rod.carbTxt : duro ? 'día largo: carbohidrato antes y durante' : 'reparte con el entreno',
      nota: 'Estimación (Mifflin–St Jeor ×1,55). Grasa ≈ ' + F.num(grasa, 0) + ' g. Ajusta con tu peso y cintura cada 2–4 semanas.' };
  }
  /* Meta de talla del día: cintura, qué evitar y qué comer (comida chapina) según la fase del calendario y el tipo de sesión. */
  function metaTalla(pid, dia) {
    var B = global.__BODY360__, at = B && Object.keys(B)[0], e = at && B[at][B[at].length - 1];
    if (!e) return '';
    var A = analizar(e.medidas), n = metaDia(pid, dia), brutal = pid === 'brutal';
    var cinturaMeta = A.cm * 0.5, metaKg = A.pesoParaGrasa(17);
    var defPost = brutal ? 750 : 400;

    // Déficit acumulado desde hoy hasta el Reto Las Barrancas (la semana de carrera no cuenta: sin déficit).
    var d0 = new Date(dia.fecha + 'T12:00:00'), d1 = new Date('2027-01-10T12:00:00');
    var diasDef = (brutal || dia.pausa) ? 0 : Math.max(0, Math.round((d1 - d0) / 864e5) + 1);
    var kgCarrera = diasDef * 400 / 7700, cmCarrera = kgCarrera / 1.2;       // ~1 cm de cintura por cada 1,2 kg: orientativo
    var semPost = Math.ceil(Math.max(0, A.kg - kgCarrera - metaKg) / (defPost * 7 / 7700));
    var cinturaHoy = A.cintura;

    var duro = n && /día largo/.test(n.carbTxt), fuerza = /fuerza/i.test(dia.sesion), descanso = dia.tipo === 'D';
    var kpis = U.kpis([
      U.kpi('Cintura', F.num(cinturaHoy, 0) + ' cm', 'meta: ' + F.num(cinturaMeta, 0) + ' cm (' + F.num(cinturaHoy - cinturaMeta, 0) + ' menos)'),
      U.kpi('Hasta el 10 ene', dia.pausa ? 'en pausa' : brutal ? 'mantenimiento' : '≈ −' + F.num(cmCarrera, 1) + ' cm', dia.pausa ? 'sin déficit mientras sana el hueso' : brutal ? 'sin recorte agresivo antes de Barrancas' : '≈ −' + F.num(kgCarrera, 1) + ' kg con −400 kcal'),
      U.kpi('Después de Barrancas', semPost + ' sem', 'a ' + F.num(metaKg, 0) + ' kg con −' + defPost + ' kcal')
    ], 'k3');

    var verdad = U.note('Dónde se pierde la grasa: pecho, «lovehandles» y panza',
      'No se puede sacar la grasa de una zona con ejercicio local (ni abdominales ni flexiones «queman» el vientre): la grasa baja de todo el cuerpo a la vez con déficit calórico sostenido, y la genética decide el orden. ' +
      'En hombres, el pecho y los costados bajos (lovehandles) suelen ser <b>de lo último en irse</b>; el vientre responde más rápido. Por eso la meta es la cintura total, medida cada 2 semanas con la misma cinta, y no una zona. ' +
      'Lo que sí cambia la silueta de esas zonas: perder grasa en general, <b>flexiones y remo</b> (pecho y espalda más definidos) y <b>cargas anti-rotación</b> (plancha lateral, Pallof, marcha de maleta) para el core. Si el pecho no cambia aunque la cintura baje, consúltalo con un médico.', 'ok');

    var evitar = '<ul>' +
      '<li><b>Líquidos con azúcar:</b> gaseosa, jugos, té frío, licuados con azúcar y el café con 3 cucharadas (~400 kcal por litro sin saciar nada).</li>' +
      '<li><b>Pan dulce, pan francés en cantidad, galletas y donas</b> (el «cafecito» de la tarde).</li>' +
      '<li><b>Fritanga:</b> chicharrón, papas fritas, empanadas, tacos dorados, pollo frito; <b>snacks de bolsa</b> (Tortrix, Pringles).</li>' +
      '<li><b>Alcohol</b>, sobre todo la cerveza del fin de semana: frena la oxidación de grasa y se suma a las calorías.</li>' +
      '<li><b>Comer de noche por aburrimiento</b> después de las 21:00; la cena debe cerrar con proteína, no con pan dulce.</li>' +
      (duro ? '<li><b>Hoy no «te compenses»</b> con pan dulce por haber hecho un largo: el carbohidrato va antes y durante, no después en exceso.</li>' : '') +
      (descanso ? '<li><b>Día de descanso:</b> baja el carbohidrato (una tortilla menos) pero no la proteína.</li>' : '') +
      '</ul>';

    var menu = '<ul>' +
      '<li><b>Desayuno (tras la sesión de 5:30–7:30):</b> huevos revueltos con tomate y cebolla, ½ taza de frijol volteado, ' + (duro || fuerza ? '3' : '2') + ' tortillas, papaya o piña' + (duro ? ', un banano y atol de avena sin azúcar' : '') + '.</li>' +
      '<li><b>Almuerzo:</b> pollo sin piel en pepián o jocón (o res magra en caldo), ¼ de plato de arroz, verdura en abundancia (güisquil, ejotes, hierbamora, chipilín) y ensalada.</li>' +
      '<li><b>Refacción:</b> yogur natural con pepitoria o fruta, jícama con limón, o un huevo cocido con tortilla.</li>' +
      '<li><b>Cena (después de las 18:00' + (fuerza ? ', tras la fuerza' : '') + '):</b> cena chapina ligera —2 huevos, frijol colado, ¼ de aguacate, queso fresco, un trozo de plátano— o pescado/pollo a la plancha con tortillas y verdura.</li>' +
      '</ul>' +
      '<p><small>Meta de proteína: ' + (n ? F.num(n.prot, 0) + ' g (4 tomas de ' + F.num(n.prot / 4, 0) + ' g)' : '1,8 g/kg') + '. Regla 80/20: 5 de cada 6 comidas así y 1 «de las que te gustan», con porción medida.</small></p>';

    return { cintura: cinturaHoy, meta: cinturaMeta, cm: cmCarrera, kg: kgCarrera, semPost: semPost, metaKg: metaKg, defPost: defPost, brutal: brutal, pausa: !!dia.pausa,
      html: kpis + verdad +
      '<h4>Qué evitar</h4>' + evitar + '<h4>Qué comer hoy (nutrición guatemalteca)</h4>' + menu +
      '<p><small>Estimación orientativa (±1 cm): ~1 cm de cintura por cada 1,2 kg de peso. Mide la cintura a la altura del ombligo, exhalando.</small></p>' };
  }

  App.cuerpo = { metaDia: metaDia, metaTalla: metaTalla, analizar: analizar, RODADA: RODADA, GASTO_RODADA: GASTO_RODADA };

  App.mods.push({ id: 'cuerpo', nom: 'Cuerpo 360', tab: 'Cuerpo', icono: 'M12 4a2 2 0 100 4 2 2 0 000-4zM8 21l1.5-8L7 11l5-2 5 2-2.5 2L16 21', render: render });
})(this);
