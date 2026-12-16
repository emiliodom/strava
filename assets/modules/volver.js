/* volver.js — Pestaña «Volver» de la Guía de resistencia (módulo 38): cómo volvió Alain Robert de caídas casi mortales al nivel más
   alto, leído en su autobiografía «With Bare Hands» (capítulos citados como cap. N; «pról.» = prólogo del cirujano), y qué dice la
   ciencia de cada lección. Sólo hechos del libro; lo que es interpretación nuestra va marcado. Citas traducidas (traducción propia).
   Las 13 referencias se comprobaron en Crossref (DOI, autor, revista, volumen y páginas) el 9 dic 2026.
   El dossier completo (cronología, entrenamiento, mentalidad, frases, ciencia y hoja de ruta) está en docs/alain-robert.md. */
(function (global) {
  'use strict';
  var App = global.App, U = App.ui, esc = App.esc;

  var REFS = [
    ['ardern16', 'Ardern CL, Glasgow P, Schneiders A, et al. (2016). 2016 Consensus statement on return to sport from the First World Congress in Sports Physical Therapy, Bern. Br J Sports Med 50:853–864.', '10.1136/bjsports-2016-096278'],
    ['ardern13', 'Ardern CL, Taylor NF, Feller JA, Webster KE (2013). A systematic review of the psychological factors associated with returning to sport following injury. Br J Sports Med 47:1120–1126.', '10.1136/bjsports-2012-091203'],
    ['gabbett', 'Gabbett TJ (2016). The training–injury prevention paradox: should athletes be training smarter and harder? Br J Sports Med 50:273–280.', '10.1136/bjsports-2015-095788'],
    ['silbernagel', 'Silbernagel KG, Thomeé R, Eriksson BI, Karlsson J (2007). Continued sports activity, using a pain-monitoring model, during rehabilitation in patients with Achilles tendinopathy: a randomized controlled study. Am J Sports Med 35:897–906.', '10.1177/0363546506298279'],
    ['askling', 'Askling CM, Tengvar M, Thorstensson A (2013). Acute hamstring injuries in Swedish elite football: a prospective randomised controlled clinical trial comparing two rehabilitation protocols. Br J Sports Med 47:953–959.', '10.1136/bjsports-2013-092165'],
    ['vdhorst', 'van der Horst N, Smits DW, Petersen J, Goedhart EA, Backx FJG (2015). The preventive effect of the Nordic hamstring exercise on hamstring injuries in amateur soccer players: a randomized controlled trial. Am J Sports Med 43:1316–1323.', '10.1177/0363546515574057'],
    ['alattar', 'Al Attar WSA, Soomro N, Sinclair PJ, Pappas E, Sanders RH (2017). Effect of injury prevention programs that include the Nordic hamstring exercise on hamstring injury rates in soccer players: a systematic review and meta-analysis. Sports Med 47:907–916.', '10.1007/s40279-016-0638-2'],
    ['driskell', 'Driskell JE, Copper C, Moran A (1994). Does mental practice enhance performance? J Appl Psychol 79:481–492.', '10.1037/0021-9010.79.4.481'],
    ['hatzi', 'Hatzigeorgiadis A, Zourbanos N, Galanis E, Theodorakis Y (2011). Self-talk and sports performance: a meta-analysis. Perspect Psychol Sci 6:348–356.', '10.1177/1745691611413136'],
    ['reds', 'Mountjoy M, Sundgot-Borgen JK, Burke LM, et al. (2018). IOC consensus statement on relative energy deficiency in sport (RED-S): 2018 update. Br J Sports Med 52:687–697.', '10.1136/bjsports-2018-099193'],
    ['lauersen', 'Lauersen JB, Bertelsen DM, Andersen LB (2014). The effectiveness of exercise interventions to prevent sports injuries: a systematic review and meta-analysis of randomised controlled trials. Br J Sports Med 48:871–877.', '10.1136/bjsports-2013-092538'],
    ['soligard', 'Soligard T, Myklebust G, Steffen K, et al. (2008). Comprehensive warm-up programme to prevent injuries in young female footballers: cluster randomised controlled trial. BMJ 337:a2469.', '10.1136/bmj.a2469'],
    ['milewski', 'Milewski MD, Skaggs DL, Bishop GA, et al. (2014). Chronic lack of sleep is associated with increased sports injuries in adolescent athletes. J Pediatr Orthop 34:129–133.', '10.1097/BPO.0000000000000151']
  ];
  var NUM = {};
  REFS.forEach(function (r, i) { NUM[r[0]] = i + 1; });
  function c() {
    var ns = Array.prototype.slice.call(arguments).map(function (k) { return NUM[k]; }).filter(Boolean);
    return " <sup class='ref'>[" + ns.join(', ') + ']</sup>';
  }
  function lista() {
    return "<ol class='grefs'>" + REFS.map(function (r) {
      return '<li>' + esc(r[1]) + " <a href='https://doi.org/" + r[2] + "' target='_blank' rel='noopener'>doi:" + r[2] + '</a></li>';
    }).join('') + '</ol>';
  }
  function cards(arr, fn) { return "<div class='gcards'>" + arr.map(fn).join('') + '</div>'; }

  /* [cuándo, qué pasó, cómo quedó, capítulo] */
  var CAIDAS = [
    ['18 ene 1982 · 19 años', 'Rapel rápido cerca de Aix-en-Provence con la cuerda pasada por una cinta en vez de un mosquetón: la cinta se fundió y cayó 15 m.',
      'Radio y carpo derechos rotos, nariz rota, calcáneo derecho destrozado e infección ósea que casi le cuesta el pie. 3 operaciones. Volvió a escalar en unos 4 meses.', 'cap. 3'],
    ['29 sep 1982', 'Rapel sobre un nudo mal hecho por unos alumnos, sin revisarlo. Cayó de cabeza sobre roca.',
      '5 días en coma profundo, cráneo fracturado, muñecas y antebrazos «hechos migas», pelvis, codo y rodilla destrozados, nervio cubital dañado. 2 meses de hospital y 6 operaciones. El cirujano: invalidez de por vida, «manos decorativas».', 'cap. 3'],
    ['1993', 'Enseñando a dos principiantes, presumió escalando con las manos a la espalda y cayó desde unos 8 m.',
      'Segundo coma, más de 5 h de quirófano, rótula, nariz, muñeca y pómulo rotos. Por segunda vez le dicen que la escalada es «cosa del pasado». Francia le reconoce un 66 % de incapacidad.', 'cap. 3'],
    ['27 dic 2003', 'En el muro de su desván (2,5 m, sobre cemento, sin colchoneta). No recuerda la caída.',
      'Doble fractura de cráneo, crisis epiléptica (no se sabe si fue causa o consecuencia) y pulgar izquierdo roto con el ligamento desgarrado.', 'cap. 12']
  ];
  /* incidentes menores que también enseñan algo: [qué, lección, capítulo] */
  var MENORES = [
    ['Vértigo en la torre Elf y en el Dresdner Bank', 'el cristal espejado le desorienta y tiene que pararse a estabilizarse varias veces', 'cap. 1, 4'],
    ['Descarga de un cable antipalomas en Milán', 'cae 3 m sin hacerse daño: «desde mis hospitalizaciones tengo mucho miedo a caer»', 'cap. 4'],
    ['Golpe de calor en la Grande Arche (1999)', 'la fecha la puso el patrocinador en plena ola de calor; le bajan con un torno a media pared', 'cap. 11'],
    ['Borneo', 'sube la mitad superior como si fuera un récord con calor ecuatorial y acaba al borde del malestar', 'cap. 8'],
    ['Montparnasse con viento helado', 'pierde la sensibilidad de manos y pies; los bomberos le sostienen arriba', 'cap. 2'],
    ['El semáforo antes de Taipei 101', 'cae sobre el codo, vuelve a subir 10 min después con los dedos dormidos y acaba operado 6 días antes de la escalada', 'cap. 11']
  ];
  /* cómo entrenaba: [título, texto] */
  var ENTRENO = [
    ['Empuja con las piernas', '«Nunca tires con los brazos: empuja con las piernas.» Las piernas son más fuertes y ahorran los brazos; con sus muñecas, además, era compensar (cap. 3).'],
    ['Sesiones cortas e intensas', 'En el muro del desván, 2–3 sesiones al día de 30 min como máximo, y descanso tras fallar un movimiento 3 veces (cap. 12).'],
    ['Peso corporal', '100 flexiones seguidas, unas 40 a un brazo y «la tabla»: colgado de una barra con el cuerpo horizontal (cap. 2, 5, 8).'],
    ['Aguantar con el músculo cargado', 'Atribuye a su entrenamiento «del ácido láctico» poder seguir con los antebrazos llenos (cap. 5). En roca, Verdon y Lubéron son su entrenamiento normal, y también corre.'],
    ['Ensayo antes del solo', 'Subía con cuerda las vías que luego haría sin ella, a veces el mismo día; antes del segundo intento a Polpot limpió las presas con un cepillo de dientes (cap. 9, 10).'],
    ['Reconocer el terreno', 'Pruebas de noche en los edificios; 5 años, 5 viajes y los turnos de los guardias para la Torre Sears (cap. 7, 10).'],
    ['Detalles de material', 'Ató los pies de gato para endurecerlos y así resolvió la GAN tras dos fracasos; una talla más para el cristal; esparadrapo en los dedos (cap. 2, 7).'],
    ['Ritmo y agarre', 'En la Sears buscó «un ritmo sabio y constante» y aflojó el agarre para ahorrar energía; descansaba colgado de un brazo sacudiendo el otro (cap. 10).']
  ];
  /* mentalidad: [título, texto] */
  var MENTE = [
    ['El miedo afina', '«El miedo es un mecanismo de supervivencia… afina los reflejos» (cap. 10). Pero en Polpot perdió la concentración de golpe y pidió una cuerda: el miedo también se entrena.'],
    ['Riesgo calculado', 'Compara cuánto aguanta el esfuerzo con cuánto dura la vía: si la vía es más corta, es posible (cap. 2).'],
    ['Rituales', 'Limpiar los pies de gato es «un momento de meditación»; se aísla antes, escribe postales para soltar tensión, llama a su mujer y usa el humor como válvula (cap. 5–12).'],
    ['Visualizar con cabeza', 'Estudia la fachada imaginando cada movimiento y el esfuerzo (pref.), pero avisa: imaginar demasiado también aterra (cap. 7).'],
    ['Piso a piso', 'En la nube de la Sears: «si lo consigo 20 veces más, lo logro» (cap. 10).'],
    ['La bajada', '«La mayoría de los alpinistas mueren bajando, cuando se relaja la concentración» (cap. 10). En Barrancas, la bajada fría inicial y el final cansado.'],
    ['El optimismo engaña', 'El cable del Golden Gate iba a ser de 15 min y fue de 45, con pánico a mitad (cap. 5). Planifica con el escenario lento.'],
    ['Volver a intentarlo', 'La GAN en 3 intentos y ~4 meses; Montparnasse en 3, el último en 35 min en vez de 90; Polpot 5 días después de casi caer (cap. 2, 10).'],
    ['La edad', '«Muscularmente ahora soy más débil, así que lo compenso con experiencia» (cap. 12).'],
    ['El equipo', '«Los atletas tienen compañeros y entrenadores… mi equipo son mi familia y mis amigos» (cap. 12).']
  ];
  /* hoja de ruta: [compromiso, cómo] */
  var RUTA = [
    ['Un muro de ladrillo por objetivo', 'Tarea medible y escalones pequeños; se sube sólo si el anterior no deja rastro al día siguiente. Isquio: puente isométrico → a una pierna → excéntrico → nórdico asistido. Rodilla: sentadilla media sin dolor → bajada de escalón lenta → trote con pasos cortos. Velocidad: umbral cómodo → cuestas → rectas → series.'],
    ['Calentar es parte de la sesión', 'Con menos de 12 °C, 10 min en movimiento antes de correr (caminar rápido, sentadilla media, balanceos, puente, 2–3 min muy suave). Estirar no protege; calentar y la fuerza, sí. Malla larga por debajo de 10 °C.'],
    ['El fácil es fácil', 'En un día fácil, ningún kilómetro por debajo de 6:30/km. La intensidad va sólo en los días con etiqueta de calidad.'],
    ['La regla del dolor', 'Hasta 3/10 durante y nada a la mañana siguiente; si sube, un escalón atrás. Tirón, moretón, hinchazón, bloqueo o fallo: se para y se consulta.'],
    ['La racha no manda', 'El mínimo diario puede ser caminando. Las fechas las pone el cuerpo, no Strava ni un compromiso.'],
    ['Fuerza dos veces por semana', 'Pierna a una pierna, cadera, core y tren superior, lejos del fallo: es lo que más previene lesiones.'],
    ['Ensayar antes del día', 'Barrancas: material de frío probado, 60 g/h de carbohidrato en los largos, 50–60 rpm en subida en Crowders, bajada fría comiendo. Nada nuevo el día de la carrera.'],
    ['Trocear lo largo', 'Subidas por tramos de 10–15 min con un trago o un gel; carreras por kilómetros; ritmo constante y sin apretar el manillar.'],
    ['Decidir antes cuándo parar', 'Cada calidad y cada carrera con su criterio de parada escrito. Parar a tiempo es sesión bien hecha.'],
    ['Los detalles', 'Zapatillas y lazada, presión de llantas, luz, guantes. Repaso semanal del material como ritual.'],
    ['Energía y sueño', 'No recortar comida para llegar más ligero; 7–8 h de sueño; nada de alcohol la víspera de un evento.'],
    ['El equipo', 'La familia sabe el plan; revisión semanal en la bitácora: qué salió bien, qué fue controlable, qué ajustamos.']
  ];

  /* [después de, qué logró, cuánto tardó] */
  var VUELTAS = [
    ['La caída de sep 1982', 'Fin de 1984: «L\'Abominable Homme des Doigts», 7b+ en solo integral, el nivel más alto del momento. 1992: encadena tres vías sin parar, 8b sin cuerda, probablemente el primero de la historia.', '2 años sin pared; nivel mundial a los 2 años; techo a los 10'],
    ['La caída de 1993', 'Verano de 1994: su primer edificio (Citicorp Center, Chicago, 48 pisos). Después, la Torre Sears (442 m, terminada entre nubes y cristal mojado) y sus mejores solos en roca (8a+ y 7c+).', 'Alrededor de 1 año'],
    ['La fractura de cráneo de 2003', '21 feb 2004: National Bank of Abu Dhabi, 180 m en 40 min, con el pulgar roto entablillado.', 'Menos de 2 meses (ver «Lo que no»)']
  ];

  /* lecciones: [título, lo que hizo (libro), lo que dice la ciencia, refs] */
  var LECCIONES = [
    ['Empieza ridículamente pequeño y mide', 'Tras el coma de 1982 encontró un muro de ladrillo de 2,5 m y lo recorrió de lado a 50 cm del suelo, donde caer no costaba nada. Al principio aguantaba 2–3 ladrillos. Tardó 2 meses en avanzar 1 m, y 2 años en recorrerlo entero. Al final se sentía «más fuerte que antes» (cap. 3).',
      'Es la idea del consenso de Berna sobre la vuelta al deporte: la vuelta es un continuo, de participar a entrenar y luego a rendir, con criterios en cada paso y no por calendario. La carga sube por escalones que el tejido tolera.', ['ardern16']],
    ['Lo que se mide es la carga, no las ganas', 'Sus sesiones en el muro de casa eran de 30 min como máximo, 2–3 al día, porque «son intensas y los músculos necesitan descansar». Regla propia: si fallaba un movimiento 3 veces, descanso antes de volver a intentarlo (cap. 12).',
      'Los picos de carga frente a lo habitual (subir de golpe lo que el cuerpo no ha preparado) se asocian a más lesiones. Una carga alta construida poco a poco, en cambio, protege.', ['gabbett']],
    ['El dolor es un límite, no un enemigo', 'Su cirujano cuenta que trataba el dolor como «el precio a pagar y también como una frontera, una línea roja natural» (pról.).',
      'El modelo de control del dolor permite seguir entrenando durante la rehabilitación si el dolor durante el ejercicio no pasa de 5/10 y se ha calmado a la mañana siguiente. En un ensayo con tendinopatía de Aquiles, seguir activo así funcionó igual de bien que parar.', ['silbernagel']],
    ['Compensa en lugar de parar', '«Nunca tires con los brazos: empuja con las piernas» (cap. 3). Con muñecas que no cierran el puño, cambió la técnica para que trabajaran las piernas y no el agarre.',
      'Para el isquiotibial, la rehabilitación con ejercicios de alargamiento (protocolo L de Askling) devolvió a los futbolistas a la competición antes que la convencional. Y el nórdico como prevención reduce las lesiones de isquio aproximadamente a la mitad. Quiere decir: cargar bien el músculo, no protegerlo para siempre.', ['askling', 'vdhorst', 'alattar']],
    ['Calienta en vez de estirar', 'Trataba los detalles previos como parte del intento: repasar, limpiar, preparar (cap. 10). Nuestra versión, tras la rodilla del 9 dic con 10 °C: el calentamiento es parte de la sesión.',
      'Estirar no reduce las lesiones; la fuerza es la intervención que más las previene, y un calentamiento estructurado en movimiento (el programa 11+) las redujo en un ensayo grande.', ['lauersen', 'soligard']],
    ['Ensaya antes del día', 'Hacía los solos que antes había escalado con cuerda, probaba los edificios de noche y estudió la Torre Sears durante 5 años (cap. 9–10). La víspera de Polpot limpió las presas con un cepillo de dientes y repasó cada movimiento.',
      'La práctica mental mejora el rendimiento, más en tareas con mucho componente de decisión y movimiento, y sobre todo cuando se combina con práctica real.', ['driskell']],
    ['Divide lo largo en trozos', 'En la Sears usaba los edificios vecinos como marcas de altura y, dentro de la nube, iba piso a piso: «si lo consigo 20 veces más, lo logro» (cap. 10).',
      'El diálogo interno con instrucciones concretas o de motivación mejora el rendimiento de forma moderada y fiable, también en resistencia.', ['hatzi']],
    ['El miedo se entrena, no se niega', '«El miedo es un mecanismo de supervivencia y no debería frenar la acción: afina los reflejos» (cap. 10). Pero lo admite: en Polpot perdió la concentración de golpe y pidió una cuerda.',
      'En la vuelta tras una lesión, el miedo a volver a lesionarse y la poca confianza son de lo que más frena a los deportistas; la confianza se construye con exposiciones graduales que salen bien.', ['ardern13']],
    ['Saber parar es saber sobrevivir', 'Abandonó la columna Vendôme, dos veces la torre GAN, Montparnasse bajo la lluvia y bajó 12 pisos de la Concorde-Lafayette «completamente vacío» (cap. 2, 7). «Saber cuándo parar es, sobre todo, saber sobrevivir.»',
      'Decide antes de empezar cuándo vas a parar, porque en el momento la decisión sale peor. Es lo mismo que ya tienes escrito en la agenda: «si el isquio tira, la milla».', ['ardern16']]
  ];

  var NO = [
    ['Volvió a probar un nervio recién lesionado', 'Con los dedos dormidos tras caer sobre el codo, volvió a subir al semáforo 10 minutos después, y el día de la operación escaló en el desván (cap. 11).'],
    ['Rechazó una operación por una fecha', 'Rechazó operarse el pulgar y 2 meses de inmovilización y entrenó con la fractura (cap. 12). El libro no cuenta cómo quedó el pulgar.'],
    ['No quiso diagnóstico', 'Tras una crisis con fractura de cráneo, se fue antes de la cita con el neurólogo y no se hizo el electroencefalograma (cap. 12).'],
    ['La fecha pública por delante', 'Las fechas que imponían patrocinadores o la televisión le llevaron al golpe de calor de la Grande Arche y a escalar Taipei 101 bajo la lluvia (cap. 11). En tu caso sería forzar una carrera con el isquio sin curar.'],
    ['El ego', 'Su tercera caída grave fue por presumir ante principiantes (cap. 3).'],
    ['Entrenar sin red', 'Muro sobre cemento y sin colchoneta, que es donde se rompió el cráneo (cap. 12).'],
    ['Alcohol alrededor de los grandes días', 'Se emborrachó en el vuelo antes de las Petronas y hacía flexiones con vino entre series (cap. 8).'],
    ['Adelgazar más', 'Perdió 2 kg «de un cuerpo ya ligero» antes de un intento (cap. 2). Interpretación nuestra: en resistencia, comer menos de lo que se gasta frena la reparación del tejido y del hueso.']
  ];

  var FRASES = [
    ['Cada vez que salí cojeando del hospital estaba un poco más limitado, pero también un poco más decidido.', 'cap. 3'],
    ['Notaba un poco de progreso cada vez, aunque se midiera en centímetros o menos.', 'cap. 3'],
    ['Puedes estar en una forma física fantástica, pero fracasarás si tu mente no está centrada y no es resistente.', 'cap. 3'],
    ['En la escalada, el optimismo no siempre es tu mejor amigo.', 'cap. 5'],
    ['Aunque podamos correr 25 millas, la 26 puede ser imposible.', 'cap. 7'],
    ['Saber cuándo parar no sólo es sabio: es necesario, y se nos impondrá si no tomamos la iniciativa.', 'cap. 7'],
    ['Las grandes soluciones a veces salen de los detalles más simples.', 'cap. 2'],
    ['Muscularmente ahora soy más débil, así que lo compenso con experiencia.', 'cap. 12'],
    ['Nunca tires con los brazos: empuja con las piernas.', 'cap. 3'],
    ['Saber cuándo parar es, sobre todo, saber sobrevivir.', 'cap. 2'],
    ['El miedo es un mecanismo de supervivencia y no debería frenar la acción: afina los reflejos.', 'cap. 10'],
    ['La clave de un solo está en gestionar lo desconocido.', 'cap. 5'],
    ['A lo largo de mi vida he aprendido que la perseverancia acaba dando frutos.', 'cap. 2']
  ];

  function render() {
    var historia =
      "<p class='lede'>Alain Robert, el «Spiderman» francés, escaló sin cuerda más de cien edificios y vías de roca del máximo nivel. Antes, a los 19 años, dos caídas le dejaron en coma, con las muñecas pulverizadas y un 66 % de incapacidad reconocida. Esto es lo que cuenta él mismo en «With Bare Hands».</p>" +
      cards(CAIDAS, function (x) {
        return "<div class='gcard'><span class='ver'>" + esc(x[0]) + '</span><h5>' + esc(x[1]) + '</h5><p>' + esc(x[2]) + "</p><p><small class='paren'>" + esc(x[3]) + '</small></p></div>';
      }) +
      '<h4>Y los avisos menores</h4>' + "<ul class='vlv-men'>" + MENORES.map(function (x) {
        return '<li><b>' + esc(x[0]) + '</b>: ' + esc(x[1]) + " <span class='paren'>(" + esc(x[2]) + ')</span></li>';
      }).join('') + '</ul>' +
      '<h4>Y volvió arriba</h4>' +
      cards(VUELTAS, function (x) {
        return "<div class='gcard'><span class='ver'>" + esc(x[2]) + '</span><h5>Después de ' + esc(x[0].charAt(0).toLowerCase() + x[0].slice(1)) + '</h5><p>' + esc(x[1]) + '</p></div>';
      }) +
      "<p><small>Su cirujano, Gérard Hoël, lo resume en el prólogo: «excelente resultado funcional pese a un resultado anatómico poco impresionante». Las muñecas apenas se mueven, los codos no se estiran del todo y no puede cerrar el puño. Lo que superó fueron pronósticos sobre la vida diaria, y él mismo reconoce que la suerte contó: la mayoría de sus compañeros de escalada más serios murieron escalando (cap. 12). Es un caso extremo, no un modelo.</small></p>";

    var metodo = LECCIONES.map(function (l, i) {
      return "<article class='vlv-l'><h4><span class='vlv-n'>" + (i + 1) + '</span>' + esc(l[0]) + '</h4>' +
        "<p class='pr-k'><span class='pr-l'>Lo que hizo</span>" + esc(l[1]) + '</p>' +
        "<p class='pr-k vlv-c'><span class='pr-l'>Lo que dice la ciencia</span>" + esc(l[2]) + c.apply(null, l[3]) + '</p></article>';
    }).join('');

    var no = "<p>Robert cuenta también lo que hizo mal, y conviene leerlo igual de en serio. Lo que sigue <b>no</b> se copia:</p>" +
      cards(NO, function (x) { return "<div class='gcard vlv-no'><h5>" + esc(x[0]) + '</h5><p>' + esc(x[1]) + '</p></div>'; });

    var ti = U.coach('Su muro de ladrillo, en tu semana',
      "<div class='prosa'>" +
      "<p class='pr-lede'>Tu isquiotibial izquierdo no es un coma, pero el método es el mismo: un escalón que salga bien, medido, y el siguiente sólo cuando el anterior no deja rastro.</p>" +
      "<p class='pr-k'><span class='pr-l'>La rodilla del 9 dic</span>2 km a 10 °C con viento, arrancando a 6:23 en frío y con 152 ppm de cadencia: la rodilla se quejó al final. Tu escalón ahora es caminar o trotar muy suave tras 10 min de calentamiento en movimiento; luego 3 km con pasos cortos, y la bici del sábado sólo si pedalea sin dolor.</p>" +
      "<p class='pr-k'><span class='pr-l'>Esta semana (10–13 dic)</span>Ningún kilómetro por debajo de <b class='dato'>6:30</b>, sin rectas, y el sábado la referencia de bici, que no carga el isquio en largo. Tu «muro» es el puente de glúteo: primero isométrico a dos piernas <b class='dato'>3 × 30 s</b>, luego a una pierna y luego excéntrico. Avanza sólo si al día siguiente estás igual o mejor.</p>" +
      "<p class='pr-k'><span class='pr-l'>La regla del dolor</span>Durante el ejercicio, hasta 3/10 en el isquio y nada más a la mañana siguiente. El estudio admitía 5/10 en un tendón; con un músculo cargado, el 3 es criterio prudente nuestro. Si sube, retrocede un escalón; no se para todo.</p>" +
      "<p class='pr-k'><span class='pr-l'>Vuelta a la velocidad (desde el 16 dic)</span>Primero umbral cómodo (<b class='dato'>3 × 6 min</b>), después cuestas cortas (<b class='dato'>8 × 45 s</b>, tras Utah), y la velocidad en llano al final, cuando lo demás no deje rastro. Como Robert con la cuerda antes del solo: primero ensayas lo que asusta en una versión segura.</p>" +
      "<p class='pr-k'><span class='pr-l'>Barrancas, 16 ene</span>55 km y 2.250 m se suben por trozos: la bajada fría inicial comiendo, después el muro de Las Barrancas por tramos de 10–15 min y cada tramo con un gel o un trago. Decide antes de salir dónde y por qué te bajarías: decidirlo en el momento sale peor.</p>" +
      "<p class='pr-k'><span class='pr-l'>Lo que no se negocia</span>Si el isquio da un tirón, sale un moretón o duele al caminar, no hay «volver a subir al semáforo»: se para y se consulta. Información general, no diagnóstico. Y nada de recortar comida para llegar más ligero a la montaña: la reparación necesita energía.</p>" +
      '</div>');

    var entreno = cards(ENTRENO, function (x) { return "<div class='gcard'><h5>" + esc(x[0]) + '</h5><p>' + esc(x[1]) + '</p></div>'; });
    var mente = cards(MENTE, function (x) { return "<div class='gcard'><h5>" + esc(x[0]) + '</h5><p>' + esc(x[1]) + '</p></div>'; });
    var ruta = "<p class='lede'>Lo que seguimos en nuestro camino de fitness funcional: doce compromisos sacados del libro y de la evidencia. Son la referencia para el plan y para la bitácora.</p>" +
      "<ol class='vlv-ruta'>" + RUTA.map(function (x) { return '<li><b>' + esc(x[0]) + '</b><p>' + esc(x[1]) + '</p></li>'; }).join('') + '</ol>' +
      "<p><small>Interpretación nuestra: Robert volvió con un método paciente y medible, un ensayo minucioso y sabiendo parar; falló cuando el ego o una fecha mandaron sobre el cuerpo. Nos quedamos con lo primero.</small></p>";

    var frases = "<div class='vlv-fr'>" + FRASES.map(function (f) {
      return '<blockquote><p>' + esc(f[0]) + '</p><footer>Alain Robert · ' + esc(f[1]) + '</footer></blockquote>';
    }).join('') + "</div><p><small>Traducción propia de la edición inglesa. «With Bare Hands: the Story of a Real-life Spiderman», Alain Robert.</small></p>";

    return U.modhead('38', 'Volver de la caída: lo que enseña Alain Robert', 'Cómo volvió al máximo nivel quien casi muere escalando, contado por él mismo, y lo que dice la ciencia de cada lección. Incluye también lo que hizo mal y conviene no copiar.') +
      U.tabs('volver', [
        ['historia', 'Su historia', historia],
        ['metodo', 'Cómo volvió', "<div class='vlv'>" + metodo + '</div>'],
        ['entreno', 'Cómo entrenaba', entreno],
        ['mente', 'Mentalidad', mente],
        ['ruta', 'Hoja de ruta', ruta],
        ['ti', 'Aplicado a ti', ti],
        ['no', 'Lo que no', no],
        ['frases', 'Frases', frases],
        ['refs', 'Referencias', lista()]
      ]);
  }

  App.mods.push({ id: 'volver', nom: 'Volver de la caída', tab: 'Volver', icono: 'M4 20l5-9 3 4 3-7 5 12M12 4v3', render: render });
})(this);
