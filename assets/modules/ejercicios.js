/* ejercicios.js — Módulo 32 (en Cuerpo y ciencia): catálogo completo de los 35 ejercicios del plan.
   Organiza todos los pictogramas de pictos.js por patrón de movimiento, mostrando animación 3D (cuando
   existe en App.pictos.INFO) o SVG, ciencia biomecánica/fisiológica, alternativa sin pesas y 3 niveles. */
(function (global) {
  'use strict';
  var App = global.App, U = App.ui, esc = App.esc;

  /* Referencias comprobadas (comparten DOI verificados de guia.js y barra.js). */
  var REFS = [
    ['ronnestadMujika', 'Rønnestad BR, Mujika I (2014). Optimizing strength training for running and cycling endurance performance: a review. Scand J Med Sci Sports 24:603–612.', '10.1111/sms.12104'],
    ['blagrove', 'Blagrove RC, Howatson G, Hayes PR (2018). Effects of strength training on the physiological determinants of middle- and long-distance running performance. Sports Med 48:1117–1149.', '10.1007/s40279-017-0835-7'],
    ['storen', 'Støren Ø, Helgerud J, Støa EM, Hoff J (2008). Maximal strength training improves running economy in distance runners. Med Sci Sports Exerc 40:1087–1092.', '10.1249/MSS.0b013e318168da2f'],
    ['vikmoen', 'Vikmoen O, Ellefsen S, Trøen Ø, et al. (2016). Strength training improves cycling performance, fractional utilization of VO2max and cycling economy. Scand J Med Sci Sports 26:384–396.', '10.1111/sms.12468'],
    ['ronnestad11', 'Rønnestad BR, Hansen EA, Raastad T (2011). Strength training improves 5-min all-out performance following 185 min of cycling. Scand J Med Sci Sports 21:250–259.', '10.1111/j.1600-0838.2009.01035.x'],
    ['lauersen', 'Lauersen JB, Bertelsen DM, Andersen LB (2014). Effectiveness of exercise interventions to prevent sports injuries: meta-analysis. Br J Sports Med 48:871–877.', '10.1136/bjsports-2013-092538'],
    ['schoenfeld', 'Schoenfeld BJ, Grgic J, Ogborn D, Krieger JW (2017). Strength and hypertrophy adaptations between low- vs. high-load resistance training. J Strength Cond Res 31:3508–3523.', '10.1519/JSC.0000000000002200'],
    ['plotkin', 'Plotkin D, Coleman M, Van Every D, et al. (2022). Progressive overload without progressing load? PeerJ 10:e14142.', '10.7717/peerj.14142'],
    ['refalo', 'Refalo MC, Helms ER, Trexler ET, Hamilton DL, Fyfe JJ (2023). Influence of resistance training proximity-to-failure on skeletal muscle hypertrophy. Sports Med 53:649–665.', '10.1007/s40279-022-01784-y'],
    ['douglas', 'Douglas J, Pearson S, Ross A, McGuigan M (2017). Chronic adaptations to eccentric training: a systematic review. Sports Med 47:917–941.', '10.1007/s40279-016-0628-4'],
    ['grgicRest', 'Grgic J, Lazinica B, Mikulic P, Krieger JW, Schoenfeld BJ (2017). Short vs. long inter-set rest intervals on muscle hypertrophy. Eur J Sport Sci 17:983–993.', '10.1080/17461391.2017.1340524'],
    ['bohm', 'Bohm S, Mersmann F, Arampatzis A (2015). Human tendon adaptation in response to mechanical loading: systematic review. Sports Med Open 1:7.', '10.1186/s40798-015-0009-9'],
    ['silbernagel', 'Silbernagel KG, Thomeé R, Eriksson BI, Karlsson J (2007). Continued sports activity using a pain-monitoring model in Achilles tendinopathy. Am J Sports Med 35:897–906.', '10.1177/0363546506298279'],
    ['kibler', 'Kibler WB, Ludewig PM, McClure PW, et al. (2013). Clinical implications of scapular dyskinesis in shoulder injury. Br J Sports Med 47:877–885.', '10.1136/bjsports-2013-092425'],
    ['wilson', 'Wilson JM, Marin PJ, Rhea MR, et al. (2012). Concurrent training: meta-analysis of aerobic and resistance interference. J Strength Cond Res 26:2293–2307.', '10.1519/JSC.0b013e31823a3e2d'],
    ['mujika16', 'Mujika I, Rønnestad BR, Martin DT (2016). Effects of increased muscle strength and muscle mass on endurance-cycling performance. Int J Sports Physiol Perform 11:283–289.', '10.1123/ijspp.2015-0405']
  ];
  var NUM = {};
  REFS.forEach(function (r, i) { NUM[r[0]] = i + 1; });
  function cita() {
    var ns = Array.prototype.slice.call(arguments).map(function (k) { return NUM[k]; }).filter(Boolean);
    return " <sup class='ref'>[" + ns.join(', ') + ']</sup>';
  }
  function listaRefs() {
    return "<ol class='grefs'>" + REFS.map(function (r) {
      return '<li>' + esc(r[1]) + " <a href='https://doi.org/" + r[2] + "' target='_blank' rel='noopener'>doi:" + r[2] + '</a></li>';
    }).join('') + '</ol>';
  }

  var GRUPOS = [
    { id: 'todos', nom: 'Todos' },
    { id: 'pierna', nom: 'Pierna y cadera' },
    { id: 'empuje', nom: 'Empuje y hombro' },
    { id: 'tiron', nom: 'Tirón y espalda' },
    { id: 'core', nom: 'Core y lumbar' },
    { id: 'boxeo', nom: 'Boxeo y cardio' }
  ];

  /* Todos los 35 IDs de App.pictos.PINTA con su patrón, ciencia específica, alternativa sin pesas y 3 niveles. */
  var EJ = [
    /* ---- Pierna y cadera (10) ---- */
    { id: 'sentadilla', g: 'pierna', m: 'Cuádriceps, glúteo mayor/medio',
      sci: 'El apoyo unilateral multiplica la carga por pierna sin barra pesada, corrige asimetrías derecha-izquierda y entrena la estabilidad frontal de rodilla clave para cuestas y bajadas.',
      alt: 'Con el empeine atrás en silla, cama o banco de parque; añade mochila cargada si ya superas 12 reps fluidas.',
      niv: ['N1 · Apoyo bajo (escalón) y manos asistidas · 3 × 6–8', 'N2 · Pie en silla, bajada en 3 s · 3 × 8–12', 'N3 · Pausa 2 s abajo o mochila/25 lb · 3 × 8–10'] },
    { id: 'pdr', g: 'pierna', m: 'Isquiosurales, glúteo mayor, erectores, tobillo',
      sci: 'Carga excéntrica en estiramiento de isquios y cadena posterior (previene tirones) mientras exige equilibrio del pie de apoyo y control rotacional de la pelvis.',
      alt: 'Sin peso en «avión» (brazos en T) tocando suavemente la punta del dedo al suelo, o con mochila abrazada al pecho.',
      niv: ['N1 · Con punta trasera apoyada (kickstand) · 3 × 8', 'N2 · A una pierna sin peso, cadera cuadrada · 3 × 10', 'N3 · Bajada 3–4 s con botella/mochila/KB · 3 × 8–10'] },
    { id: 'puente_barra', g: 'pierna', m: 'Glúteo mayor, isquiosurales',
      sci: 'Máxima activación del glúteo con mínima compresión axial lumbar respecto a la sentadilla pesada; da potencia de extensión de cadera al pedalear y subir.',
      alt: 'Puente a una pierna en el suelo o con espalda apoyada en el sillón/cama (hip thrust unilateral), sin barra.',
      niv: ['N1 · Bilateral en suelo, pausa 2 s arriba · 3 × 12', 'N2 · Elevado o con banda sobre rodillas · 3 × 15', 'N3 · Unilateral o con barra/mochila en cadera · 3 × 12'] },
    { id: 'puente_gluteo', g: 'pierna', m: 'Glúteo mayor, isquiosurales',
      sci: 'Despierta el glúteo inhibido por horas sentado o en el sillín («amnesia glútea»), descargando la zona lumbar e isquios al subir cuestas.',
      alt: 'Ya es sin pesas; empujando sólo por los talones o levantando las puntas se aísla aún más la cadena posterior.',
      niv: ['N1 · Dos piernas, pausa 3 s arriba · 2 × 12', 'N2 · Marcha alterna sin bajar la pelvis · 3 × 10/lado', 'N3 · A una pierna con rodilla contraria al pecho · 3 × 12'] },
    { id: 'zancada_giro', g: 'pierna', m: 'Cuádriceps, glúteos, oblicuos',
      sci: 'Integra desaceleración de rodilla en el plano sagital con disociación torácica, preparando cadera y core para cambios de apoyo y golpes de pedal irregulares en trail/MTB.',
      alt: 'Zancada atrás sin pesas (mucho más amable para la rodilla que hacia delante) girando manos o una botella al frente.',
      niv: ['N1 · Zancada corta estática (split squat) · 2 × 8', 'N2 · Zancada atrás con giro de tronco · 2–3 × 8–10', 'N3 · Bajada 3 s + mochila o mancuerna al pecho · 3 × 10'] },
    { id: 'kb_swing', g: 'pierna', m: 'Glúteos, isquios, cadena posterior, agarre',
      sci: 'Entrena potencia rápida de cadera (RFD) por ciclo estiramiento-acortamiento con muy poco daño excéntrico, transfiriendo al sprint corto sin cargar rodillas.',
      alt: 'Broad jump suave (salto horizontal controlado aterrizando suave) o puente explosivo de cadera (hip thrust rápido).',
      niv: ['N1 · Bisagra sin peso aprendiendo «latigazo» de cadera · 3 × 12', 'N2 · KB ligero o mochila sujeta con dos manos · 3 × 15', 'N3 · Swing explosivo con bloqueo firme de glúteo · 3 × 20'] },
    { id: 'talon', g: 'pierna', m: 'Gastrocnemio, sóleo, tendón de Aquiles',
      sci: 'Los gemelos y el sóleo absorben varias veces el peso corporal en cada zancada y transfieren fuerza al pedal; la bajada lenta remodela rigidez del tendón de Aquiles.',
      alt: 'En cualquier escalón o bordillo de banqueta; con rodilla recta trabajas más gastrocnemio y flexionada a ~20° aíslas el sóleo.',
      niv: ['N1 · Bilateral en suelo, subida 1 s / bajada 3 s · 3 × 12', 'N2 · Unilateral apoyado en un dedo para equilibrio · 3 × 12', 'N3 · Unilateral completo en escalón (bajada 3–4 s) · 3 × 15'] },
    { id: 'escalon', g: 'pierna', m: 'Cuádriceps (VMO), glúteo medio',
      sci: 'Control excéntrico en el último rango de extensión sin dejar que la rodilla colapse hacia dentro (valgo dinámico), la mecánica clásica detrás de molestias rotulianas.',
      alt: 'Solo necesitas un escalón, caja firme o primer peldaño de escalera; toca el suelo apenas con el talón y vuelve a subir.',
      niv: ['N1 · Escalón bajo (10 cm) rozando talón · 2 × 8/pierna', 'N2 · Escalón estándar (~20 cm) en 3 s bajada · 2 × 10', 'N3 · Con pausa 1 s sin apoyar peso abajo · 3 × 10–12'] },
    { id: 'banda_lateral', g: 'pierna', m: 'Glúteo medio/menor (abductores)',
      sci: 'Fortalece el estabilizador lateral de la pelvis para que la cadera no «caiga» en apoyo monopodal al correr ni oscile sobre el sillín.',
      alt: 'Sin banda: elevación lateral de pierna tumbado de lado (almeja o abducción con punta ligeramente hacia abajo).',
      niv: ['N1 · Almeja tumbado de lado · 2 × 15/lado', 'N2 · Paso lateral con banda en rodillas · 2 × 12 pasos', 'N3 · Banda en tobillos manteniendo semicentadilla · 3 × 15'] },
    { id: 'equilibrio', g: 'pierna', m: 'Estabilizadores de tobillo, pie intrínseco, cadera',
      sci: 'Entrena la propiocepción rápida del tobillo sin vista, clave para raíces y piedra suelta en trail cuando la fatiga enlentece los reflejos.',
      alt: 'Sin material, descalzo sobre suelo firme (o toalla doblada para mayor reto), junto a una pared por seguridad.',
      niv: ['N1 · Ojos abiertos descalzo · 2 × 30 s/lado', 'N2 · Ojos cerrados sobre suelo firme · 2 × 30 s/lado', 'N3 · Ojos cerrados sobre toalla o moviendo brazos · 2 × 40 s'] },

    /* ---- Empuje y hombro (5) ---- */
    { id: 'flexion', g: 'empuje', m: 'Pectoral mayor, deltoides anterior, tríceps, serrato',
      sci: 'A diferencia del press en banco, permite que las escápulas se deslicen libremente sobre la caja torácica (salud de hombro y serrato) y entrena core anti-extensión.',
      alt: 'Ya es sin pesas; ajusta la inclinación apoyando manos en mesa/pared para bajar carga o pies en la cama para subirla.',
      niv: ['N1 · Manos elevadas (mesa o pared), pecho al borde · 3 × 10', 'N2 · En suelo, codos a ~45°, cuerpo en bloque · 3 × 8–15', 'N3 · Pies elevados o déficit con soportes y 3 s bajada · 3 × 12'] },
    { id: 'press_pecho', g: 'empuje', m: 'Pectoral mayor, tríceps, deltoides anterior',
      sci: 'El suelo (floor press) frena los codos en línea con el torso evitando hiperextensión de la cápsula anterior del hombro, seguro en fases de recuperación o carga pesada.',
      alt: 'Flexiones controladas con manos a la anchura de hombros o fondo corto entre dos sillas estables si no cargas pies.',
      niv: ['N1 · Flexión inclinada de rodillas sin cargar pie · 3 × 10', 'N2 · Floor press con mancuernas moderadas · 3 × 8–12', 'N3 · Con pausa 2 s con tríceps rozando el suelo · 3 × 10'] },
    { id: 'press_hombros', g: 'empuje', m: 'Deltoides anterior/lateral, tríceps, trapecio superior',
      sci: 'Construye fuerza vertical sobre la cabeza y estabilidad del cinturón escapular; sentado elimina impulso de piernas y protege la lumbar.',
      alt: 'Pike push-up (flexión en «V» invertida con cadera alta) con manos en suelo, o press con mochila/garrafones llenos de agua.',
      niv: ['N1 · Pike push-up corto en suelo · 3 × 6–8', 'N2 · Press sentado con botellas/mancuernas · 3 × 8–10', 'N3 · Pike con pies en silla o press estricto · 3 × 8–12'] },
    { id: 'elevacion_lateral', g: 'empuje', m: 'Deltoides lateral, supraespinoso',
      sci: 'El único movimiento que solicita de verdad la cabeza lateral del hombro (el ancho visual del V-taper) y responde mejor a tensión constante y control que a ego con peso.',
      alt: 'Dos botellas de agua de 1,5 L, mochila ligera por el asa o banda pisada bajo un pie (el deltoides lateral no necesita cargas grandes).',
      niv: ['N1 · Con botellas de 1 L en plano escapular (~30° al frente) · 3 × 12', 'N2 · Bajada 3 s sin balanceo de tronco · 3 × 12–15', 'N3 · Pausa 1 s arriba o serie descendente sin soltar · 3 × 15'] },
    { id: 'pajaro', g: 'empuje', m: 'Deltoides posterior, romboides, infraespinoso',
      sci: 'Equilibra el hombro tras horas en bici y teclado al fortalecer la parte trasera del deltoides, mejorando la estética 3D del hombro y la alineación cervical.',
      alt: 'En casa sin peso: tumbado boca abajo («Y-T-W») con el pecho despegado o con dos latas/botellas de 500 mL.',
      niv: ['N1 · Boca abajo sin peso (T con pulgares arriba) · 3 × 12', 'N2 · Inclinado con peso ligero o banda · 3 × 15', 'N3 · Pausa 1 s apretando atrás sin encoger trapecios · 3 × 15–20'] },

    /* ---- Tirón, espalda y brazos (8) ---- */
    { id: 'dominada', g: 'tiron', m: 'Dorsal ancho, bíceps, romboides, agarre',
      sci: 'El patrón vertical con mayor activación del dorsal ancho para construir amplitud de espalda (V-taper); las bajadas excéntricas generan alta tensión aunque aún no hagas muchas.',
      alt: 'Si no hay barra cerca: remo invertido bajo mesa firme o remos con toalla pasada por una puerta cerrada hacia las bisagras.',
      niv: ['N1 · Colgado activo + remo invertido bajo mesa · 3 × 8–10', 'N2 · Negativas lentas de 4–5 s o con banda · 4 × 3–5', 'N3 · Estrictas desde brazos estirados (Guía › Barra) · 3 × 5–8'] },
    { id: 'remo_barra', g: 'tiron', m: 'Dorsal ancho, trapecio medio, romboides, erectores',
      sci: 'Enseña bisagra isométrica de espalda baja mientras tracciona en horizontal; da densidad dorsal sin sacrificar control postural.',
      alt: 'Remo invertido bajo mesa firme con piernas estiradas (misma mecánica horizontal) o remo inclinado abrazando mochila pesada.',
      niv: ['N1 · Remo invertido con rodillas flexionadas · 3 × 10', 'N2 · Remo con barra o mochila a ~45° · 3 × 10–12', 'N3 · Pausa 1 s pegando barra al ombligo · 3 × 10–12'] },
    { id: 'remo_mancuerna', g: 'tiron', m: 'Dorsal ancho unilateral, core anti-rotación',
      sci: 'Apoyar mano y rodilla quita fatiga de la lumbar para cargar más limpio cada dorsal y corregir asimetrías entre lados.',
      alt: 'Garrafón de 4 L / mochila cargada agarrando el asa superior, apoyado en la cama o sillón.',
      niv: ['N1 · Remo a una mano con banda/mochila ligera · 3 × 12/lado', 'N2 · Codo hacia la cadera en rango completo · 3 × 10/lado', 'N3 · Pausa 1 s arriba sin girar los hombros · 3 × 10–12/lado'] },
    { id: 'remo_banda', g: 'tiron', m: 'Dorsales, romboides, bíceps',
      sci: 'Tensión progresiva máxima al final del recorrido justo cuando las escápulas se juntan; ideal en rehabilitación o sin cargar los pies.',
      alt: 'Remo sentado con toalla enganchada en los pies oponiendo resistencia controlada con las piernas o usando banda de viaje.',
      niv: ['N1 · Banda suave sentado, codos pegados · 2 × 12', 'N2 · Banda firme con pausa 2 s atrás · 3 × 12–15', 'N3 · Remo a una mano rotando suave la muñeca · 3 × 15'] },
    { id: 'face_pull', g: 'tiron', m: 'Manguito rotador (rotación externa), deltoides posterior, trapecio inferior',
      sci: 'Combina retracción escapular con rotación externa, el movimiento estrella en prevención de pinzamiento subacromial en ciclistas y nadadores.',
      alt: 'Con banda enganchada en pomo de puerta o poste; sin banda, tumbado boca abajo haciendo «W» con rotación externa.',
      niv: ['N1 · «W» boca abajo sin material · 2 × 12', 'N2 · Con banda a la frente abriendo manos · 3 × 15', 'N3 · Pausa 2 s en rotación externa al final · 3 × 15–20'] },
    { id: 'retraccion_w', g: 'tiron', m: 'Trapecio medio/inferior, romboides',
      sci: 'Reeduca el control escapular en depresión y aducción contra el encorvamiento del escritorio y el manillar.',
      alt: 'De pie pegado a la pared («wall angels» / deslizar antebrazos en W sin despegar lumbar ni muñecas).',
      niv: ['N1 · Wall slides en pared sin peso · 2 × 8', 'N2 · Con banda suave formando «W» · 3 × 10', 'N3 · Con pausa isométrica 3 s cada rep · 3 × 10–12'] },
    { id: 'pull_over', g: 'tiron', m: 'Dorsal ancho en estiramiento, serrato, tríceps cabeza larga',
      sci: 'Trabaja el dorsal en máximo estiramiento manteniendo las costillas ancladas por el core: gran estímulo mecánico con cargas moderadas.',
      alt: 'Mochila con botellas agarrada de los costados tumbado en el borde de la cama o deslizamiento frontal sobre toalla/calcetines.',
      niv: ['N1 · Solo controlando costillas con botella ligera · 2 × 12', 'N2 · Tumbado en suelo/banco con 15–25 lb · 3 × 12', 'N3 · Estiramiento lento de 3 s manteniendo lumbar neutra · 3 × 12'] },
    { id: 'curl', g: 'tiron', m: 'Bíceps braquial, braquial anterior, braquiorradial',
      sci: 'Fortalece flexores del codo y el tendón distal del bíceps (útil también como soporte en dominadas y manejo técnico en MTB).',
      alt: 'Curl con mochila pesada, banda pisada bajo los pies o curl isométrico contra una toalla haciendo fuerza con una pierna.',
      niv: ['N1 · Con botellas/banda ligera sin mover codos · 2 × 12', 'N2 · Bajada de 3 s sentado · 3 × 12', 'N3 · Un brazo tras otro con supinación completa · 3 × 12–15'] },

    /* ---- Core, lumbar y movilidad (8) ---- */
    { id: 'dead_bug', g: 'core', m: 'Transverso abdominal, recto anterior, oblicuos',
      sci: 'Entrena estabilidad anti-extensión del tronco mientras se mueven caderas y hombros de forma independiente, justo lo que pide correr y pedalear eficiente.',
      alt: '100 % sin pesas; al presionar con las manos suavemente sobre un cojín entre rodilla y mano sube muchísimo la activación sin mover la lumbar.',
      niv: ['N1 · Solo bajar un talón alterno manteniendo lumbar pegada · 2 × 8/lado', 'N2 · Brazo y pierna contrarios completos · 2–3 × 8/lado', 'N3 · Pausa 3 s cerca del suelo soltando aire · 3 × 8–10'] },
    { id: 'bird_dog', g: 'core', m: 'Erectores espinales, multífidos, glúteo mayor',
      sci: 'Activa la musculatura profunda extensora y anti-rotacional con carga de compresión mínima sobre los discos lumbares (modelo McGill).',
      alt: '100 % sin pesas; mantén un vaso vacío o botella imaginaria en la espalda baja sin dejar que se vuelque.',
      niv: ['N1 · Extender solo pierna (y luego solo brazo) · 2 × 8/lado', 'N2 · Cruzado con pausa de 5 s arriba · 2 × 8/lado', 'N3 · Trazar pequeño «cuadrado» estable en el extremo · 3 × 8'] },
    { id: 'plancha_rodillas', g: 'core', m: 'Recto abdominal, transverso, oblicuos, serrato',
      sci: 'Entrena la resistencia isométrica del cinturón anterior sin flexiones repetidas de columna, adaptándose fácilmente a pausas o lesión del pie.',
      alt: '100 % sin pesas; apóyate sobre rodillas si cuidas el pie o si se hunde la lumbar, y pasa a puntas cuando sostengas 45 s sólidos.',
      niv: ['N1 · De rodillas apretando glúteos e imitando jalar codos atrás · 2 × 30 s', 'N2 · Sobre puntas de los pies en bloque · 3 × 40–45 s', 'N3 · Plancha con toques alternos de hombro sin balanceo · 3 × 30 s'] },
    { id: 'plancha_lateral', g: 'core', m: 'Cuadrado lumbar, oblicuos, glúteo medio',
      sci: 'Construye el muro lateral de la columna y conecta pelvis con glúteo medio para evitar basculación de cadera tras 2+ horas de escalada o carrera.',
      alt: '100 % sin pesas; apoya las rodillas dobladas atrás (variante corta) si empieza a cansarse el hombro o cadera.',
      niv: ['N1 · Sobre rodillas 20 s por lado · 2 × 20 s', 'N2 · Piernas estiradas en línea · 2 × 30 s/lado', 'N3 · Levantando suavemente la pierna superior (estrella) · 2 × 30 s'] },
    { id: 'plancha_lateral_rodilla', g: 'core', m: 'Oblicuos, cuadrado lumbar sin carga al pie',
      sci: 'Permite mantener la integridad lateral de tronco y cadera descargando por completo tobillo y dedos del pie en semanas con molestia o pausa.',
      alt: '100 % sin pesas; solo necesita colchoneta o alfombra.',
      niv: ['N1 · Sostener alineación oído-hombro-cadera-rodilla · 2 × 20 s', 'N2 · Pausa controlada de 30 s por lado · 2 × 30 s', 'N3 · Con abducción lenta de cadera arriba · 2 × 10/lado'] },
    { id: 'elevacion_piernas', g: 'core', m: 'Abdominal inferior, flexores de cadera',
      sci: 'Exige frenar la caída de las piernas mediante retroversión pélvica controlada, cuidando que no tiren los psoas de la zona lumbar.',
      alt: '100 % sin pesas; si arqueas la espalda baja, flexiona más las rodillas o baja menos grados.',
      niv: ['N1 · Rodillas a 90°, toques suaves de talón · 2 × 10', 'N2 · Piernas semiflexionadas bajando a 45° · 2 × 10', 'N3 · Piernas estiradas bajando en 3 s sin despegar lumbar · 3 × 10'] },
    { id: 'gato', g: 'core', m: 'Movilidad segmentaria lumbar/torácica',
      sci: 'Ciclos suaves de flexión-extensión sin carga lubrican las carillas articulares y bajan el tono protector tras posturas fijas en manillar o silla.',
      alt: '100 % sin pesas en cuatro apoyos sobre alfombra.',
      niv: ['N1 · Rango cómodo al ritmo de la respiración · 10 lentos', 'N2 · Enfocando mover vértebra por vértebra · 2 × 10', 'N3 · Combinado con rotación torácica mano tras nuca · 2 × 8/lado'] },
    { id: 'flexor', g: 'core', m: 'Psoas-ilíaco, recto femoral (movilidad de cadera)',
      sci: 'Revertir el acortamiento crónico de los flexores de cadera (por bici y oficina) reduce el tirón anterior sobre las vértebras lumbares al correr y caminar.',
      alt: '100 % sin pesas; apóyate en un cojín o toalla bajo la rodilla de atrás apretando el glúteo de ese mismo lado.',
      niv: ['N1 · Bascular pelvis suave apretando glúteo · 30 s/lado', 'N2 · Sostener 45 s respirando lento al soltar · 2 × 45 s/lado', 'N3 · Subir brazo del mismo lado inclinándose suave · 2 × 45 s/lado'] },

    /* ---- Boxeo y acondicionamiento (4) ---- */
    { id: 'saco', g: 'boxeo', m: 'Hombros, rotación de core, resistencia anaeróbica',
      sci: 'Intervalos intermitentes de tren superior + rotación que elevan FC sin añadir impacto articular repetitivo a rodillas ni tendón de Aquiles.',
      alt: 'Boxeo de sombra fluido (combinaciones en espejo o al aire) con 30 s de golpes rápidos al final de cada round.',
      niv: ['N1 · 3 rounds × 2 min técnicos (sin golpear fuerte) · 1 min pausa', 'N2 · 5 rounds × 3 min ritmo continuo · 1 min pausa', 'N3 · 5 rounds × 3 min cerrando cada round con 20 s rápidos'] },
    { id: 'boxeo_pie', g: 'boxeo', m: 'Hombros, oblicuos, coordinación de pies',
      sci: 'Entrena potencia rotacional desde la cadera, juego de pies ágil y tolerancia aeróbica del tren superior casi sin daño excéntrico.',
      alt: '100 % sin material; usa el espejo o imagina rival moviendo cadera y guardia alta.',
      niv: ['N1 · 3 × 2 min jab-directo-guardia a ritmo suave', 'N2 · 5 × 3 min con ganchos, esquivas y desplazamiento', 'N3 · Sombra intensa con intervalos 20 s a tope / 40 s ritmo'] },
    { id: 'boxeo_sentado', g: 'boxeo', m: 'Brazos, deltoides, oblicuos sin impacto en pie',
      sci: 'Mantiene la activación cardiopulmonar y de tronco cuando el pie/tobillo está protegido, evitando pérdida total de ritmo sin comprometer la recuperación ósea.',
      alt: 'En cualquier silla o banco estable, concentrándote en rotar hombros y apretar abdomen al exhalar.',
      niv: ['N1 · 3 × 2 min suaves al aire manteniendo guardia', 'N2 · 5 × 2 min con combinaciones y giros de torso', 'N3 · Añade 2 × 30 s rápidos sin pausa al cerrar'] },
    { id: 'cuerda', g: 'boxeo', m: 'Gemelos, tendón de Aquiles, coordinación',
      sci: 'Pliometría de muy bajo contacto que entrena el «resorte» elástico del arco plantar y pantorrilla, mejorando la reactividad en carrera cuando los tejidos están sanos.',
      alt: 'Saltos de cuerda imaginaria simulando giro de muñecas o rodillas altas en el sitio (sin cuerda ni riesgo de tropezar).',
      niv: ['N1 · Solo skipping bajo alterno sin cuerda · 3 × 30–45 s', 'N2 · Cuerda continua sobre metatarso · 3 × 1–2 min', 'N3 · 3 × 2 min alternando doble salto o paso boxeador'] }
  ];

  /* Mapa automático ejercicio -> rutinas donde aparece (derivado de plan.js RUTINAS via pictos.deItem). */
  function rutinasDe(id) {
    var R = App.plan && App.plan.RUTINAS, dec = App.pictos && App.pictos.deItem;
    if (!R || !dec) return [];
    var out = [];
    Object.keys(R).forEach(function (k) {
      var hits = (R[k].items || []).some(function (it) { return dec(it) === id; });
      if (hits) out.push(k);
    });
    return out;
  }

  function tarjeta(e, idx) {
    var pic = App.pictos || {}, nom = (pic.NOM && pic.NOM[e.id]) || e.id;
    var gif = pic.INFO && pic.INFO[e.id] && pic.INFO[e.id].gif;
    var ruts = rutinasDe(e.id);
    var grupoNom = (GRUPOS.filter(function (g) { return g.id === e.g; })[0] || {}).nom || '';
    var vis = gif
      ? "<figure class='ej ej-3d ejx-vis' role='button' tabindex='0' data-ej='" + esc(e.id) + "' data-txt='" + esc(nom + ' · ver técnica en 3D') + "' aria-label='Ver animación 3D de " + esc(nom) + "'>" +
        "<div class='ej-media'><img class='ej-gif' src='assets/ejercicios/" + esc(gif) + "' alt='" + esc(nom) + "' loading='lazy' decoding='async' width='320' height='264'>" +
        "<span class='ej-badge' aria-hidden='true'>3D</span><span class='ej-print-svg'>" + (pic.svg ? pic.svg(e.id) : '') + '</span></div>' +
        "<figcaption><small>Toca para ampliar en 3D</small></figcaption></figure>"
      : "<figure class='ej ejx-vis ejx-svg'>" + (pic.svg ? pic.svg(e.id) : '') + "<figcaption><small>Pictograma técnico</small></figcaption></figure>";
    return "<article class='gcard ejx-card' data-g='" + esc(e.g) + "' data-3d='" + (gif ? '1' : '0') + "'>" +
      "<div class='ejx-top'>" + vis +
      "<div class='ejx-head'><span class='ejx-k'>" + (idx + 1) + ' · ' + esc(grupoNom) + '</span>' +
      '<h4>' + esc(nom) + '</h4>' +
      "<p class='ejx-musc'><b>Músculos:</b> " + esc(e.m) + '</p>' +
      (ruts.length ? "<p class='ejx-ruts'>" + ruts.map(function (k) { return "<span class='ejx-rut'>Rutina " + esc(k) + '</span>'; }).join('') + '</p>' : '') +
      '</div></div>' +
      "<p class='ejx-sci'><b>Ciencia:</b> " + esc(e.sci) + '</p>' +
      "<p class='ejx-alt'><b>Sin pesas:</b> " + esc(e.alt) + '</p>' +
      "<ul class='ejx-nivs'>" + e.niv.map(function (n, ni) {
        return "<li><span class='ejx-lv l" + (ni + 1) + "'>" + esc(n.split(' · ')[0]) + '</span> ' + esc(n.split(' · ').slice(1).join(' · ')) + '</li>';
      }).join('') + '</ul></article>';
  }

  function render() {
    var con3d = EJ.filter(function (e) { return App.pictos && App.pictos.INFO && App.pictos.INFO[e.id]; }).length;
    var counts = { todos: EJ.length };
    EJ.forEach(function (e) { counts[e.g] = (counts[e.g] || 0) + 1; });

    var bar = "<div class='ejx-bar' id='ejxBar'>" +
      "<div class='seg' role='group' aria-label='Filtrar ejercicios por grupo'>" +
      GRUPOS.map(function (g, i) {
        return "<button type='button' data-ejx-g='" + esc(g.id) + "' aria-pressed='" + (i === 0 ? 'true' : 'false') + "'>" +
          esc(g.nom) + ' (' + (counts[g.id] || 0) + ')</button>';
      }).join('') +
      '</div>' +
      "<div class='seg tg' role='group' aria-label='Modo de visualización'>" +
      "<button type='button' data-ejx-modo='3d' aria-pressed='false'>Sólo 3D (" + con3d + ')</button>' +
      '</div>' +
      "<span class='ejx-cnt' id='ejxCnt' aria-live='polite'>Mostrando " + EJ.length + ' de ' + EJ.length + '</span>' +
      '</div>';

    var ciencia = U.acc('La ciencia detrás de los ejercicios: economía, sin pesas, tendón y niveles',
      "<div class='gcards'>" +
      [
        ['Por qué fuerza si haces bici y corres', '<b>+2–8 % economía · sin volumen inútil</b>',
          '<p>La fuerza pesada o unilateral exigente eleva la rigidez músculo-tendinosa (<i>stiffness</i>) y el reclutamiento neural: cada zancada y cada pedalada gasta menos oxígeno sin cambiar tu VO₂máx ni hacerte pesado' + cita('ronnestadMujika', 'blagrove', 'storen', 'vikmoen') + '. Además protege tu potencia cuando ya llevas 3 h de carga encima' + cita('ronnestad11') + '.</p>'],
        ['Por qué el peso corporal y la banda sí funcionan', '<b>Tensión mecánica ≠ sólo barra</b>',
          '<p>Cargas bajas o peso corporal producen adaptaciones equiparables si acumulas estímulo manteniendo <b>1–3 repeticiones en reserva (RIR)</b>, sin llegar al fallo sistemático' + cita('schoenfeld', 'plotkin', 'refalo') + '. Cuando viajas o entrenas en Charlotte sin pesas, subes la exigencia pasando a <b>una pierna (búlgara, PDR)</b>, alargando la <b>bajada a 3–4 s</b> y usando pausas de 1–2 s' + cita('douglas') + '.</p>'],
        ['Tendones, lumbar y prevención real', '<b>Estiramiento sólo no evita lesiones</b>',
          '<p>Los programas de fuerza reducen lesiones deportivas a cerca de un tercio, mientras el estiramiento pasivo aislado apenas reduce riesgo' + cita('lauersen') + '. Los tendones (Aquiles, rotuliano) necesitan cargas lentas e isométricas con monitoreo de molestia ≤ 3/10' + cita('bohm', 'silbernagel') + '; el hombro en bici necesita tracción horizontal y rotación externa escapular' + cita('kibler') + '.</p>'],
        ['Orden, descansos y dosis semanal', '<b>Cómo combinarlo con carrera y bici</b>',
          '<p>Separa fuerza y cardio intenso ≥ 6 h (o pon la fuerza después del día duro para minimizar interferencia)' + cita('wilson') + '. Descansa 90–120 s en básicos de pierna/tracción y 45–60 s en accesorios de V-taper' + cita('grgicRest') + '. Con <b>2 sesiones/semana</b> progresas; con <b>1 en semana de carrera</b> mantienes lo ganado' + cita('mujika16') + '.</p>']
      ].map(function (c) {
        return "<article class='gcard'><h5>" + c[0] + "</h5><span class='ver'>" + c[1] + '</span>' + c[2] + '</article>';
      }).join('') +
      '</div>' +
      '<h5>Cómo subir de nivel (N1 → N2 → N3) sin dañar tejidos</h5>' +
      "<ol class='ejx-reglas'>" +
      '<li><b>1. Estabilidad y rango limpio (N1):</b> domina la alineación de rodilla, escápula y pelvis neutra antes de cargar peso o acelerar.</li>' +
      '<li><b>2. Tiempo bajo tensión (N2):</b> cuando superes el tope de repeticiones sin perder técnica, frena la fase excéntrica a <b>3–4 s</b> o añade pausa de <b>1–2 s</b> abajo.</li>' +
      '<li><b>3. Carga o palanca (N3):</b> añade mancuerna/mochila, eleva pies (flexiones/puente) o pasa al rango unilateral completo. Regla de oro: termina con <b>1–3 reps en reserva</b>.</li>' +
      '</ol>' +
      '<p><small>¿Quieres ver qué rutina toca según tu etapa? Mira <a href="#vtaper">V-taper</a>, <a href="#prevencion">Prevención</a> y <a href="#barra">Barra (de 0 a 10 dominadas)</a>.</small></p>', true);

    var refsAcc = U.acc('Referencias científicas de este catálogo', listaRefs() + '<small>Metaanálisis y ensayos comprobados con DOI (compartidos con Guía de resistencia y Barra).</small>', false);

    return U.modhead('32', 'Biblioteca de ejercicios: ciencia, sin pesas y niveles',
      'Los ' + EJ.length + ' movimientos que usa tu plan (' + con3d + ' con animación 3D interactiva y ' + (EJ.length - con3d) + ' con diagrama técnico): qué trabaja cada uno, por qué sirve según la ciencia, cómo hacerlo sin equipo y cómo subir de nivel.') +
      ciencia +
      bar +
      "<div class='ejx-grid' id='ejxGrid'>" + EJ.map(tarjeta).join('') + '</div>' +
      refsAcc;
  }

  function montar(sec) {
    var root = sec || document, bar = root.querySelector('#ejxBar'), grid = root.querySelector('#ejxGrid'), cnt = root.querySelector('#ejxCnt');
    if (!bar || !grid) return;
    var grupo = 'todos', solo3d = false;
    function filtrar() {
      var visibles = 0;
      grid.querySelectorAll('.ejx-card').forEach(function (card) {
        var okG = grupo === 'todos' || card.getAttribute('data-g') === grupo;
        var ok3d = !solo3d || card.getAttribute('data-3d') === '1';
        var show = okG && ok3d;
        card.hidden = !show;
        if (show) visibles++;
      });
      if (cnt) cnt.textContent = 'Mostrando ' + visibles + ' de ' + EJ.length;
    }
    bar.addEventListener('click', function (ev) {
      var bG = ev.target.closest('button[data-ejx-g]');
      if (bG) {
        grupo = bG.getAttribute('data-ejx-g');
        bar.querySelectorAll('button[data-ejx-g]').forEach(function (x) {
          x.setAttribute('aria-pressed', x === bG ? 'true' : 'false');
        });
        filtrar();
        return;
      }
      var bM = ev.target.closest('button[data-ejx-modo]');
      if (bM) {
        solo3d = !solo3d;
        bM.setAttribute('aria-pressed', solo3d ? 'true' : 'false');
        filtrar();
      }
    });
  }

  App.mods.push({ id: 'ejercicios', nom: 'Ejercicios', tab: 'Ejercicios', icono: 'M6 9v6M18 9v6M4 12h16M8 7v10M16 7v10', render: render, montar: montar });
})(this);
