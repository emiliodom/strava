## v0.64.3 — 2026-12-26
- Móvil: hero-top envuelve chips (chip de racha ya no se estrecha), tablas de texto envuelven bajo 640 px (3ª columna de «Las tres intensidades» visible). Versión visible en footer («Cumbre v0.64.3»).

## v0.64.2 — 2026-12-26
- Racha unificada: hito 365 el 5 ene 2027 en KPI de calendario y docs/framework (fuera «meta 6 ene» y «6 ene cierre»); la racha sigue, año 2 desde el 6 ene. Test de regresión anti-stale.

## v0.64.1 — 2026-12-26
- Corregida fuga de código JS crudo en Resumen (semáforo en `hoy.js`): concatenación rota reparada + test de regresión que renderiza el semáforo y exige texto sin código (`H.framework`, `esc(`, `' + (`, `undefined`).

## v0.64.0 — 2026-12-25
### Framework atleta v2 + coach recalibrado (decisión de Emilio)
- **La racha no para:** día 365 (5 ene 2027) es hito, no salida. Barrido de salida suave/descanso total/días cero en plan, Hoy, resumen, calendario, actividad, cuerpo, sesiones, Guía y docs. Recuperación dentro de la racha: días mínimo/Z1 + descarga cada 4ª semana.
- **Horas semanales como métrica titular** con suelo y progresión ene–may (6–8 → 8–10 → 9–11 → 9–11,5 pico, taper 5–6), distribución por tiempo 85–90/8–12/2–5 como descripción, no cuota. Bici Z1–Z2 = base programada (0 fichas; ficha sólo con complicación), protagonista del finde alternando ene–feb y bici subordinada a Cobán desde marzo; century 60 controlado 13 feb, 70/85/100 en junio tras Cobán.
- **Escalera de impacto:** carrera 25–30 → 50–58 km/sem, larga 10 → 19 km, +3 km/sem máx. frente a semana de carga comparable, larga ≤35 % semanal y ≤+10 % sobre mayor de 30 días, desnivel 100 → 350 m+, desbloqueo por repetibilidad limpia. Conflictos respetados: century 60→firma#4, firma#6→larga 14 fácil estricta, test 23 feb sin larga protagonista previa, viaje 13 ene sin ficha libre, densidad post-14 mar gobernada (16 mar/27 abr absorción, taper mayo).
- **Fuerza consolidada:** A martes PM tras la calidad/firma + B corta viernes; regla 48 h enmendada (contra intensidad en días separados, no contra fuerza consolidada programada). Campos `fuerzaPM`/`fuerzaB`, `horasSemana`, `protagonista`, `desnivelSemana` en plan, Hoy, Mañana, calendario, Metas y plan.json/plan.ics.
- **Coach recalibrado:** precio proporcional (minutos sobre plan × brecha de intensidad × cercanía a bloqueada), suelo de irrelevancia, una sola mención de precio, intención sólo con input Elegido/Deriva o copy neutro, fuerza faltante antes que km extra, tabla contrafactual sólo con delta >15 %, E de Daniels vs techo de recuperación explicado, patrón separado del episodio. Caso 25 dic leve sin cargo con fuerza K pendiente principal. Firma/cuestas/test/largo con criterio propio y veredicto unificado en coach/calendario/Hoy (parcial = parcial, caminata de racha cuenta). Rojo sin bandera médica no cancela.
- **Calidad bloqueada intacta:** registro, fechas, dosis, techos y sesiones sin cambios; idéntica en los tres selectores. Feed con SEQUENCE/DTSTAMP de release, aserción robusta con --desde rodante; replan con tope acumulado y sin pre-saltar bloqueadas.
- Tests: nuevo `tests/framework-v2.test.mjs` (C1/C6/C10/C15/K1/K2/K14, escalera, barrido de términos) + suite existente actualizada con justificación (fuerza programada 0 fichas, intención no afirmada, rojo sin bandera médica, fuerza A PM en Mañana).

## v0.63.2 — 2026-12-21
- Corregido texto stale del vuelo de vuelta Dec 22: AA 2066 8:17 Salt Lake City → Dallas/Fort Worth (Uber reservado 5:25), conexión AA 1121, llegada Charlotte 17:58; milla mínima nocturna en calle iluminada (aterriza tras el atardecer). Horario del día y feed plan.json/plan.ics regenerados. Registro de calidad bloqueada sin cambios.

## v0.63.1 — 2026-12-21
- Parcial en día bloqueado/largo ya no cuenta como cumplida en Hoy (meta 100 % de la dosis escrita, etiqueta «parcial, no cumplida»); aventura no exime ritmo en día bloqueado.
- `actualizar.sh`: si la aserción del plan-feed falla se restaura el feed anterior y el sync de Strava sigue; motivo «solo plan». `deploy.mjs` incluye plan.json/plan.ics. Versión corregida en README/CLAUDE.md.

## v0.63.0 — 2026-12-21
### Calidad bloqueada: el semáforo ya no negocia (decisión de Emilio)
- Registro canónico único `CALIDAD_BLOQUEADA` en `assets/ajuste.js` (21 dic 2026–14 mar 2027): Firma #1 29 dic 3×6, cuestas 7 ene 6×45 s, Firma #2 26 ene, Firma #3 2 feb, Firma #4 16 feb (4×6 si las dos anteriores repetibles, si no 3×6 misma fecha), test 10K 23 feb, Firma #5 2 mar 4×6, Firma #6 11 mar 4×6. Fecha/dosis/techo/UID inmutables; última pasada sobre los tres volúmenes degrada cualquier otra calidad de la ventana a fácil/aventura flexible (fuera HIIT/tempo/bici-calidad de plantillas, Charlotte, rutina de enero y MEDIO).
- Semáforo = información: verde/amarillo sesión tal cual sin recorte ni extra; rojo sólo bandera médica estrecha (dolor que altera zancada/agudo, fiebre/sistémica, mareo, pecho) cancela sin reprogramar. No hecha = no hecha; parcial ≠ cumplida. Aventura no reetiqueta día bloqueado; selector = sólo volumen flexible.
- Replan: bloqueada y largo nunca se mueven/bajan/convierten, ninguna dura aterriza en la ventana fuera del registro, fuerza no entra en protección 48 h, sin truncado 1,25× en bloqueadas. Fichas sólo para aventura/extras; desplazar calidad no tiene precio. Tarjeta Mañana siempre visible en Hoy.
- Export: `connector/plan-feed.mjs` genera `plan.json`/`plan.ics` (sandbox vm, texto templado, UID estable, `bloqueada:true`, zona por fase, aserción anti-negociación) y `actualizar.sh` lo publica si cambia; ICS/Google del calendario usan el mismo texto bloqueado. Sin envío de correo/eventos en este batch.
- Coherencia: Dec 27/22 y Jan 4 corregidos, meta index, README selector, notas Dec 16 (14:41, 8,3–9 °C) y claims de tempo en Utah, narrativa aventura genérica (Dec 20 conserva su audio). Framework §15 supersede §3/4/7/9/10/11/12/14.
- Tests: nuevo `tests/calidad-bloqueada.test.mjs` (8) + framework-a/coaching-dia actualizados.

## v0.62.0 — 2026-12-20
### Audio natural por contenedor
- Audios pregenerados español MX Martín/Lucía para Historia/Lectura/Precio/Siguiente del 20 dic (Opus 20k mono, carga diferida `assets/audio-coach.js`), botón ▶ en cada contenedor, pausa/stop/velocidad; resto de días fallback TTS navegador por párrafos. Voces sintéticas, no humanas ni clonadas.

## v0.61.0 — 2026-12-20
### Corregido — coach humano, no inventario de bullets (auditoría tres agentes: ciencia/narrativa/UX)
- Emilio: el coach del 20 dic era «super robótico», sin sustento de qué mejorar ni qué ruta seguir, puros bulletpoints. Ahora `narrar()` compone Historia / Lectura / Precio / Siguiente ruta en prosa, con selección de señales (no acumulación), cierre con decisión/pregunta y voz TTS en párrafos.
- Ciencia: fuera «Z1» sin umbrales medidos, «dosis cumplida» por minutos, vatios estimados como veredicto, «pausas parten el estímulo» y prescripción genérica 60 g/h sin registro de comida. Pausas = exposición larga con continuidad interrumpida; century = experimento 45–60 g/h registrado; precio 1 ficha libre, firma 29 dic protegida, veredicto provisional 48 h.
- Render sin `coach-l` ni Bien/Mal/Mejorar; plan escrito y tabla estricta se conservan como ficha. Tests relato aventura Dec20-like + sin FC.

## v0.60.0 — 2026-12-20
### Corregido — el semáforo no puede vender la calidad (auditoría tres agentes)
- Verificación pedida por Emilio: v0.59.2 sí podía sacrificar calidad (fichas fungibles sin suelo, presupuesto sin cobrar, RUTINA_ENE de 5 fichas, firma sin fechar, amarillo recortando contra §11, extra verde gratis).
- Suelo de calidad: fichas etiquetadas 1 calidad/firma + 1 largo + 1 libre; aventura sale de la libre; fuerza 2× protegida fuera de presupuesto; desplazar la Q escala +0,5 por vez en 14 días y la Q abre la semana siguiente (`sueloCalidad`, `precioDesplazarCalidad` en coaching.js, texto en Hoy).
- Amarillo = plan tal cual (A), B sólo con segunda señal; banderas duras completas de §12 en código; extra verde cuesta 0,5 de la libre.
- Firma fechada: 29 dic FIRMA #1 3×6, largo 10 el 3 ene; cancelados TT 5K 7 ene (cuestas 6×45 s), referencias bici a tope 2/9 ene y FTP 30 ene (escalada repetible); RUTINA_ENE reescrita a máx. 2 calidades + largo; techos corregidos en MEDIO (fácil 6:45–7:30 techo 6:30, largo techo 6:40).
- Nueva §14 «Cómo lograr calidad» en docs/framework.md: protocolo firma, scoring/provisional 48 h, protección 48 h, rescate amarillo, métricas 4/8/12 semanas y plan 21 dic–14 mar en divisiones originales §1/§7.

## v0.59.2 — 2026-12-20
- Replan gate Framework A: aventura/mantenimiento no se reprograma ni se cobra dos veces; resumen Utah sin tempo.

## v0.59.1 — 2026-12-20
### Metas por escalones
- Correr: resistencia → trail Retalhuleu → velocidad. Bici: escalada, equilibrio MTB/piedras sin saltos, century mental 50→60→70→85→100 km por checkpoints.
- Fuerza integrada 2× para escalada/equilibrio/trail; secciones app necesarias documentadas en framework §13.

## v0.59.0 — 2026-12-20
### Framework A: coach pone precio, yo elijo reto
- Emilio eligió la opción A tras reanálisis de todo 2026: tipos de día Entrenamiento/Aventura/Mantenimiento, versiones A/B/C, presupuesto 3 fichas/semana, sobregasto elegido permitido con precio, banderas duras absolutas.
- Vocabulario: deuda de carga → sobregasto/presupuesto en coaching y Hoy; aventura se juzga por objetivo/exploración/seguridad/reserva/disfrute.
- Sesión firma por repetibilidad (3×6→4→5 tras 2–3 parejas, verde no compra rep extra, sin lactato inventado, sin dobles).
- Ajuste: 20 dic tempo reemplazado por aventura Utah; 21 dic suelo de racha 1,6–2,5 km fácil, 0 fichas.
- Tests mock nuevos `tests/framework-a.test.mjs` (9) + día completo (16) verdes.

## v0.58.0 — 2026-12-19
### Corregido — el coach lee el día completo, no una actividad suelta
- Emilio (19 dic): el 18 dic hubo tres actividades (racha 2,33 km en frío + Lunch Walk 0,57 km + Afternoon Walk 2,35 km/65 min de aeropuerto) y el coach juzgaba cada una contra el plan entero, como si las caminatas no fueran parte del día. Ahora `assets/coaching.js` reúne primero todas las actividades del día por categoría (correr, caminar, bici, fuerza, nado, otros), con totales de tiempo/distancia/esfuerzo (parcial etiquetado si falta), secuencia por hora e interacciones.
- Roles: sesión principal (la que cumple el tipo escrito), parte de la principal (doble carrera/bici se suma), componente del plan (fuerza/bici/caminata escritos), apoyo suave, desplazamiento/vida diaria (caminata lenta o de aeropuerto/almuerzo: no es sesión fallida) y carga adicional dura. El cumplimiento del plan (volumen, dosis de bici, rangos escritos tipo «2–3 km») se juzga una sola vez a nivel de día; todas las tarjetas del día comparten el mismo veredicto y añaden sólo lo propio, sin contradecirse. La versión «al pie de la letra» de una pieza de apoyo ya no es el plan de carrera entero.
- Interacciones: bici/fuerza dura antes de la calidad o carga dura después se señala con orden y deuda; caminata/bici suave extra es descarga, no deuda; sin FC se dice y no se inventa pulso; caminata ≥1,6 km sin carrera cubre la milla de la racha.
- Tests con mocks en `tests/coaching-dia.test.mjs` (16 casos: 18 dic, una actividad, run+walk, bici dura/suave, doble carrera, fuerza componente/antes de calidad, solo caminata, solo bici, calidad+caminata, sin FC, sin principal, exceso sin culpar a la caminata, render, anomalía excluida). Los mocks viven sólo en el test; ningún dato real se toca.

## v0.57.1 — 2026-12-18
### Corregido — clima del día de vuelo
- `connector/clima.mjs`: los viajes llevan hora límite, no sólo fecha. El 18 dic la racha (08:53, Charlotte) salía con clima de Utah (2 °C, KSLC) porque todo el día contaba como Utah; ahora Utah empieza al aterrizar (~22:00 MT) y el 22 dic la mañana es Utah y la tarde Charlotte. Regenerado `data/clima.json`: sólo cambian las dos actividades del 18 dic (racha: Charlotte, ini 2 °C / mitad 3,9 °C, sensación 2,7 °C, NWS KCLT medido).
- Aclarado en el código: `start_local` es reloj de pared local con «Z» falsa, no UTC (15 dic: bici 08:10 a 16 °C, carrera 20:46 a 7 °C). La calidad del 16 dic fue a las 14:41 locales con 8,3–9 °C medidos; el 0–1 °C era el pronóstico del plan para las 8:00, no la sesión hecha.

## v0.57.0 — 2026-12-17
### Añadido — autorregulación: el semáforo
- **Framework §11 «Autorregulación: el semáforo»** (decisión de Emilio): los frenos no se quitan, se autorregulan. Verde = el plan es el mínimo + UN ítem del menú extra según el tipo de día (nunca intensidad la víspera de calidad/largo, nunca romper techos); amarillo = plan tal cual; rojo = mínimo de la racha o descanso, calidad cancelada/movida sin apilar. Extra ganado con datos: dos semanas llegando verde a las calidades y ejecutándolas enteras sube la carga un escalón; calidad que se apaga = próximo día parecido en amarillo y menú cerrado esa semana. Tolerar ≠ absorber, con el 14–17 dic como ejemplo de calibración. Ningún techo cambia.
- **Hoy: tarjeta «¿Cómo amaneciste?»** con los tres colores (criterios de una línea, chequeo de 1 min), guardado por fecha en el navegador y guía del día según la sesión escrita (menú extra específico, plan tal cual o mínimo de racha). Sin marcar = amarillo por defecto; nunca se preselecciona verde.
- **Coaching** cita el semáforo cuando existe (verde con techo roto o volumen de más = extra no ganado; rojo con sesión clave hecha = no se negocia). Sin marca, generación intacta.
- **Utah 19–21 dic**: línea de semáforo en la agenda (verde en viaje = volumen Z1, nunca intensidad antes del tempo; el tempo no tiene extra).

## v0.56.1 — 2026-12-17
- Coaching: el coach elegido en el toggle Martín/Lucía se marca en ascua (antes ambas píldoras se veían oscuras y no se sabía cuál estaba activo); el no elegido queda apagado sobre la superficie. Mismo refuerzo de fondo/texto en el selector de Velocidad.

## v0.56.0 — 2026-12-17
### Añadido — tu coach en cada actividad
- **Sección de coaching en cada actividad de Sesión del día** (todo el histórico, 620+): veredicto, el plan escrito de ese día (o «sin plan escrito» honesto), lo que salió bien, lo que salió mal, qué mejorar y **cómo habría sido al pie de la letra** (tabla plan / real / estricto estimado + estructura por bloques con minutos y km estimados). Generado en el navegador desde los datos (`assets/coaching.js`), con los techos del marco: fácil 6:30/km, sub-umbral 5:20/km, pasarse = deuda de carga.
- **Avatar y voz**: Coach Martín / Coach Lucía (SVG en línea, paleta del sitio, parpadeo y estado «hablando», `prefers-reduced-motion`), elección guardada en el navegador. Voz con Web Speech API: perfiles masculina/femenina que eligen la mejor voz en español instalada, velocidad ajustable, pausa/detener y resaltado por sección. No es Supertonic: la ruta de mejora (ONNX en el navegador o audio pregenerado) está en `docs/coaching.md`.

## v0.55.2 — 2026-12-17
- **Utah: tempo domingo 20, fácil lunes 21** (decisión de Emilio): el tempo se adelanta al domingo seco (~13 °C) y el lunes queda fácil corto con frente de lluvia/nieve y apertura de Bonjou Founding. Exención por ritmo movida al 20 en `hoy.js`; agenda, bloques y framework actualizados.

## v0.55.1 — 2026-12-16
- Metas (Temporada 2027): fuera los restos de Barrancas — KPI «A de arranque», bloque Ene–may y lista de duras. La guía Barrancas queda como referencia.

## v0.55.0 — 2026-12-16
### Cambiado — ciencia aplicada al marco y al calendario
- **Sub-umbral, no umbral:** 5:30–5:35/km para empezar, ganando 5:20 con series parejas; techo 5:20 y **sin permiso rutinario de 5:15**. Bloque Medio re-anclado (fuera el ~5:05/5:10); re-anclaje con test fresco ene/feb.
- **Calidad diferenciada:** Q1 sub-umbral + Q2 rotando VO2/cuestas (desde feb, para Cobán)/ritmo de media, ~15–20 % del tiempo; largo con ritmo cuenta como calidad. Largo nunca >10 % sobre el mayor de los 30 días previos; pico 18–20 km. **Taper escrito:** 10–14 días, volumen −41–60 %, intensidad mantenida.
- **Fuerza pesada simple:** 2×30–45 min ≥10–12 sem, RPE 7–8,5 sin 1RM/fallo, pliometría baja tras 4–6 sem sin dolor, tronco McGill; días duros duros, nunca pesado la víspera de la clave.
- **Deuda de carga, no castigo:** pasarse ya no degrada ✓ a ≈; se descuenta del próximo fácil/largo, sin recuperar sesiones. Tempo de Utah (21 dic) por esfuerzo (+8–12 s/km en altura), exento de cumplimiento por ritmo.
- **Racha suave con salida:** caminando vale, si duele termina, y al 365 (5–6 ene) la regla se retira. **Sin objetivo de cadencia 180** (sólo +~5 % si el vídeo muestra sobrezancada).

## v0.54.1 — 2026-12-16
### Cambiado — decisiones de Emilio: Utah tempo, Barrancas fuera
- **Utah**: el domingo 20 dic ya no es largo (8–10 km fuera); queda fácil corto de 5 km. La calidad del viaje es el **tempo del lunes 21** en altura, por esfuerzo.
- **Barrancas fuera del todo** (no baja a B): sale de `EVENTOS` en `plan.js` (sin objetivo A ni cuenta atrás A/B; el siguiente A/B es Tecpanpana, 6 feb), de `DIAS_EVENTO`/`MTB_LARGAS` en `ajuste.js` y del conflicto del 17 ene. El 14–17 ene pasa a semana normal de base/recuperación (fácil, base, MTB Z2 2 h, largo fácil 9 km con 5K Bomberos opcional dentro).
- `docs/framework.md` actualizado con ambas decisiones. La pestaña guía «Barrancas» queda como referencia de montaña, sin evento asociado.

## v0.54.0 — 2026-12-16
- Marco de entrenamiento en docs/framework.md (jerarquía A, techos, Utah, Barrancas, cumplimiento).
- ACWR sin veredicto, clima West Valley City, sync detecta datos.min.json nuevo.

# Changelog

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y versionado [SemVer](https://semver.org/lang/es/).
Mientras la versión sea `0.x`, la estructura del JSON de datos y de los módulos puede cambiar entre versiones menores.

## [0.53.7] — 2026-12-16

### Corregido — P0 de la auditoría: precipicio del 1 ene, Hoy y techo fácil
- Datos en ventana móvil de 2 años naturales (`datos.min.json`, respaldo `ano2026_datos.min.json`): el 1 ene 2027 las actividades nuevas aparecen sin perder 2026 ni la racha. `build/clima/deploy/actualizar/sync` sin año fijo.
- Hoy muestra racha día N/365, tira Utah 18–22 dic, techo del día («no objetivo») y fecha de datos.
- Techo fácil/de volumen: pasarse de +25 % de km o correr el fácil bajo 6:30/km marca ⚠ y degrada ✓ a ≈.

## [0.53.6] — 2026-12-16

### Actualizado — análisis del 16 dic: calidad 1 con series que se apagaron
- `assets/notas.js`: nota del **16 dic**: 10,01 km en 1:03:02 (FC 139/164, cadencia ~162, esfuerzo 64) frente a los 7 km con 3 × 6 min a 5:15–5:25/km planificados; los bloques salieron 5:45/5:26, 5:51/5:53 y 6:06/6:15. El 5:10 era el techo, no el objetivo. Causas: fácil del 14 a 5:06/km, bici del 15, volumen +43 % y salida a las 9:41 en vez de las 8:00. Lo bueno: calidad hecha, pulso controlado, sin avisos de rodilla/isquio y 10 km completados. Mejoras: series por esfuerzo con primera repetición conservadora, techo de volumen en días de calidad, fácil real la víspera, rectas/técnica corta y vídeo de forma pendiente. Resumen de la bitácora hasta el 16 dic.

## [0.53.5] — 2026-12-15

### Actualizado — análisis del 15 dic y calidad movida al miércoles
- `assets/notas.js`: nota del **15 dic**: la calidad 1 no salió. La mañana templada (16 °C) se usó para 90 min de bici en Z1–Z2 (29,6 km, FC 121) y por la noche, con 7 °C y viento de 18 km/h, sólo 2,27 km a 7:17/km (el primer fácil que de verdad fue fácil). Resumen de la bitácora hasta el 15 dic.
- `assets/ajuste.js`: **miércoles 16 = calidad 1** (3 × 6 min a 5:15–5:25/km a las 8:00, 0 °C y viento flojo, sin bici antes); **jueves 17 = fácil 5 km** + fuerza K y prevención lumbar; las cuestas salen de la semana (no encadenar dos calidades con el isquio del 7 dic). El tempo del lunes 21 en Utah pasa a ser la segunda calidad.
- `assets/modules/charlotte.js`, `assets/modules/volver.js`: textos de la semana actualizados.

## [0.53.4] — 2026-12-15

### Cambiado — menos texto denso
- `assets/ui.js`: las notas largas (≥ 260 caracteres y ≥ 3 frases, sin HTML de bloque) se parten solas en frase principal + viñetas; aplica a todos los módulos que usan `U.note`. Las que no se pueden partir sin romper etiquetas quedan como antes.
- `assets/modules/dia.js`: «Análisis de la sesión» en viñetas con bloque «Para la próxima»; «Plan vs. Strava» como filas por componente con estado, cantidad y barra de avance.
- `assets/app.js`: «Leer más» ya no recorta las notas estructuradas.
- `assets/marca.css`: estilos de `.note.est`, `.ver-*` y `.cmp-*`.

## [0.53.3] — 2026-12-15

### Cambiado — portada «Hoy toca» como mini tablero
- `assets/modules/resumen.js`: la sesión de hoy (texto corrido) se divide en fichas (ritmo objetivo, enfoque, horario, clima) y secciones (pasos numerados con el bloque principal resaltado, complemento, techo y «si algo avisa»). Si el texto no se puede dividir, queda el párrafo de antes.
- `assets/marca.css`: estilos del tablero (`.hd-*`), 2 columnas en móvil y 4 fichas en escritorio.

## [0.53.2] — 2026-12-14

### Actualizado — análisis del 14 dic
- `assets/notas.js`: nota del **14 dic**: el fácil de 5 km salió a **5:06/km con FC 144** (esfuerzo relativo 36), 1:09/km más rápido que el del 13 dic con 7 latidos más; muestra forma aeróbica pero rompe la regla del fácil antes de la calidad. El resumen de la bitácora llega al 14 dic.
- `assets/ajuste.js`: fila del 14 dic marcada como hecha; **calidad 1 del 15 dic** con techo de 5:15/km y opción de 2 × 6 min si las piernas van pesadas.

## [0.53.1] — 2026-12-13

### Añadido — guía de Utah y fechas de las pruebas
- Pestaña **Charlotte** (`charlotte.js`): sección nueva **«Utah: calidad con frío y altura (18–22 dic)»**: la semana de tres calidades, el efecto de ~1.300 m (≈ 6 % menos VO₂máx por cada 1.000 m; Wehrlin y Hallén 2006), la calidad por esfuerzo y no por ritmo, el protocolo de frío (calentamiento dentro, recuperaciones al trote, cuello sobre la boca, plan B en cinta con hielo o mala calidad del aire; Castellani et al. 2006, ACSM) y la prueba de la milla del sábado. 2 referencias nuevas comprobadas en Crossref (15 en total).
- Pruebas de bici: referencia 1 el **2 ene** y referencia 2 el **9 ene** en `charlotte.js`, `leccion.js` y en los bloques de `entrenos.js` (Charlotte II incluye el viaje a Utah; Charlotte III, la referencia 2 y el Parkrun de 23:44 como marca a batir).

## [0.53.0] — 2026-12-13

### Añadido — semana de calidad y viaje a Utah (14–22 dic)
- `AGENDA` (`assets/ajuste.js`) del 14 al 22 dic, con el pronóstico de Charlotte y de West Jordan:
  - **Calidad 1 · mar 15**: umbral cómodo 3 × 6 min a 5:10–5:20/km, en la mañana templada de la semana (≈15 °C).
  - **Calidad 2 · jue 17**: 8 × 45 s en cuesta con 1–3 °C, como ensayo de frío para Utah (calentamiento en casa, cuello sobre la boca).
  - **Calidad 3 · lun 21 (Utah)**: 5K de tempo en altura, 1,5 km fácil + 2,5 km a umbral cómodo por sensación (5:20–5:35/km esperado a ~1.300 m) + 1 km suave, a las 7:30–8:45, antes del frente frío y de la visita a las oficinas.
  - **Largo · dom 20**: 8–10 km explorando Salt Lake City a 7:00–7:30/km (el largo pendiente desde el 13 dic).
  - Lun 14 y mié 16 fáciles (5 km) con fuerza O y K; vie 18 milla por la mañana en Charlotte antes del vuelo de las 14:00; sáb 19 bici compartida en Z1 + la milla como prueba de altura y frío, y fiesta de Navidad 18:00–22:00; mar 22 vuelo a las 6:00 y milla al llegar.
- `UTAH` confirmado con `ida` (18 dic), `vuelta` (22 dic), `fechas` 19–21, `altitud` y `bloques` del horario en hora de Utah; `aplicarUtah` respeta las filas de `AGENDA` y sólo pone la milla mínima si falta una. `horarioDe` tiene días de viaje propios (ida y vuelta) y la nota de altura y aire seco.
- Referencias de bici: la 1 pasa al **2 ene** y la 2 al **sáb 9 ene** (fila nueva).
- `connector/clima.mjs`: lugar `ut` (West Jordan, estación NWS KSLC, `America/Denver`) del 19 al 21 dic; `horasNws` usa la zona horaria del lugar.
- `zonas.js` (Horarios): el tramo de Utah va del 18 al 22 dic con su resumen de entrenamiento.

## [0.52.3] — 2026-12-13

### Actualizado — análisis del 12 y 13 dic
- `assets/notas.js`: notas del **12 dic** (5,00 km de noche en progresión 7:48 → 6:20/km tras el trabajo con el suegro, sin bici) y del **13 dic** (el largo de 9–11 km no salió: bici de 33 min en Z1 + 5,29 km a 6:15/km, FC 137, cadencia ~165). La comparación de las dos grabaciones del trote del 13 (misma FC media, hasta 26 pulsaciones de diferencia por km y 4 % en la distancia) confirma que el pulso de muñeca km a km no sirve con frío.
- `resumen` de la bitácora pasa al bloque **29 nov–13 dic**: semana del 7 al 13 dic con 31,7 km a pie (FC 128) y 69,9 km / 4 h 35 de bici, sin series; la rodilla tranquila desde el 10; 5 km diarios como mínimo real; el largo pendiente (lo más largo desde el 21 nov: 7,02 km).
- `connector/anomalias.json`: excluida la segunda grabación del 13 dic (`21336976399`, «Afternoon Run»); se aplica en el próximo sync del servidor.
- `AGENDA`: 12 y 13 dic marcados con lo hecho.

## [0.52.2] — 2026-12-11

### Actualizado — un día civilizado
- `assets/notas.js`: nota del 11 dic. Bici de ruta por Uptown (17,9 km, 65:35, FC 113, esfuerzo 16 a 7 °C): el pulso medio más bajo de todas las salidas en Charlotte. Trote de 5,16 km al anochecer a 6:33/km (FC 130, cadencia ~164 frente a 152 del 9 dic), con los km 2–3 más lentos al escuchar a la rodilla y sin molestia después. El 149 del km 5 se lee con cautela (sensor con frío o un final menos fácil de lo que pareció). Semana 7–11 dic: 21,4 km a pie y 59,5 km / 4 h de bici.
- `AGENDA`: **11 dic** marcado como hecho; **12 dic** se recomienda la milla o 3 km por la tarde y se quita la bici opcional, para llegar fresco al largo del domingo 13.

## [0.52.1] — 2026-12-10

### Actualizado — la rodilla responde
- `assets/notas.js`: nota del 10 dic, 5,01 km en Hickory junto al lago (42:51 en movimiento, FC 133, esfuerzo 24): 2 km caminando de paseo como calentamiento y 3 km de trote a ~6:49/km en Z2, sin molestia en la rodilla tras el masaje del 9 dic. El 159 del km 3 y el 175 de máxima se leen como artefacto del sensor de muñeca con frío. Confirma que lo del 9 dic fue el arranque en frío, no una lesión.
- `AGENDA`: **10 dic** marcado como hecho (5 km); **11 dic** bici suave 45–60 min por la mañana (mejor desde las 10:00, viento 16–22 km/h) + 3 km suaves; **12 dic** sin Parkrun (trabajo con el suegro): la milla o 5 km por la tarde y bici opcional en Z1; **13 dic** el largo sigue, con 10 min de calentamiento caminando; **19 dic** nueva fila con la referencia de bici 1 (movida desde el 12); **2 ene** compara con la del 19 dic.
- Las menciones a la referencia del 12 dic en `entrenos.js`, `charlotte.js` y `leccion.js` pasan al 19 dic.

## [0.52.0] — 2026-12-09

### Añadido — todo Alain Robert, y la hoja de ruta
- **`docs/alain-robert.md`**: dossier completo en español de *With Bare Hands*, con la cronología de lesiones (incluidos vértigo, golpe de calor, frío, el semáforo y la epilepsia sin diagnosticar), cómo se recuperó, cómo entrenaba, su mentalidad, la vuelta al máximo nivel con tiempos, lo que no hay que copiar, las incoherencias del propio libro, 14 frases, una tabla de ciencia con DOI y la **hoja de ruta de 12 compromisos** para nuestro camino de fitness funcional.
- Pestaña **Volver** ampliada (`volver.js`): nuevas pestañas **Cómo entrenaba**, **Mentalidad** y **Hoja de ruta** (los 12 compromisos), avisos menores en «Su historia», 9.ª lección «Calienta en vez de estirar» (Lauersen 2014, Soligard 2008; 13 referencias en total), la rodilla del 9 dic en «Aplicado a ti» y 13 frases.
- Memoria: `docs/memoria/alain-robert-principios.md`, para que los próximos ajustes del plan y de la bitácora sigan esos principios.

## [0.51.1] — 2026-12-09

### Actualizado — rodilla con frío
- `assets/notas.js`: nota del 9 dic con el trote de la tarde (2,00 km en 14:51, 6:23 y 8:52 por km, FC 132, cadencia 152 ppm, 10 °C con viento): la rodilla se quejó al final. Lectura: arranque en frío sin calentar, primer km rápido y zancada larga; la evidencia apunta al calentamiento en movimiento y la fuerza, no al estiramiento (Lauersen 2014, Soligard 2008).
- `AGENDA`: **9 dic** sin 5 km (racha de 2 km, tren superior); **10 dic** día de logística con el suegro, sin bici, la milla caminando o trotando muy suave tras 10 min de calentamiento; **11 dic** 3 km suaves con pasos cortos sólo si la rodilla está normal; **12 dic** la referencia de bici sólo si la rodilla pedalea sin dolor.

## [0.51.0] — 2026-12-09

### Añadido — «Volver de la caída: lo que enseña Alain Robert»
- Nueva pestaña **Volver** en la Guía de resistencia (`assets/modules/volver.js`, módulo 38, `#volver`; 38 módulos en 11 páginas), a partir de una lectura completa de su autobiografía *With Bare Hands* (el libro no se sube al repositorio: `*.epub` en `.gitignore`).
  - **Su historia**: las cuatro caídas graves (1982 ×2, 1993, 2003) con lo que dejó cada una, y cómo volvió: 7b+ en solo integral 2 años después del coma, el primer 8b sin cuerda en 1992 y su primer edificio un año después de la caída de 1993. Con la advertencia de su cirujano: buen resultado funcional, no anatómico, y la suerte también contó.
  - **Cómo volvió**: 8 lecciones (empezar ridículamente pequeño y medir, el muro de ladrillo, la carga y no las ganas, el dolor como límite, compensar en vez de parar, ensayar antes, dividir lo largo, el miedo y saber parar), cada una con lo que dice la ciencia.
  - **Aplicado a ti**: el isquiotibial esta semana, la vuelta a la velocidad del 15–17 dic y Barrancas por tramos.
  - **Lo que no** se copia: lesiones agudas forzadas, rechazar la operación, evitar el diagnóstico, fechas públicas, ego, entrenar sin red, alcohol y adelgazar más.
  - **Frases** (traducción propia) y **11 referencias** comprobadas en Crossref: consenso de Berna, psicología de la vuelta, paradoja carga–lesión, modelo de control del dolor, protocolo L de Askling, nórdico (ensayo y metaanálisis), práctica mental, diálogo interno, RED-S y sueño.

## [0.50.0] — 2026-12-09

### Añadido — la calidad se ve en el calendario
- **Etiqueta de calidad en cada día** (`calendario.js`: `calidadDe`, `etiquetaCalidad`): píldora de color con rayo y el tipo (**Umbral**, **Intervalos**, **Cuestas**, **Sprints**, **Umbral bici**, **Montaña**…) y, en contorno, **Prueba** para las referencias (bici, contrarreloj, FTP). El día lleva además una franja superior y un fondo teñido. También detecta calidades escritas en la agenda («3 × 8 min fuerte») aunque el tipo del día no lo sea.
- La columna semanal dice «⚡ 2 calidades» en vez de «Q 2» y cuenta lo mismo que las etiquetas; la leyenda explica ambas.

### Cambiado — textos largos con diseño editorial
- **`App.ui.prosa`** (`ui.js`): los análisis escritos de corrido se presentan con entradilla en serif, párrafos cortos, rótulos para «Lectura», «Información general», «Lo que sigue»… y cifras con unidad en seminegrita tabular. Se usa en la bitácora (con «Seguir leyendo» para ver una semana de un vistazo), en el resumen de 15 días y en la pestaña «Análisis» del calendario y de Entrenos.
- **«El plan del día»** (`App.ui.pasos` en `actividad.js`): la sesión real de la agenda, por momentos (AM · Tarde 13:30–15:30 · …) con sus piezas y las aclaraciones entre paréntesis en gris, más el recordatorio. Antes la pestaña «Sesión» sólo mostraba la plantilla genérica del tipo (el 12 dic decía «2–3 × 15–20 min» cuando la agenda pide 20 min a tope); la plantilla queda debajo como «Referencia por deporte». En la bitácora, «Lo que decía el plan» es un desplegable con esos pasos.
- Celdas del calendario: **`App.ui.sesionCorta`** quita paréntesis y los complementos que ya salen como icono (prevención lumbar, equilibrio, V-taper), así se lee lo esencial; el texto completo sigue en el detalle.
- «Plan reorganizado» pesa menos (sin mayúsculas); las pestañas internas se deslizan en móvil con desvanecido en vez de cortar la última.
- Entrenos y el modal de Hoy ya no repiten la sesión dos veces; el PDF de entrenos conserva su formato compacto (`detalle(d, D, { sinPlan: true })`).

## [0.49.0] — 2026-12-09

### Plan — semana del 10 al 20 dic
- `AGENDA` (`assets/ajuste.js`): **jueves 10** sin bici y sin series (el H del plan se quita: isquio izquierdo y referencia del sábado), trote fácil 5 km a 6:45–7:15/km + fuerza K de tren superior y puente isométrico; **viernes 11** sin bici, 3–4 km muy suaves y bici a punto.
- **Sábado 12**: por la mañana, trabajo con el suegro; la **referencia de bici 1 pasa a la tarde (13:30–15:30**, 12–13 °C, seco) con regla de salida: si el trabajo dejó piernas o espalda cargadas, Z2 45 min y la referencia al sábado 19 (o al 2 ene). La referencia 2 del **2 ene** también pasa a la tarde para ser comparable.
- **Domingo 13**: largo 9–11 km a 6:45–7:15/km entre 9:00 y 12:00 (lluvia desde las 14:00). **Lunes 14**: lluvia (≈28 mm), R corto + boxeo de sombra.
- Vuelta de la calidad a pie: **martes 15** umbral cómodo 3 × 6 min a 5:10–5:20/km (no intervalos) y **jueves 17** cuestas 8 × 45 s en vez de repeticiones en llano.
- `assets/notas.js`: nota del 9 dic (bici South End 9,5 km, FC 138, esfuerzo 45 en 40 min, fuera de plan; acelerones en los trotes del 7 y 8 dic).

## [0.48.1] — 2026-12-08

### Añadido
- Bitácora del 8 dic: bici de recuperación (16,1 km, 224 m, FC 121, esfuerzo relativo 26) fuera de plan; el trote de 4–5 km queda condicionado al isquiotibial izquierdo y se sugiere un día sin bici antes de la referencia del sábado 12.

## [0.48.0] — 2026-12-07

### Cambiado — pestañas en las secciones más largas
- **Últimos 15 días**: una semana a la vez (Esta semana · Semana pasada · …) en vez de los 23 días desplegados (de ≈13 300 a ≈1 600 px).
- **Tu 2026**: Lecciones · Decisiones 2027 · Gráficas · Eventos · Pronósticos (de ≈5 300 a ≈1 200 px).
- **Ruta Candelaria**: Tus datos · Cómo volver a los 20 km/h · Pasadas de 2026 · La evidencia.
- **Comida**: Calendario (sólo desde el mes actual) · Esta semana · Reglas.
- **Pie, espalda y equilibrio**: todos los desplegables cerrados por defecto.
- Veredictos largos (`.coach` > 900 caracteres) se pliegan por altura con desvanecido y «Leer más», salvo dentro de una pestaña; el texto del veredicto vuelve a la sans para leerse mejor.

## [0.47.0] — 2026-12-07

### Cambiado — una sección a la vez
- **La subnavegación de cada página funciona como pestañas** (`app.js` `mostrar`: clase `oc` en las secciones no activas): en vez de una página larguísima con todos sus módulos seguidos, se ve sólo el módulo elegido. Los enlaces `#modulo` siguen funcionando (abren esa pestaña) y el título de la ventana dice la sección. Al imprimir «Esta página» salen todas las secciones de la página; «Todo el informe», todo.
- `connector/contraste.pagina.js` recorre ahora cada sección por separado y abre todas las pestañas internas, para no auditar menos que antes.
- Navegación de escritorio: los enlaces ya no se encogen ni se montan (Pico les pone margen negativo); caben los 11 desde 1280 px y por debajo se deslizan con desvanecido. El subtítulo de la marca se oculta por debajo de 1440 px.

## [0.46.1] — 2026-12-07

### Añadido
- **Selector de tema Claro · Oscuro · Auto** (`app.js`: `TEMAS`, `modoTema`; icono `auto` en `icons.js`). «Auto» sigue al sistema y cambia en vivo; es el valor por defecto. En escritorio son tres botones (`#tm`, `role=radiogroup`); en móvil se ve sólo el activo y tocarlo pasa al siguiente.

### Corregido
- Botones de alcance del calendario: no se marcaba la pestaña elegida (`App.$` en vez de `App.$$`).
- PDF y Perfil sólo con icono por debajo de 1440 px para que quepa toda la navegación.

## [0.46.0] — 2026-12-07

### Cambiado — calendario por semana y pestañas
- **El calendario abre en la semana actual** (`calendario.js`: `rejillaSemana`, `SEM_OFF`): selector **Semana · Mes · Todo** (preferencia `calVista.alcance`), flechas ‹ Hoy › para moverse, y en pantalla grande la semana entera cabe sin desplazarse, con celdas altas que muestran la sesión completa. Los meses sólo aparecen en «Mes»; el PDF y la impresión siguen sacando todos.
- Cabecera compacta: alcance a la izquierda y plan (estructurada / intermedia / brutal) a la derecha en la misma fila. Diseño, datos visibles, orden de los días híbridos y leyenda pasan a un desplegable «Vista y leyenda».
- **Pestañas debajo del calendario**: Cómo vas (racha, hitos, últimos 7 días, calidad, KPI) · Competencias · Los tres caminos (descripción del plan, ACWR, monotonía, veredicto) · Exportar (.ics/.csv, PDF, buscar).
- **`App.ui.tabs(id, [[clave, etiqueta, html]])`** (`ui.js`): pestañas reutilizables con teclado (flechas), pestaña recordada por id y todos los paneles con título al imprimir.

## [0.45.1] — 2026-12-07

### Corregido — pase móvil (360 px, las 11 páginas)
- **Sin scroll horizontal**: el selector de plan del calendario («Ruta estructurada / intermedia / Camino brutal») desbordaba 84 px; ahora todos los `main [role=group]` son un control segmentado en rejilla que reparte el ancho y deja que el texto salte de línea. La cabecera desbordaba 1 px en todas las páginas.
- **Objetivos táctiles ≥ 36 px**: «Leer más», `summary`, botones `.seg` y botones secundarios; iconos de cabecera de 40 px.
- Subnavegación y barra inferior con desvanecido en el borde derecho para indicar que se deslizan.
- Hero: botón y cuenta atrás en la misma línea en móvil; libro de filas más estrecho en < 380 px.
- Racha e hitos del calendario con el lenguaje editorial (cifra serif, filetes) en vez de tarjetas rellenas.

## [0.45.0] — 2026-12-07

### Cambiado — rediseño editorial «Cumbre»
- **Sistema de diseño nuevo** (`assets/marca.css`, cargado después de `app.css`): papel cálido `#F4EFE6` / tinta `#1D1B17` con un único acento ascua (`#B3401A`, `#F08A5D` en oscuro), tema oscuro carbón cálido en vez de azul marino. Tipografía Fraunces (titulares y cifras) + Inter (interfaz) desde Google Fonts. Filetes finos en vez de sombras, radios pequeños, prosa a ≤ 68ch y más aire entre secciones.
- **Marca**: logotipo «Cumbre» (cima + sol, `App.icons.marca()`), favicon SVG, título «Cumbre · Emilio» y `theme-color` por tema.
- **Iconografía propia** (`assets/icons.js`): set de trazo 1,6 en rejilla de 24 con iconos de deporte nuevos (mtb, caminar, core, yoga, equilibrio, lugar, racha) y de interfaz (flechas, sol/luna, perfil, descargar); `App.icons.deporte()` sustituye a los emoji en `actividad.js`, `dia.js` y el título del calendario. Botones PDF / Perfil / tema con icono.
- **Componentes**: cabecera de módulo tipo revista («N.º 3» + titular serif), KPI como cifras editoriales separadas por filetes, notas con filete lateral sin relleno, veredicto del coach en serif, tablas con filetes, pestañas subrayadas en la navegación y la subnavegación, barra inferior móvil más limpia.
- **Hero de Hoy**: lámina oscura con curvas de nivel; el texto corrido «Calendario / Cumplido / Extra / Pendiente / Mañana» pasa a un libro de filas (`dl.hero-ledger`).
- **Lectura progresiva**: ledes de más de ~220 caracteres y notas de más de ~420 se pliegan a 2 / 5 líneas con «Leer más» (`plegar()` en `app.js`); en PDF e impresión todo sale desplegado.

### Actualizado
- `assets/notas.js`: nota del 7 dic con los datos sincronizados (MTB 16 km / 66 min, 197 m, FC 126; trote PM 5,0 km a 6:29/km, FC 124, con un km a 6:07).

## [0.44.0] — 2026-12-07

### Añadido
- **Bloque Medio Maratón de Cobán** (`assets/ajuste.js`: `MEDIO`, `MEDIO_SEM`, `filaMedio`; `FIN_PLAN` → `2027-05-31`): 16 semanas desde el 9 feb, ya viviendo en Retalhuleu. Adapta el plan del club Atletas Independientes de Retalhuleu (≈47 km/sem sólo a pie, dos días de velocidad, 15K cada domingo) a los datos: arranque en ≈33 km/sem (media previa 26,6) hasta ≈52 en la semana pico, una calidad a pie el martes (umbral ≈5:05/km, intervalos ≈4:45/km, ritmo de media 5:40–5:50/km), medio el miércoles, largo dominical de 10 a 18 km con descargas (1 mar, Semana Santa 22 mar, 19 abr), prueba de 10K el 25 abr, 2 bicis y 2 fuerzas por semana, y carrera el 30 may (`DIAS_EVENTO`, `coban21`). Lo duro y el largo temprano por el calor; el club de las 17:00 sólo encaja algún domingo (choca con el trabajo).
- `assets/entrenos.js`: bloque «Medio Maratón de Cobán» (9 feb–30 may); «Colegio» termina el 8 feb.

### Actualizado
- `AGENDA` 7 dic: MTB suave por la mañana (hecha) + milla de la racha + fuerza K de tren superior y core con banda, sin pierna, por el isquiotibial izquierdo cargado. 8 dic: trote fácil 4–5 km sólo si el isquio está normal (si no, la milla); sin series ni rectas esa semana (la calidad del martes se quita; el sábado 12 es la referencia de bici).
- `assets/notas.js`: nota del 7 dic (lo que contó el usuario; la MTB aún no estaba sincronizada).

## [0.43.2] — 2026-12-06

### Corregido
- **La fuerza en casa ya cuenta** (`connector/build.mjs`, `assets/metrics.js`): Strava registra 1 s «en movimiento» en los entrenos estáticos y `build.mjs` los marcaba como «registro arrancado y parado por error» (`<60 s y <100 m`), así que el «Body weight work» del 6 dic (20 min reales) no sumaba fuerza. Ahora las actividades del grupo `fuerza` con `elapsed_time ≥ 300 s` no se marcan, `normalizar` usa el tiempo total cuando el de movimiento es < 50 % del total, y una salvaguarda en el cliente rehabilita las marcas viejas del JSON ya generado. El 6 dic pasa de «≈» a «✓» en la portada.

### Actualizado
- `assets/notas.js`: nota del 6 dic (5,13 km a 6:29/km con FC 121, esfuerzo relativo 12, + 20 min de fuerza K de tren superior) y `resumen` hasta el `2026-12-06`.

## [0.43.1] — 2026-12-06

### Actualizado
- `assets/ajuste.js` (`AGENDA` `6 dic`): sin bici (se quita la opción Z1 del mediodía); trote muy suave 3–5 km, que puede ser de noche (o la milla), + fuerza K sólo tren superior y core con banda (sin búlgaras ni zancadas) + prevención lumbar 12 min + V-taper W 12 min. Recordatorio con el pronóstico de la noche (lluvia 30 % → ~70 % de 18 a 22 h, viento 20–25 km/h, ~19 °C).
- `aplicarVTaper`: si la fila de `AGENDA` ya trae «V-taper N min (dorsales|hombro posterior|laterales)», sólo marca `d.vt` (icono y contador) sin añadir otro bloque; permite V-taper en domingo cuando se pide a mano.
- `assets/notas.js`: el `resumen` suma la semana 30 nov–5 dic (30,1 km a pie, 7 h 44 de bici / 135 km / 965 m, frente a 22,8 km y 3 h 10 la anterior).

## [0.43.0] — 2026-12-05

### Añadido
- **Pestaña «Tus 5K» en Rendimiento** (`assets/modules/cincok.js`, módulo 35 → `37` módulos en `11` páginas; registrada en `ORDEN` y `PAGINAS.rendimiento` de `assets/app.js` e `index.html`):
  - KPIs del mejor 5K (tiempo real en movimiento para salidas ≥ 5 km; Riegel corto para 4,90–4,99 km), VDOT, mejora frente a la marca anterior y número de salidas de 5 km.
  - Gráfica de progresión de todos los 5K de 2026 (puntos + mejor marca acumulada + referencia sub-23) y parciales km a km de los dos mejores 5K con la media marcada.
  - Análisis del **Parkrun Little Sugar Creek (5 dic)**: 23:44 (4:44/km, récord, −12 s), mitades 11:26 / 12:15, FC de muñeca 139/161, cadencia 178 vs 185 ppm, bici del día 32 km / 976 kJ / RE 57; barras «¿Dónde se fueron los segundos?» (bici de ida a tope, salida a 4:14, chaleco, humedad) con potencial fresco estimado 23:03–23:30; barras de kJ por salida en Charlotte; desplegables «Sin excusas», «Cómo se estimó», «Próximo Parkrun» y «Piernas cargadas: 48–72 h» (información general, no diagnóstico).

### Actualizado
- `assets/notas.js`: nota del 5 dic y `resumen` hasta el `2026-12-05`.
- `assets/ajuste.js` (`AGENDA`): `6 dic` pasa de tirada larga a recuperación (3–5 km muy suaves o la milla, sin fuerza de pierna); nueva fila `12 dic` con la referencia de bici 1 (no se hizo el 5 dic); `2 ene` compara con el 12 dic; `7 ene` usa 23:44 como referencia del 5K.
- `assets/plan.js`: `parkrun_sc` deja de ser tentativo y guarda el resultado. Referencias a «pruebas 5 dic y 2 ene» → «12 dic y 2 ene» en `charlotte.js`, `leccion.js` y `entrenos.js`.

## [0.42.3] — 2026-12-04

### Mejorado
- **Todos los modales con enfoque móvil primero y ajuste de texto (`dialog:not(.reg-modal)`)** (`assets/app.css`, `index.html`):
  - Base unificada para `#pdfDlg`, `#perfil`, `#calDlg`, `#portDlg`, `#ejDlg`, `#entDlg` y `#pdfVista`: ancho fluido (`min(96vw, 720px)`, o `440px` en formularios cortos), alto máximo `90dvh`, cabecera fija al hacer scroll (`sticky`), enlaces y código largos con `overflow-wrap: anywhere` y tablas con `break-word` sin `nowrap` forzado en celdas largas.
  - Pies de modal y acciones (`.pdf-opts`, `.pdf-acc`, `dialog footer`) apilables al 100 % en pantallas `< 520 px` y en fila desde `520 px`, e imágenes de `.ej-dlg` adaptables.

## [0.42.2] — 2026-12-04

### Corregido
- **Ajuste de texto en el modal «Próximos eventos» (`#portDlg`)** (`assets/app.css`, `assets/modules/resumen.js`, `index.html`): se quitó `white-space: nowrap` de `:last-child` dentro de `.port-dlg .tw` (que forzaba la columna `Nota` a >4.000 px y comprimía `Evento` letra por letra), se cambió `overflow-wrap: anywhere` por `break-word` y se añadieron anchos mínimos legibles en `.ev-tbl`.

## [0.42.1] — 2026-12-04

### Actualizado
- **Evaluación de hoy 4 dic, ajuste del fin de semana y Parkrun tentativo del 5 dic** (`assets/plan.js`, `assets/ajuste.js`, `assets/notas.js`, `index.html`):
  - **Bitácora (`notas.js`)**: añadidas las entradas del `3 dic` (`5,01 km` en `31:55` a `6:22/km`, `FC 134`, `RE 23`, sin bici por frío matinal) y `4 dic` (Freedom Park MTB `17,11 km` / `62 min` `FC 117` `148 W` + `7,02 km` / `4,36 mi` en `42:39` a `6:05/km`, `RE 41`; análisis de los primeros `3 km` pesados por frío húmedo al `72 %` tras la bici y caída del sensor de muñeca a `106` y `127 lpm`).
  - **Sábado 5 dic (`plan.js`, `ajuste.js`)**: añadido **Parkrun Sugar Creek 5K + 1 h bici antes y 1 h después (tentativo)** (`parkrun_sc` en `EVENTOS` y `DIAS_EVENTO`), sujeto a trabajo con su suegro; incluye alternativa de `referencia de bici 1` al mediodía (`22–24 °C`) o milla mínima si no puede ir.
  - **Viernes 4, domingo 6 y lunes 7 dic (`ajuste.js`)**: `4 dic` alineado al doble bici+trote (`60 min` + `7 km`) con fuerza K suave para no cargar piernas antes del sábado; `6 dic` permite acortar la tirada larga a `6–8 km` suaves si el sábado hubo Parkrun + 2 h de bici; `7 dic` pasa la referencia de bici al `12 dic` si no se hizo el sábado.

## [0.42.0] — 2026-12-03

### Añadido
- **Integración limpia del buscador y exportación a PDF en Calendario, Entrenos y Portada** (`assets/modules/calendario.js`, `assets/modules/entrenos.js`, `assets/modules/resumen.js`, `assets/app.css`, `index.html`):
  - En `#calendario`: botones compactos **«Buscar entrenos ›»**, **«PDF del mes»** (abre vista previa del mes visible o del nivel activo si está en `Todos`) y **«Centro de PDFs ›»** junto al control de orden híbrido, sin recargar la cuadrícula.
  - En los modales de día de `#calendario` (`#calDlg`), `#entrenos` (`#entDlg`) y `#hoy` (`#portDlg`): fila de acciones rápidas **«PDF de este día / hoy»** y **«PDF de esta semana»** que cierran el modal actual y abren `#pdfVista` directamente, más acceso al centro de PDFs.

## [0.41.0] — 2026-12-03

### Añadido
- **Centro de exportación a PDF por línea de tiempo (`#pdfs`, módulo 34 en «Entrenos»)** (`assets/modules/pdfs.js`, `assets/entrenos.js`, `assets/app.js`, `assets/app.css`, `index.html`, `connector/pdf-entrenos.mjs`, `.gitignore`):
  - **6 alcances de línea de tiempo:** **Día**, **Semana**, **Mes**, **Bloque** (6 bloques del plan), **Nivel** (plan completo Normal / Intermedio / Brutal + tabla comparativa de los tres niveles semana a semana) y **Objetivo** (eventos principales A/B con ventana de preparación, otros eventos o 5 temas: resistencia a pie 10K–21K, montaña/Barrancas, fuerza/V-taper, espalda/equilibrio y pruebas de referencia).
  - Atajos rápidos (`Hoy`, `Esta semana`, `Este mes`, `Próximo objetivo`), selector de **Resumen + rutinas** o **Detalle completo**, interruptor **Sólo desde hoy**, **Vista previa** en modal (`#pdfVista`) e impresión aislada en `#entrenoPrint` (`body.imprimir-entreno`) siempre en tema claro y con los pictogramas vectoriales.
  - Script CLI `connector/pdf-entrenos.mjs` para generar PDFs directo desde terminal en `pdf/` (ignorado en `.gitignore`) reutilizando exactamente `App.pdfs.preparar`.

## [0.40.1] — 2026-12-03

### Actualizado
- **Hoy 3 dic: sin bici por el frío y trote de tarde; pendientes de ayer visibles** (`assets/ajuste.js`, `index.html`): la mañana arrancó a `3 °C` (sensación `−0,1 °C`) y se subió sin bici; el trote fácil de `5–6 km` pasa a la tarde (`15–17 °C`, 12:00–17:00) con banda de pecho. Siguen en la agenda de hoy, sin quitarse, los pendientes del 2 dic: `fuerza K` (banda y peso corporal), prevención lumbar `12 min`, equilibrio `10 min` y V-taper `L`. Jueves y viernes siguen sin bici antes de la referencia de bici 1 del sábado 5 (`22 °C`).

## [0.40.0] — 2026-12-03

### Añadido
- **Nueva página «Entrenos» (`#entrenos`) con el buscador de entrenos** (`assets/entrenos.js`, `assets/modules/entrenos.js`, `assets/app.js`, `assets/icons.js`, `assets/app.css`, `index.html`, `connector/contraste.pagina.js`):
  - Búsqueda por **texto libre** (sesión, tipo, evento, lugar, recordatorio, fecha), **nivel** (Normal · Intermedio · Brutal), **deportes combinables** (correr, bici, fuerza, V-taper, prevención, eventos), **bloque**, **mes**, **tipo** y «desde hoy / todo el plan».
  - Resultados compactos (una línea por día, agrupados por semana en acordeones; abiertos sólo la semana en curso o cuando hay filtros) para no saturar la página; cada fila abre un **modal** con plan, evento, comparación con Strava en días pasados, recordatorio, bitácora y el detalle por deporte con los ejercicios 3D.
  - Capa de datos reutilizable `App.entrenos` (`dias`, `buscar`, `porSemana`, `stats`, `BLOQUES`, `TEMAS`, `NIVELES`) que lee siempre de `App.calExport.dias`, sin duplicar el plan; `App.entrenos.abrir(fecha, plan)` abre el mismo modal desde cualquier módulo.
  - **6 bloques de entrenamiento** con foco e hito: Guatemala (5 oct–24 nov), Charlotte I (25 nov–5 dic), II (6 dic–2 ene), III (3–13 ene), Puente y Reto Las Barrancas (14–17 ene) y Colegio (18 ene–14 feb).
  - La auditoría de contraste (`contraste.pagina.js`) cubre ahora **11 páginas**; el informe completo (`#imprimir`) omite esta página porque ya incluye el calendario.

## [0.39.0] — 2026-12-02

### Corregido
- **Comparación real Hero y modal de portada contra el calendario (`#hoy`)** (`assets/modules/hoy.js`, `assets/modules/resumen.js`, `assets/ajuste.js`, `index.html`):
  - **Separación estricta Plan vs. Strava en `ajuste.js`**: restaurados `2026-11-27` y `2026-11-29..12-02` en `AGENDA` al plan real del calendario (sin reescribir `dia.km`, `dia.minBici` ni `dia.sesion` con resúmenes retroactivos de Strava), evitando que lo ejecutado sustituya al plan ni genere tarjetas inexistentes en «Ver lo de hoy ›».
  - **Desglose por componente (`metasDia`) en `hoy.js` y `resumen.js`**: el hero («Hoy · en curso» / «Hoy · hecho ✓») y el modal «Ver lo de hoy ›» comparan ahora el registro de Strava + casilla `V-taper` frente al calendario real, mostrando por separado **Calendario**, **✓ Cumplido**, **Extra al plan** (sesiones fuera de agenda, p. ej. bici adicional) y únicamente lo **Pendiente** (en lugar de imprimir entera la cadena `dia.sesion` tras «Lo que falta:»).

## [0.38.5] — 2026-12-02

### Añadido
- **Ciencia de calidad a pie por distancia (`5K → 10K → 15K → 21K`)** (`assets/modules/calidad.js`, `assets/modules/sesiones.js`, `index.html`):
  - En `#calidad`: nueva sección abierta («¿Las series a pie tienen que pasar de 5 km para 10K, 15K y 21K?») con la evidencia fisiológica (*Esteve-Lanao*, *Seiler*, *Joyner*, *Maunder*, *Tanaka*, *Jeukendrup*, *Støren*, *Blagrove*) y tabla práctica por distancia, explicando por qué las series útiles se mantienen en `4–6 km` (`8–10 km` totales) mientras la mejora en `10K–21K` depende de volumen fácil (`35–45 km/sem`), tirada larga progresiva (`10 → 16–18 km`), tiempo sostenido en umbral (`20–30 min`), carga de carbohidrato y fuerza unilateral.
  - En `#sesiones`: actualizadas las tarjetas de `Tirada larga` y `Umbral a pie` con las mismas cifras y transferencias a `10K/15K/21K`.

## [0.38.4] — 2026-12-02

### Actualizado
- **Bitácora del 2 dic PM (`Day 331/365`, 5,01 km suaves a FC 128)** (`assets/notas.js`, `assets/ajuste.js`, `index.html`): registrado el trote de tarde (`32:33` mov a `6:30/km`, `RE 17`, `16 °C` en NWS KCLT) que confirma con lectura óptica sana la subestimación por frío del 5K de ayer (`RE 6`), manteniendo en agenda sin cambios el `V-taper L`, el trabajo con banda/peso corporal y la prevención lumbar.

## [0.38.3] — 2026-12-02

### Actualizado
- **Bitácora y plan del 2 dic (Uptown Charlotte AM + recuperación pendiente)** (`assets/notas.js`, `assets/ajuste.js`, `index.html`):
  - Registrada la salida fría de las `7:47 CLT` por `Uptown Charlotte` (`22,21 km`, `131 m D+`, `1 h 25` en movimiento / `1 h 43` total, `15,8 km/h`, `146 W` est., `740 kJ`, cadencia `54,9 rpm`, `1,1 °C` al inicio / sensación `3,3 °C` en NWS KCLT), acumulando `86,1 km` y `4 h 55` de bici en tres mañanas seguidas.
  - Actualizado `2026-12-02` en `AGENDA`: bici de mañana hecha (`85 min`) y pendiente trote muy suave de `3 km` (`Z1`, estrenando banda de pecho), estiramientos y prevención lumbar `12 min` + `V-taper L (5 min)`.

## [0.38.2] — 2026-12-01

### Actualizado
- **Análisis del doble duro del 1 dic (MTB AM + 5K PM en frío)** (`assets/notas.js`, `assets/ajuste.js`, `index.html`):
  - Registrado en la bitácora el 5K del día 330 (`5,02 km` en `25:32` en movimiento / `29:16` total a `5:06/km`, máx. `3:54/km`, `172` pasos/min y último km subiendo `7 m` en `5:07`), documentando la subestimación de muñeca por vasoconstricción en frío (`121` lpm media / `RE 6`).
  - Ajustados `2026-12-01`, `2026-12-02` (`R 3 km` suave con banda de pecho) y `2026-12-03` (`E 6 km` fácil en lugar de calidad `H`) en `AGENDA` para absorber las `3,5 h` de bici + `5K` a tope en 48 h antes del test de bici del sábado 5 (`22 °C`).

## [0.38.1] — 2026-12-01

### Actualizado
- **Bitácora y agenda del 1 dic (MTB Renaissance Park)** (`assets/notas.js`, `assets/ajuste.js`, `index.html`):
  - Registrada la salida matutina técnica en `Renaissance Park` (`19,16 km`, `226 m D+`, `1 h 30` en movimiento / `2 h 03` total, `12,8 km/h`, máx. `34,7 km/h`, cadencia media `59,1 rpm`, `135 W` est., `729 kJ`; `8,9 °C` / sensación `6,0 °C` en NWS KCLT).
  - Ajustado `2026-12-01` en `AGENDA`: bici completada y sólo trote suave de `2–3 km` para la racha + prevención lumbar `12 min` hoy (posponiendo la calidad a pie al jueves tras sumar `3,5 h` y `63,9 km` de bici en 48 h).

## [0.38.0] — 2026-11-30

### Añadido
- **Nueva pestaña `#ejercicios` («Ejercicios», módulo 32 en «Cuerpo y ciencia»)** (`assets/modules/ejercicios.js`, `assets/app.js`, `assets/app.css`, `index.html`):
  - **Catálogo unificado de los 35 ejercicios del plan** (20 con GIF 3D interactivo y `#ejDlg`, 15 con diagrama SVG técnico), organizados en **5 grupos** (`Pierna y cadera`, `Empuje y hombro`, `Tirón y espalda`, `Core y lumbar`, `Boxeo y cardio`) con barra de filtros por grupo + interruptor **«Sólo 3D (20)»**.
  - **Alternativas sin pesas y 3 niveles (`N1` → `N2` → `N3`)** en cada tarjeta, además de la lista automática de en qué rutinas del plan aparece (`plan.js` `RUTINAS` vía `pictos.deItem`).
  - **Bloque de ciencia aplicada** (acordeón abierto + 16 referencias comprobadas con DOI): economía de carrera/ciclismo (`+2–8 %`), equivalencia de carga sin pesas (RIR, excéntricas 3–4 s, trabajo unilateral), prevención tendinosa/lumbar/escapular y dosis mínima con cardio concurrente.

## [0.37.1] — 2026-11-30

### Añadido
- **Visor híbrido de ejercicios en 3D (GIFs animados sin WebGL en ejecución)** (`assets/pictos.js`, `assets/app.css`): las 20 fichas de ejercicios con correspondencia en `movement-lab` muestran ahora animaciones GIF 3D en bucle (`assets/ejercicios/*.gif`, ~1,6 MB en total, cero Three.js/iframes/redirecciones) y abren un modal ampliado (`#ejDlg`) al tocarlas con músculos clave, guía de ejecución y créditos Z-Anatomy (`CC BY-SA 4.0`). Los 15 ejercicios restantes conservan los pictogramas SVG, y el modo impresión (`#imprimir`) usa los SVG vectoriales para mantener nítido el PDF.

## [0.37.0] — 2026-11-30
- Grabación local de los 19 GIFs animados 3D desde `alex-chan/movement-lab` en `assets/ejercicios/` con `ATTRIBUTION.md`.

## [0.36.3] — 2026-11-30

### Actualizado
- **Documentación sincronizada (P3)** (`README.md`, `CHANGELOG.md`, `docs/memoria/strava-project-state.md`, `docs/memoria/MEMORY.md`, `CLAUDE.md`): actualizados los resúmenes de módulos (10 páginas, 33 módulos, 10 pestañas en Guía incluida Barrancas), `FIN_PLAN` (`14 feb`), exportación `.ics` (~133 días), reglas de cumplimiento (75 % / 70 % / 12 min), tabla de estructura sin referencias obsoletas (`index.original.html`) y limpieza de entradas duplicadas históricas en `CHANGELOG.md` (`v0.14.3`, `v0.17.4–0.17.6`).

## [0.36.2] — 2026-11-30

### Actualizado
- **Limpieza P2 de textos, conflictos y metas 2027**:
  - `temporada.js`: añadido `tab: 'Temporada'` e incorporado **Reto Las Barrancas (16 ene, A, 2.250 m D+)** en bloques, KPIs y `DURAS`.
  - `plan.js`: corregida referencia de `bomberos` (`2.250 m D+`), añadido `temporada: 2027` en eventos de ene–feb y actualizados `CONFLICTOS` a los choques reales de 2027 (17 ene, 30 may, 7 nov, 21 nov).
  - `preparacion.js`: notas `EXTRA` actualizadas para `barrancas`, `tecpanpana`, `coban21` y `challenge27`.
  - `resumen.js`, `calendario.js`, `cuerpo.js`, `dia.js`, `leccion.js`, `sesiones.js`, `salsa.js`, `ultra.js`, `ajuste.js` e `index.html`: eliminadas referencias caducas de oct–nov 2026, alineadas las fechas del bloque (oct 2026–feb 2027), pruebas en sábado (`5 dic y 2 ene`), rutina del colegio (`15 ene`) y etiqueta de fines de semana con bici en Charlotte.

## [0.36.1] — 2026-11-30

### Añadido
- **Pestañas por mes y análisis del mes completado en `#calendario`** (`calendario.js`, `app.css`): `#calMes` pasa a ser una barra de pestañas (`role='tablist'`, `.cal-mtabs`) con selección por defecto del mes en curso (más pestaña `Todos` y despliegue completo automático en `#imprimir`); cada mes incluye su tarjeta **«Análisis del mes»** (`analisisMesHtml`) con días cumplidos, km reales vs. plan, bici (h, km, m D+), carga RE/fuerza/V-taper y lectura automática.

### Corregido
- **Consistencia P1 en calendario y portada** (`calendario.js`, `hoy.js`): `anillo()` y `leyenda()` unificados al **75 %** (`resumenReciente` actualizado a `75 % / 70 % / 12 min`); eliminada la doble renderización en `repintar()`, refresco cruzado completo al cambiar de plan (eliminada la llamada muerta a `'hoy'`), y nombres de descarga `.ics`/`.csv` actualizados a `2026-2027`.

## [0.36.0] — 2026-11-30

### Corregido
- **Contraste WCAG AA en `#comida`** (`app.css`, `contraste.pagina.js`): `.mc[role=button]` ahora hereda superficie de tarjeta (`--pico-card-background-color`) en lugar del naranja primario de Pico; la auditoría `contraste.mjs` ahora revisa **las 10 páginas** del sitio en claro y oscuro.
- **Gráficas de V-taper** (`vtaper.js`): corregido `App.charts` → `App.chart` para pintar cintura e índice V.
- **Carga de datos frescos** (`data.js`, `app.js`): sobre HTTP/HTTPS siempre lee `ano2026_datos.min.json` primero (`datos.js` queda sólo como respaldo en `file://`) y corregido puerto `8080` → `8000` en el mensaje de error.
- **Días `< 3 km` en portada** (`hoy.js`): `cumple()` ya evalúa los días de `1–2,9 km` contra Strava (dejan de marcarse `✓` si no hubo actividad), unifica intensidad por deporte y usa `minBici ≥ 20`.
- **Orden y reglas de `ajuste.js`**: `aplicarPrevencion` corre tras `aplicarEventosNuevos` y `aplicarAgenda` (sin duplicar texto, garantizando prevención lumbar en Reto Las Barrancas y días de agenda); `fuerza B` del plan estructurado pasa de jueves a viernes para no solaparse con HIIT ni quedar dos días seguidos en Charlotte; `semMonte` no salta en sábados con `AGENDA`; `2026-11-30` usa `fuerza K`.
- **Variables CSS y sticky header** (`app.css`): reemplazados `--muted` e `--ink-soft` indefinidos por `--pico-muted-color` y añadido `z-index: 3` a `.port-dlg header`.

## [0.35.5] — 2026-11-30

### Actualizado
- **Bitácora y plan del 30 nov** (`notas.js`, `ajuste.js`): añadido el trote de mediodía (`Day 329`: 3,01 km en 20:52, 6:56/km, FC 116, 17 °C) tras las 2 h de bici; queda pendiente el cierre con banda de resistencia y peso corporal para pierna.

## [0.35.4] — 2026-11-30

### Añadido
- Bitácora del **30 nov** en `assets/notas.js` (y resumen al 30 nov): análisis de los 44,70 km (2 h 00 min, 22,3 km/h, 239 m D+, 94 W, 679 kJ, GPS limpio a 12–12,8 °C) en el Little Sugar Creek Greenway y plan de tarde (3 km suaves + peso corporal y banda).

## [0.35.3] — 2026-11-30

### Cambiado
- **Plan del 30 nov y 1 dic (`ajuste.js`)**: el lunes 30 nov pasa a bici de ruta 2 h AM (hecho: 44,7 km en Sugar Creek Greenway) + trote 3 km suave + peso corporal y banda de pierna PM; el martes 1 dic prioriza calidad/rodaje a pie en la ventana `6:00–10:00` (1,8–2,5 °C temprano) tras las 2 h de bici.

## [0.35.2] — 2026-11-29

### Actualizado
- **Ajuste por resfriado (29–30 nov)** en `ajuste.js` y `notas.js`: el domingo 29 nov pasa a trote de recuperación de 2 km (hecho: 2,01 km a FC 126) y el lunes 30 nov a trote corto de 3 km sin bici antes de retomar el martes 1 dic; bitácora y resumen actualizados al 29 nov.

## [0.35.1] — 2026-11-29

### Añadido
- **Calendario dividido en meses** (`calendario.js`, `app.css`): la cuadrícula, la vista compacta y la agenda ahora se agrupan por mes (`.cal-mes`) con cabecera de totales mensuales (`km` corriendo + `h` bici) y selector rápido de mes (`#calMes`: `Todos` o cualquier mes del bloque).

## [0.35.0] — 2026-11-29

### Cambiado
- **Natación quitada en Charlotte y enero (`ajuste.js`)**: sin acceso fácil a piscina en Charlotte ni durante las primeras semanas de regreso, la natación opcional se desactiva desde el 25 nov 2026 hasta el 31 ene 2027 y se reanuda de **febrero 2027 en adelante** (`2027-02-01+`).

## [0.34.4] — 2026-11-28

### Añadido
- Clima y altitud de **San Juan Ostuncalco** en `barrancas.js`, `plan.js` y `ajuste.js`: **2–3 °C** de mínima a las 6:00 a.m. (bajada inicial con viento frío → usar el kit térmico de Charlotte en capas desmontables), **16–17 °C** de máxima al mediodía, y **~2.500 msnm** en cabecera (rango territorial **1.800–3.200 msnm**).

## [0.34.3] — 2026-11-28

### Actualizado
- **Guía › Barrancas (`barrancas.js`)** actualizada al perfil real de **San Juan Ostuncalco (2.250 m D+, 54,95 km, salida 6:00 a.m.)**: perfil en V con bajada fría inicial (km 0–27), muro de **1.440 m** (segmento *Las Barrancas*, 10,56 km al 12,8 %, ~2 h+ a 5 km/h), altitud >2.400 m, relación de cambios, torque 50–60 rpm en Charlotte, *hike-a-bike* en Crowders y nutrición de 350–450 g de carbohidrato desde la bajada inicial.

## [0.34.2] — 2026-11-28

### Corregido
- **Perfil real del Reto Las Barrancas (`2027-01-16`)** en `plan.js` y `ajuste.js` según referencia de Strava 2026 (San Juan Ostuncalco): **55 km y 2.250 m D+** (`~5 h` en movimiento, `300 min`), subida principal de **1.440 m** (segmento *Las Barrancas*: 10,56 km al 12,8 %), perfil en V (bajada fría desde las 6:00 a.m. en los primeros 26 km y subida dura de vuelta a >2.400 m).

## [0.34.1] — 2026-11-28

### Añadido
- **Sección específica «Barrancas»** (`assets/modules/barrancas.js`, módulo 31 en Guía de resistencia): preparación completa para el Reto Las Barrancas (55 km gravel de montaña + asfalto, +1.500 m / −1.500 m), con bloque de entrenamiento desde Charlotte (torque a 55–65 rpm, trail excéntrico en Crowders, rutina K y prevención lumbar P), táctica de subida, técnica de bajada en transición grava ↔ asfalto, revisión mecánica y puente de 72 h al calor (13–16 ene).

## [0.34.0] — 2026-11-28

### Cambiado
- **Nuevo objetivo principal: Reto Las Barrancas (`2027-01-16`)** en `plan.js` y `ajuste.js`: 55 km de gravel de montaña y asfalto con 1.500 m de subida y 1.500 m de bajada, prioridad `A` (el contador del hero pasa de Travesía Tecpanpana a Reto Las Barrancas).
- Ajustados `2027-01-14` (suave al volver de Charlotte), `2027-01-15` (víspera y revisión de frenos/cubiertas), `2027-01-16` (`DIAS_EVENTO` + `MTB_LARGAS` con prevención lumbar) y `2027-01-17` (recuperación tras Barrancas).

## [0.33.1] — 2026-11-28

### Corregido
- **Wrapping en el modal «Esta semana y los últimos días»** (`#portDlg` en `app.css`): las tablas `.tw` dentro del diálogo ahora hacen salto de línea en la columna del plan (`white-space:normal; overflow-wrap:anywhere`) manteniendo compactas las columnas de fecha y estado (`✓`/`hoy✓`).

## [0.33.0] — 2026-11-28

### Mejorado
- **Evaluador de cumplimiento más robusto** (`hoy.js` y `calendario.js`): reconoce rangos en el texto del plan (p. ej. `45–60 min` o `3–5 km`, tomando el mínimo del rango al 90 %), tolera 75 % del volumen previsto (70 % si hubo intensidad/desnivel: `re ≥ 30`, `elev ≥ 150` o `fc ≥ 135`) y baja fuerza a 12 min; evita que días ya hechos (como los 47 min de bici + 5,0 km del 28 nov) queden como «incompletos».
- **Análisis enriquecido por deporte** (`dia.js`): detecta progresión negativa/caída en splits, enganche de pulso de muñeca a la cadencia por frío, picos irreales de GPS en bici (>75 km/h) y añade **«Para la próxima»** con una mejora concreta por sesión, además de mostrar el clima de cada actividad.
- **Estilos CSS del clima** (`app.css`, `clima.js`): tarjetas `.clima` y `.dia-clima` con variables de tema (claro/oscuro), cabecera con lugar, etiquetas `.clima-tag` (sí/no bici) y `.hero-clima` en pastilla translúcida.

## [0.32.2] — 2026-11-28

### Añadido
- Guía › Charlotte › **«Entrenar con frío»**: protocolo detallado de calentamiento en casa (5–10 min en 3 fases: subir temperatura, movilidad y activación con gato-camello, balanceos de pierna, puentes de glúteo, sentadillas/zancadas y tobillo/talón, más arranque suave fuera).
- Bitácora del **28 nov** en `assets/notas.js` (y resumen al 28 nov): análisis del doble de mañana en Freedom Park (47 min Z2 con FC 129, pico de GPS erróneo en Samsung) + 5,01 km con Wahoo en 27:01 (5:24/km en progresión).

## [0.32.1] — 2026-11-27

### Corregido
- El 27 nov seguía mostrando la bici larga de 180 min a Pineville: el ajuste por frío empezaba el 28 y la fila fija de `AGENDA` del 27 no se había cambiado. Ahora el 27 es trote 3–5 km sin bici (hecho: 3,8 km) y `FRIO.desde` = 27 nov; la portada pasa a «hecho ✓» con la sesión de mañana.

## [0.32.0] — 2026-11-27

### Añadido
- **Extractor de clima** `connector/clima.mjs` (`npm run clima`), con APIs gratuitas y sin clave:
  - NWS api.weather.gov, estación KCLT: observaciones medidas de los últimos ~7 días en Charlotte.
  - Open-Meteo forecast (`past_days=10`) para los días recientes y archive (ERA5) para el resto del año.
  - Pronóstico horario de 7 días del lugar actual (Charlotte durante el viaje, Retalhuleu fuera de él).
  - Lugar por fechas de viaje y por nombre de la actividad (Cobán, Cantel, Xela, Totonicapán, Antigua, Tecpán, Panajachel, Amatitlán, Esquipulas). En Charlotte se usa Revolution Park, no la dirección de la familia.
  - Salida `data/clima.json` (586 actividades con clima); `actualizar.sh` lo corre tras el sync y lo publica (si falla la red, no frena el sync).
- `assets/clima.js` (`App.clima`): el hero muestra el clima de hoy (6–10 h, 12–15 h) y, en días con bici, el veredicto de la regla del frío (sensación térmica a 25 km/h > −5 °C); la pestaña «Análisis» del calendario muestra el clima de cada actividad del día (con su fuente) y el pronóstico de los próximos 7 días. Crédito a Open-Meteo (CC BY 4.0) y NWS en el pie.

## [0.31.0] — 2026-11-27

### Cambiado
- **Plan de Charlotte ajustado al frío** (`FRIO` en `ajuste.js`, desde el 28 nov; `FRIO.activo = false` lo deshace): entre semana sólo correr por la mañana; la bici semanal sale del viernes y va al **mediodía del sábado** (12:00–15:00) un sábado de cada dos, con 3 × 8 min fuertes y 20–30 min de trote en tierra (el otro sábado, trail en Crowders en coche). Regla del día: bici sólo si la sensación térmica a 25 km/h pasa de −5 °C y no hay hielo.
- Pruebas de referencia de bici movidas del lunes 7 dic y 4 ene a los **sábados 5 dic y 2 ene al mediodía** (anotando la temperatura). 28 nov: bici Z2 al mediodía condicionada + trote 5 km; 29 nov: trail en tierra 60 min (MTB en el Whitewater sólo si el día es templado y seco).

### Añadido
- Guía › Charlotte › **«Ajuste por frío»**: por qué correr con frío va bien y pedalear peor (sensación térmica por la propia velocidad, músculo frío, mejor rendimiento en bici a ~11 °C que a 4 °C), aclimatación pequeña al frío, vías respiratorias con aire frío y seco, el pulso de muñeca que falla con frío y los cambios del plan. Cinco referencias nuevas comprobadas en Crossref (Galloway y Maughan 1997, Oksa 2002, Castellani y Young 2016, Carlsen 2012, Osczevski y Bluestein 2005).

## [0.30.3] — 2026-11-27

### Añadido
- Bitácora del 24 al 27 nov: viaje (2,2 km y la milla), primer día en Charlotte (Thanksgiving: 13,2 km de bici al mediodía y 5,2 km a 5:50/km con FC «157/173», casi seguro un error del sensor de muñeca por el frío enganchado a la cadencia) y el 27 sin la bici larga por el frío (3,8 km de trote). Resumen de 15 días al 13–27 nov.

## [0.30.2] — 2026-11-23

### Añadido
- Bitácora del 23 nov: Takalik Abaj – Cantón Morazán (30,1 km, 615 m, 1 h 46, 109 W estimados, sin banda; más larga y con más subida que los 60–75 min en llano del plan) y trote de 3,0 km con FC 119, el pulso más bajo de los trotes de noviembre. Resumen de los últimos 15 días movido al 9–23 nov.

## [0.30.1] — 2026-11-23

### Cambiado
- Metas › Temporada 2027: sin elegir carreras todavía. Nueva sección abierta **«Las duras: para estas se entrena»** (Challenge Cobán, 50K UTG/UTAM, Reto Cantel, Paseo Lunar, Ruta del Tun, Entre Senderos, Campanabaj y Cobán 21K); los choques del mismo día pasan a «no hace falta elegir ahora» con la regla «prepárate para la más dura del par»; la decisión UTG/UTAM sigue el 12 sep.

## [0.30.0] — 2026-11-23

### Añadido
- **La portada cambia cuando el día está hecho** (`hoy.js` → `hecho`, `manana`, `notaHoy`; `resumen.js`): si Strava ya trae lo de hoy y cumple el plan, el hero pasa a «Hoy · hecho ✓» con lo que hiciste, el titular de la bitácora, lo que decía el plan y **la sesión de mañana**; si cumple en parte, «Hoy · llevas» con lo que falta. La casilla de hoy en la tira semanal muestra ✓ o ≈ y desaparece «No la hice» cuando ya está hecho.
- En días de evento basta con el 60 % de los minutos de bici previstos para contar como cumplido (la carrera puede salir más corta que la estimación).

### Corregido
- La cuenta atrás del hero usa la fecha local (con `toISOString` cambiaba de día a las 18:00 de Guatemala) y dice «hoy» el día del evento en vez de un número negativo.

## [0.29.0] — 2026-11-23

### Cambiado
- Guía › Ultra: la escalera usa las carreras reales y queda 21K → trail → 50K → 42K → 100K: Medio Maratón de Cobán (30 may 2027), Challenge Cobán (5 sep 2027), primer 50K condicional (UTG Antigua 21 nov o UTAM 24 oct, con las pruebas de Metas › Temporada 2027), maratón opcional en 2028 y 100K hacia 2030. «Cómo encaja con la bici» con los bloques ene–may y jun–sep.
- Tu 2026 › «Decisiones para 2027»: el punto «Ultra a pie» con las fechas reales.

## [0.28.0] — 2026-11-23

### Añadido
- **Metas › Temporada 2027** (módulo 30, `assets/modules/temporada.js`, primera pestaña de Metas):
  - KPIs (23 eventos: 3 A, 7 B, 13 C) y tres bloques: ene–may a pie hacia el Medio Maratón de Cobán, jun–sep bloque de trail hacia el Challenge Cobán (riesgo: 9 eventos en 11 fines de semana; candidatas a saltar: Legado del Mar y Tour de la Independencia), oct–nov el 50K.
  - Gráfica de eventos por mes y deporte; lista de choques del mismo día (17 ene, 30 may, 7 nov, 21 nov).
  - **Primer 50K**: UTG Antigua (21 nov, vacía tu noviembre) frente a UTAM (24 oct, conserva Esquipulas, Entre Senderos, Guatemágica y Sibaná), con cuatro pruebas de «listo» y decisión el 12 sep.
  - Reto Cantel como referencia de humildad (2026: 2 h 59 en movimiento, 4 h 06 en total, FC 143; altura, técnica y paradas; meta 2027 < 2 h 40 / < 3 h 15).
  - Dispersión velocidad 2026 frente a desnivel por km de los eventos de bici que se repiten, con tendencia.

### Corregido
- `charts.js` → `scatter`: la línea de tendencia ya no se sale del área del gráfico.

## [0.27.0] — 2026-11-23

### Añadido
- **Temporada 2027 en `EVENTOS`** (`plan.js`, campo `temporada: 2027`), 19 eventos con fecha estimada a partir de la edición 2026 (mismo fin de semana) y, cuando existe, el resultado de 2026 como referencia: Ruta Potenz y Medio Maratón de Cobán (30 may, chocan: gana Cobán, A), Ruta del Tun (13 jun), Epic Race Xolhuitz (4 jul), Teletón (11 jul), 5K Fundap (17 jul), Gran Travesía Entre Fincas (25 jul), Legado del Mar (1 ago), Reto Cantel (8 ago, referencia de humildad), Paseo Lunar (15 ago), Challenge Cobán (5 sep, A de trail), Tour de la Independencia (12 sep), UTAM Amatitlán (24 oct), 21K Esquipulas y Campanabaj (7 nov), Entre Senderos (14 nov), Guatemágica (20 nov), Sibaná 9K y UTG Antigua 50K (21 nov, A condicional).

### Cambiado
- «Preparación» muestra sólo los eventos de los próximos 90 días (la temporada completa irá en Metas).

## [0.26.2] — 2026-11-22

### Cambiado
- Calendario de Charlotte (`aplicarViaje` en `ajuste.js`), con lo hablado sobre trail:
  - Sábados alternos en el Whitewater Center como **bici + trail** (~1 h de ida y vuelta en bici, 60–90 min de trail; plan B en coche). Crowders Mountain queda en coche con la familia (≈50 km).
  - Miércoles fáciles: trote en tierra en Revolution Park o Renaissance Park ya con luz (amanece ~7:20), dentro de la ventana 6:00–9:30 de Charlotte.
  - Domingos «L» con texto: tirada larga en el Sugar Creek Greenway a 6:30–7:00/km y comida si pasa de 75 min.

## [0.26.1] — 2026-11-22

### Cambiado
- Ultra › «Cómo encaja con la bici y con Charlotte»: el Whitewater Center (senderos gratis, ~20 km) pasa a opción de sábado (bici + trail o en coche); entre semana (6:00–9:30 de Charlotte, trabajo 10:00–19:00) los trails cortos van en Revolution Park y Renaissance Park, con greenway iluminado antes del amanecer (~7:20).

## [0.26.0] — 2026-11-22

### Añadido
- **Pestaña «Ultra»** en la Guía de resistencia (módulo 29, `assets/modules/ultra.js`, entre Charlotte y Tu 2026):
  - Diagnóstico en vivo: el motor aeróbico (bici) ya es de ultra; lo que falta a pie es impacto, bajadas, pies, estómago y terreno.
  - **Challenge Cobán 2026 km a km**: gráfica de minutos por km de la etapa de trail coloreada por subida/llano/bajada, con desnivel y pulso al pasar el cursor. Hallazgos: km 1–7 sostenibles, del km 8 en adelante el «gatear»; lo más lento fueron las bajadas; FC media 129 (el corazón no fue el límite); más de 2 h paradas. Meta para 2027: esa etapa en 3 h 30–4 h 30 en vez de 7 h 20.
  - **La escalera**: 21K (primavera 2027), trail 20–30 km / Challenge Cobán (sep 2027), 42K (2028), 50K trail (2028–2029) y 100K (2030 o más), cada paso con requisitos y prueba de «listo».
  - Claves del trail (caminar fuerte, bajar, cuádriceps, comer y entrenar el estómago, tiempo en pie, zapatillas, material, lesiones típicas) y encaje con la bici y Charlotte (domingos alternos en los senderos del Whitewater Center).
  - 7 referencias nuevas comprobadas en Crossref (Knechtle, Hoffman, Millet, Vernillo, Giandolini, McHugh, Costa) más 4 de la Guía.
- «Decisiones para 2027»: punto «Ultra a pie, paso a paso».

## [0.25.0] — 2026-11-22

### Añadido
- «Tu 2026» → **El año en gráficas** (abierto por defecto, todo calculado en vivo): horas por mes y deporte (ruta, MTB, a pie, apiladas), km a pie por semana con la media, la salida a pie más larga de cada mes frente a 15 km y 21,1 km, y la **brecha de resistencia**: ritmo previsto de 5K a 42K con el exponente de Riegel de un corredor entrenado (1,06) frente al tuyo de hoy (5K→15K de noviembre), con tus dos carreras marcadas.

### Cambiado
- «Volumen por mes» queda cerrado debajo de las gráficas nuevas.

## [0.24.0] — 2026-11-22

### Añadido
- **Bitácora del fin de semana** (`notas.js`): Boxomá con sprints la mañana del 15K, la Guatemágica (15,0 km en 1 h 30 en movimiento, 6:02/km, tu mejor 15K) con parciales, parada al baño, pie derecho y exponente de Riegel 5K→15K ≈ 1,21, y Sibaná (25,8 km/584 m a 14,1 km/h, más rápido que Entre Senderos). Resumen nuevo del 8 al 22 nov: la velocidad está, falta la resistencia a pie.
- «Tu 2026»: resultados de la Guatemágica y Sibaná frente al pronóstico, exponente de Riegel calculado en vivo, pronóstico de medio maratón para la primavera de 2027 y una decisión nueva para 2027 («Durabilidad a pie»).
- Charlotte: tarjeta «Pie y zapatillas» y la Guatemágica como prueba de que la resistencia a pie es la prioridad.

### Cambiado
- Plan: 23 nov rodada social sin sprints en Z1–Z2 (Candelaria no) + trote fácil 3–5 km si el pie no duele, sin fuerza de pierna; 24 nov trote corto de 3 km por la mañana, sin bici, y viaje a la capital por la tarde.
- Notas de la Guatemágica y de Sibaná en `EVENTOS` con el resultado.

### Corregido
- La portada mostraba «−1 días a la Guatemágica»: la cuenta atrás pasa al siguiente evento A/B (Tecpanpana) y la ficha de la Guatemágica muestra el resultado.

## [0.23.0] — 2026-11-20

### Añadido
- **Eventos de enero y febrero** (`EVENTOS` de `plan.js`): 5K por los Bomberos y Travesía San Pablo (17 ene, el mismo día: se recomienda el 5K como control en calor), Travesía Tecpanpana (6 feb, objetivo B, en altura) y la travesía del domingo de la Pana Epic Race (7 feb, opcional). Las etapas de élite de la Pana Epic quedan fuera de esta temporada, con la explicación en la nota.
- `DIAS_EVENTO` y `aplicarEventosNuevos` en `ajuste.js`: ponen el evento en días que genera `extender` (que no los traía). Víspera y recuperación en `AGENDA` (16 y 18 ene, 4, 5 y 8 feb).
- «Tu 2026»: **Decisiones para 2027**, un resumen de todo lo concluido (bici para el volumen y carrera para la velocidad, fácil de verdad, pruebas, elección de carreras, Charlotte, comer y dormir, fuerza), y pronóstico del 5K del 17 ene (23:30–24:30).

### Cambiado
- `FIN_PLAN` pasa al 14 feb 2027 para incluir el fin de semana de Panajachel.

## [0.22.0] — 2026-11-20

### Añadido
- **Pestaña «Charlotte»** en la Guía de resistencia (módulo 28, `assets/modules/charlotte.js`): qué se puede mejorar en los 49 días (a pie, resistencia y velocidad con frío; en bici, mantener; fuerza con peso corporal y barra), ropa por temperatura para correr y para la bici, oscuridad e hidratación, las cuatro pruebas de referencia y la vuelta al calor de Retalhuleu. Cinco referencias nuevas comprobadas en Crossref más tres compartidas.
- **Calculadora de FTP en subida sin potenciómetro** en «Bici o correr» (`App.potenciaSubida`): tiempo, distancia, desnivel, peso, bici y superficie → potencia media, FTP estimada, W/kg y VAM.
- **Pruebas en el plan** (`AGENDA` de `ajuste.js`, en los tres planes): referencia de bici de 20 min en el Greenway el 7 dic y el 4 ene, contrarreloj de 5K el 7 ene y prueba de FTP de 20 min en subida el 30 ene en Retalhuleu.

### Cambiado
- Charlotte: la salida semanal de bici pasa de Z2 a 3 × 8 min fuertes (FC 158–168) dentro de la salida, para conservar la forma de bici.

### Pendiente
- Las nuevas carreras de enero (MTB y atletismo): faltan nombre, fecha, distancia y desnivel.

## [0.21.0] — 2026-11-20

### Añadido
- Bitácora del 18 al 20 nov y resumen nuevo (6–20 nov): el 5K por la dignidad de las mujeres en 23:56 (4:48/km, VDOT ≈ 40) cambia los ritmos de referencia.
- «Bici o correr»: KPIs de umbral a pie («FTP» de carrera, desde el VDOT de la mejor carrera) y FTP de bici estimada (las 3 salidas de ≥ 2,5 h con pulso y más potencia desde julio, con fracción de FTP por duración), y un acordeón que explica cuánto fiarse de cada una.

### Cambiado
- Veredicto de «Bici o correr» corregido y dinámico: con el 5K, a pie estás a ≈ 13 % del nivel local (≈ 44 min en 10K) y en bici, con vatios estimados, a una distancia parecida de 3,3 W/kg; la propuesta pasa de «bici primero» a «dos frentes» (bici para el volumen, carrera para la velocidad).
- La base de los pronósticos a pie (Tu 2026 y Bici o correr) acepta carreras de 4,5–16 km; con base corta, Riegel usa exponente 1,07–1,10.
- Guatemágica: ritmos 5:40–5:45 → 5:30–5:35 → 5:20–5:25 (≈ 1 h 21–1 h 25) en lugar de 6:20 → 6:00.
- Sesiones: umbral a pie ~5:00–5:10/km y fácil 6:05–7:30/km.
- San Felipe marcado como no corrido.

### Corregido
- El «10K a 6:19» del 16 oct que servía de referencia incluía una parada de ~12 min en el km 2; ya no manda en los pronósticos.
- VDOT del sitio: un 5K que el GPS mide en 4,90–4,99 km no genera el «mejor 5 km» de Strava; `metrics.js` ahora toma esa salida completa y, si mejora, sustituye al 5 km (el VDOT pasa de 37,2 a 40,2 y con él todas las zonas y ritmos de «Hoy» y del calendario).
- Con empate de 10K equivalente, una carrera con dorsal gana a un entreno como base de los pronósticos.

## [0.20.0] — 2026-11-17

### Añadido
- **Pestaña «Bici o correr»** en la Guía de resistencia (módulo 27, `assets/modules/salsa.js`): ¿dónde están los números buenos (no élite)?
  - Veredicto: la bici es la oportunidad más cercana (base de horas ya hecha, volumen sin impacto, fugas que se arreglan en meses); a pie, un nivel «bueno» pide años.
  - KPIs en vivo: horas de bici y a pie de los últimos 12 meses, 10K equivalente (Riegel desde la mejor carrera de 8–16 km desde julio) y nivel por edad aproximado (estándar abierto de 10 km 26:24).
  - Qué es «bueno»: nivel por edad 60–70 % a pie (≈ 44 y 38–39 min en 10K) y 3,3–3,8 W/kg de FTP en bici, en vatios para tu peso (`App.data.atleta()`).
  - Por qué la bici está más cerca y en qué no; la «salsa secreta» en 10 ingredientes; un año «bici primero» como propuesta.
  - 11 referencias nuevas comprobadas en Crossref más 6 compartidas con Ciencia del ultra (`App.guiaRefs.raw`).

## [0.19.0] — 2026-11-17

### Añadido
- **Pestaña «Barra»** en la Guía de resistencia (módulo 26, `assets/modules/barra.js`): de cero a 10 dominadas estrictas.
  - Qué cuenta como dominada (estándar estricto, agarres) y calidad frente a cantidad (carga, fallo, frecuencia, volumen, descansos, negativas) con sus estudios.
  - Cinco niveles (cimientos, primera dominada, 1–3, 4–7, 8–10) con sesión A de fuerza (lunes) y B de volumen (jueves), opcionales y criterio para pasar de nivel.
  - Tiempos: calentamiento, sesión, semana, bloque de 4 semanas con descarga, semanas de carrera y Charlotte.
  - Lesiones: hombro (control escapular), codo (el tendón se adapta más lento), manos, regla del dolor y cuándo consultar.
  - Ocho trampas, consejos de r/bodyweightfitness, r/fitness y r/overcominggravity parafraseados y contrastados, y el «modo bestia» después de las 10.
  - Estimador: escribes tu máximo y muestra nivel, semanas y mes estimado para las 10 (se guarda sólo en el navegador, `strava.barra.max`).
  - 12 referencias comprobadas en Crossref.

### Cambiado
- Rutina V-taper V: las dominadas remiten al bloque de tu nivel en Guía › Barra.

## [0.18.1] — 2026-11-17

### Cambiado
- 17 nov: la sesión de la tarde pasa de calidad (2 × 1,5 km a 6:10–6:15/km) a trote fácil de 4–5 km a 7:00–7:30/km con FC por debajo de 140: era el cuarto día fuerte seguido tras Entre Senderos, con FC 148 a 118 W por la mañana.

### Corregido
- «Lo que te toca hoy» y el calendario mostraban el ritmo genérico del tipo de día (p. ej. «umbral 5:24/km») aunque la sesión escribía otro; ahora, si la sesión trae su propio ritmo en «m:ss/km», se muestra ése (`corto()` en `actividad.js`).

## [0.18.0] — 2026-11-17

### Añadido
- **Página «Guía de resistencia»** (`#resistencia`, icono `p_guia`, «Guía» en la navegación) con cinco pestañas:
  - **Ciencia del ultra** (módulo 21, `assets/modules/guia.js`): los tres determinantes (VO₂máx, fracción utilizable, economía) y la durabilidad; polarizado frente a zona gris; límites de cada deporte (correr, bici, natación); intestino, fatiga central y periférica, edad y genética.
  - **Fuerza de piernas** (22): siete afirmaciones habituales («piernas fuertes = más rápido», «resistencia al lactato», rodillas, peso, peso corporal, interferencia, sustituir kilómetros) con lo que dicen los estudios y un veredicto; consejos frecuentes de r/Velo, r/AdvancedRunning, r/ultrarunning y r/cycling parafraseados y contrastados; cómo hacer fuerza con y sin pesas.
  - **Trampas** (23): doce decisiones que parecen progreso y no lo son, cada una con su ejemplo en los datos de 2026.
  - **Sesiones y semanas** (24, `sesiones.js`): las tres intensidades con tus FC, catálogo de 14 sesiones, cinco días tipo y semanas tipo de construcción, descarga, doble carrera, Charlotte sin pesas y rutina con colegio.
  - **Tu 2026** (25, `leccion.js`): KPIs del año, volumen por mes, intensidad por FC media (bici 3 % fácil frente a 62 % a pie), metros por latido de los trotes fáciles por mes, tabla de eventos (desde los registros originales, sin unir tramos), siete lecciones y pronósticos (fin de año, día 365 de la racha, Guatemágica por Riegel, Sibaná, Candelaria del 23 ene).
- 28 referencias comprobadas por DOI y PubMed (`App.guiaRefs`), con las correcciones de la revisión: fatiga central y periférica en Millet 2011, edades de Knechtle 2012, 80 % de las sesiones en Seiler 2010, heredabilidad máxima del 47 % en Bouchard 1999, exponente de Riegel 1,06–1,08.
- `App.data.raw` guarda el JSON original para módulos que necesitan las actividades sin unir.

### Cambiado
- Barra inferior del móvil: con diez páginas las pestañas se desplazan en lugar de encimarse (Horarios pasa a «Horas») y la pestaña activa, igual que la subpestaña, se desplaza a la vista.
- Nota de la Guatemágica: ≈ 1 h 34–1 h 38, alineada con el pronóstico.

## [0.17.8] — 2026-11-17

### Cambiado
- **Análisis de Entre Senderos reescrito con datos** (`assets/notas.js`): 43,8 km y 1.041 m en 3 h 08 a 13,9 km/h, FC 158 / máx. 207, 146 W, esfuerzo relativo 474 (151 por hora, el más alto del año). Comparado con la Travesía entre Fincas del 26 jul (misma FC 158): 41 % más distancia, 21 % más desnivel, 14 % más velocidad y 9 W más. Errores medibles: 3 min detenido en 3 h 11 (poca comida y bebida para ~1.650 kJ, coherente con el mareo) y un calentamiento a 200 W que llevó la FC a 183 antes de salir.
- **Bitácora 3–17 nov**: resumen nuevo y notas del 13 (chequeo médico, FC 127 en el trote), 14 (víspera ligera), 16 (Candelaria a 17,3 km/h al día siguiente; trote nocturno a FC 123) y 17 (hito de 10.000 km; FC 148 con 118 W, tercer día fuerte seguido).
- **Agenda 17–18 nov**: afinación reducida a 2 × 1,5 km a 6:10–6:15/km sin pesas; el 18 pasa a descanso real (Z1 40 min o nada, trote 3 km).
- **Eventos**: San Felipe, si va, sólo el 5K a 6:15–6:30; Guatemágica con ritmo realista según el 15K de agosto (6:36/km) y el 10K de octubre (6:19/km): salida a 6:20–6:25 y final a 6:00 si va entero (≈ 1 h 34); Sibaná con la lección de comida y calentamiento.

### Corregido
- `connector/anomalias.json`: excluida la copia sin pulso del calentamiento del 15 nov (20998150055), que salía dos veces.

## [0.17.7] — 2026-11-15

### Cambiado
- **Resumen de Entre Senderos basado en la data** (`assets/notas.js`): reescrito para que el criterio «what went great / good / wrong / worse» se apoye en los números reales (43,8 km, 1.041 m, FC media 158, máx 207, potencia 146 W y esfuerzo relativo 474) y no en interpretaciones subjetivas.

### Añadido
- **Versión de caché actualizada** (`README.md`, `index.html` y `docs/memoria/strava-project-state.md`) para la nueva nota de análisis post-carrera.

## [0.17.5] — 2026-11-14

### Cambiado
- **Bitácora «Los últimos 15 días» actualizada** (`assets/notas.js`): el bloque visible ahora se centra en el tramo más reciente (29 oct–12 nov) en lugar del resumen viejo de 26 oct–9 nov.
- `assets/modules/bitacora.js` ahora filtra el listado día por día por `resumen.desde` y `resumen.hasta`, para que lo mostrado en Hoy coincida exactamente con la ventana activa y no se vea antiguo.
- Se mantiene la nota por fecha para la pestaña «Análisis» del calendario, pero la portada de bitácora enseña sólo el rango vigente.

## [0.17.4] — 2026-11-14

### Añadido
- **Pestaña y módulo "Pre Race Day"** (`assets/modules/prerace.js`, en la página Metas): resumen de análisis reciente (últimos 14 días, con carga, km de running, km de bici, desnivel MTB y últimas sesiones relevantes) y tres guías de carrera para **MTB, 5K y 10K** con:
  - ejercicios de víspera, activación de race day y descarga post-carrera;
  - notas mentales positivas listas para repetir en competencia;
  - checklist de preparación (equipo, nutrición, ritmo y logística).

### Cambiado
- Navegación de Metas: ahora agrupa `Proyección`, `Sueños`, `Pre Race Day` y `Preparación`.
- Integración de scripts y assets en `index.html` para cargar el módulo nuevo.

## [0.17.3] — 2026-11-12

### Cambiado
- **Nota del 12 nov** con lo registrado: bici suave de 24,2 km y 246 m a 74 W, trote de 2,6 km a FC 125 (frente a 140 el 5 nov a ritmo parecido: la fatiga baja) y 19 min de pierna, la última antes de Entre Senderos.

## [0.17.2] — 2026-11-12

### Añadido
- **Notas del 11 y 12 nov** en la bitácora: día suave real (3 km y 6,6 km de bici a 60 W; semana del 9 nov con 3,7 h de bici frente a 12,7 y 20,2 h) y fin del entreno duro antes de Entre Senderos.

### Cambiado
- **Agenda 12, 13 y 18 nov:** el usuario paró lo duro: sin 30/15 el 12 (bici suave 45 min, trote 3 km, prevención lumbar), activación corta el 13 (Z2 50 min con 3 × 1 min, trote 3 km, sin pesas de pierna) y sin 30/15 el 18 (Z2 50 min con 4 × 1 min): la calidad de esa semana es la afinación del 17.
- **Notas de Entre Senderos y Xab Sibaná** con el terreno real: subida en piedra, bajada casi toda en asfalto y 3 km de gravel (Senderos); asfalto y montaña con descensos duros, 13 h después del 15K y 3 días antes del vuelo (Sibaná).

## [0.17.1] — 2026-11-10

### Añadido
- **Nota del 10 nov** en la bitácora (`assets/notas.js`): MTB de 27,3 km y 535 m con 151 W de media (la más alta en MTB desde el 29 oct) pero FC máx. 193 y esfuerzo relativo 160, tercer día fuerte seguido.

### Cambiado
- **Agenda 11–12 nov:** el miércoles 11 pasa a día suave de verdad (bici Z2 60 min con FC < ~130, trote 4 km y fuerza B) y los 30/15 se mueven al jueves 12, con el trote bajado de 8 a 5 km a tres días de Entre Senderos.

## [0.17.0] — 2026-11-09

### Añadido
- **Bitácora «Los últimos 15 días»** (módulo 19, `assets/modules/bitacora.js`, en Hoy): resumen del bloque fuerte (26 oct–9 nov: 27,2 h de bici, 407 km, 8.424 m, 52 km a pie; la bici se multiplicó por más de 5 frente a los 15 días previos) y, por día, un análisis corto, las actividades de Strava y el plan. Los textos viven en `assets/notas.js` (`App.notas`, se carga antes de los módulos) y también salen arriba de la pestaña «Análisis» del día en el calendario (`notaHtml`).

### Cambiado
- **Agenda del 10 al 29 nov** (`AGENDA`): MTB de 30 km y 480 m el 10 (6:00–9:00) con trote y pesas de noche; calidad en bici 30/15 los días 11 y 18, trote largo de 8 km el 12, afinación del 15K a 5:50–6:00/km el 17; Candelaria en bici de ruta el 23 (no cuenta como prueba); 24 noche en la capital; 25 vuelo a las 6:00 de Guatemala (en pie a las 3:00) y la milla en Charlotte; 26 Thanksgiving con bici corta por Revolution Park y 5 km; 27 opción de ~60 km por el Sugar Creek Greenway hacia Pineville (NC) o plan B; 28 trote y bici; 29 MTB en un parque según la familia.
- **San Felipe 5K (19 nov) queda como tentativo:** sigue en el plan con la nota de que, si no va, ese día es trote suave de 3 km.
- **Eventos:** Entre Senderos 50 km de pura montaña con 1.100 m D+, a su ritmo; Guatemágica a ~6:00/km (≈ 1 h 30). Horario del día de vuelo, hito del calendario y etapa de Horarios con la salida de las 6:00.

## [0.16.0] — 2026-11-06

### Añadido
- **Página «Ruta Candelaria»** (módulo 18, `assets/modules/candelaria.js`, icono `p_ruta`): todas las pasadas de 2026 por la vuelta de Candelaria (21–30 km, 430–640 m) más las de 2024–2025 que muestra Strava (`HISTORICO`), clasificadas por temporada (seca nov–abr / lluvias may–oct) y por fatiga (≥ 10 h o ≥ 2.500 m de bici en los 7 días previos). Gráfica de dispersión, KPIs, tabla y lectura: fresco en seca 19,6 km/h, fresco en lluvias 17,1, cargado 17,4; el 6 nov (17,3) llegó con 15 h y 4.718 m en la semana. Plan de seis pasos (prueba en condiciones fijas, polarizado con 30/15, fuerza pesada, peso sin déficit los días clave, descarga, bici y llantas) con 12 referencias comprobadas en PubMed/DOI.
- **Prueba de la ruta en el calendario:** víspera suave el 22 ene 2027 y prueba el sábado 23 ene a las 17:00–19:00 (`AGENDA`).

### Cambiado
- Navegación de escritorio con nombres cortos (`navNom`: «Ruta», «Cuerpo») para que quepan nueve páginas.

## [0.15.0] — 2026-11-06

### Añadido
- **Página «Horarios»** (módulo 17, `assets/modules/zonas.js`, icono `p_reloj`): relojes en vivo de Guatemala, Charlotte y West Jordan (Utah), convertidor de horas por fecha, etapas del viaje con el trabajo en hora local (8:00–17:00 de Utah = 9:00–18:00 GT = 10:00–19:00 Charlotte) y las ventanas de entrenamiento, y tabla hora por hora de cualquier día. Las diferencias se calculan con `Intl` (`P.desfase`/`P.convertir` en `ajuste.js`), así que el cambio de horario de EE. UU. del 14 mar 2027 ya sale bien.
- **Rutinas sin pesas para Charlotte** (`plan.js`): K (peso corporal) sustituye a A, B y U, y O (boxeo de sombra) a C y G mientras `d.viaje === 'charlotte'` (`ajuste.js` → `SIN_PESAS`, ponlo en `false` si consigues pesas). El V-taper allí indica «botellas, mochila o banda». Las regex de fuerza pasan a `[ABCGUKO]`.
- **Viaje tentativo a Utah** (19–20 dic, `ajuste.js` → `UTAH {fechas, confirmado:false}`): por ahora sólo un aviso; con `confirmado: true` esos días quedan en la milla mínima y el horario pasa a la hora de la montaña.
- **Rutina del colegio desde el 14 ene** (`RUTINA_ENE`, plan extendido hasta el 31 ene): correr 5:00–6:00, bici de ruta o MTB a las 18:30, respaldo 7:00–9:00; fase `colegio` en el horario del día.

### Cambiado
- **Eventos** (`plan.js`): Campanabaj 32 km / 1.000 m D+ en San Miguel Totonicapán (técnico, lodo y frío); Entre Senderos 50 km / 1.200 m, ~5 h; Guatemágica pasa a prioridad B (para disfrutarla, sin buscar marca); Xab Sibaná 25 km / 700 m (150 min) y se descarta la alternativa de Santo Tomás.
- **Agenda del 7 nov al 26 nov** (`ajuste.js` → `AGENDA`, igual en los tres planes): sábado 7 MTB 3 h / 700 m en Z2; lunes 9, 16 y 23 sin recuperación de paseo (bici Z2 con trabajo + trote + fuerza B); calidad corriendo el 10 y el 17, largo de 10 km el 12; víspera de Entre Senderos y de la Guatemágica; 24 nov viaje a la capital y 25 nov vuelo con la milla mínima (o 5 km); 26 nov Thanksgiving con ~50 km de bici de ruta en el Sugar Creek Greenway + 5 km de trote. 13 ene: milla mínima por la noche (o caminata en el aeropuerto); 14 ene MTB + trote.
- **Horario del día** (`horarioDe`): trabajo 8:00–17:00 de Utah en todas las fases desde noviembre (en Charlotte 10:00–19:00, con las dos sesiones entre 6:00 y 9:30); hitos del calendario con Utah tentativo y la rutina del colegio.
- Barra de pestañas móvil: etiquetas cortas «Calend.» y «Rendim.» para que quepan ocho páginas.

## [0.14.4] — 2026-11-02

### Añadido
- **Pictogramas de ejercicios** (`assets/pictos.js`, junto a `icons.js`): 35 posturas dibujadas a mano en SVG en línea (sólo `currentColor`, válidas en tema claro, oscuro e impresión) para todas las rutinas del plan (A, B, C, G, P, E, U, Z, V, W y L). `deItem` reconoce el texto de cada línea de `RUTINAS.items` y `tira(items)` pinta la cuadrícula `.ejgrid` (ficha con el pictograma y el nombre del ejercicio); lo que no es ejercicio («3 rondas», notas de técnica y de calidad) queda como lista al pie.
- **Dónde se ve:** el detalle de cualquier día del calendario y «Lo que te toca hoy» (`actividad.js` → `bloque`), las rutinas de la página «Pie, espalda y equilibrio» (`prevencion.js`), el modal «V-taper de hoy» (`resumen.js`) y la nueva sección «Los ejercicios» con V · W · L en la página V-taper (`vtaper.js`). Estilos nuevos en `app.css` (`.ejgrid`, `.ej`, `.ej figcaption`, `.ej-notas`, `.ej-tit`) con salto de página evitado en la impresión; versiones de los assets a `?v=0.14.4`.

### Corregido
- **El bloque «Core» no salía en los días con «core 15 min»** (`actividad.js`): la expresión regular sólo reconocía «core sin cargar» (filas de lesión) y las filas de RETORNO dicen «core 15 min»; ahora reconoce las dos formas y la rutina Z se pinta con sus pictogramas en esos días.

## [0.14.3] — 2026-11-01

### Cambiado
- **Fin de semana de la rodada con la familia en Retalhuleu** (`ajuste.js`, `RETORNO`): viernes 30 oct MTB Z2 de ~30 km y ~500 m D+ (≈ 2 h, sin series; ensayo de comida y bebida) + la milla de la racha, sin pesas; sábado 31 sólo la milla de la racha + natación recreativa (`d.nat` = 30; nuevo 7.º elemento de la fila de `RETORNO`); domingo 1 nov la racha tras los 100 km es de 1,6 km mínimo o 2 km (`plan.js`).
- **Semana del 2 nov, de vuelta al entrenamiento en serio:** lunes trote fácil 4 km + fuerza U + core (antes descanso), martes bici de calidad 5 × 4 min (antes Z2), miércoles trote fácil 5 km + fuerza G; el jueves de activación y Campanabaj (8 nov) no cambian.
- **Corrección de actividad duplicada (1 nov):** la MTB de 100,5 km, id `20823218119`, es la salida válida; la actividad «Morning Ride» de 121,6 km, id `20823224065`, se conserva visible pero se excluye por solaparse con ella. `metrics.js` excluye anomalías antes de unir tramos de bici, para no descartar también la salida válida.

### Añadido
- **Módulo «Calidad e intensidad»** (`assets/modules/calidad.js`, página Cuerpo y ciencia, `#calidad`): niveles de 1/2/3 sesiones de calidad por semana (fácil/medio/brutal) como regla práctica, qué es calidad en bici, carrera y pesas (no sólo cargar más peso: cercanía al fallo, carga, volumen, rango, descanso), subidas/desnivel/altitud, frenos (pie, déficit de −500 kcal/RED-S, señales del cuerpo) y una lista de estudios citados con sus límites. Incluye el conteo real de calidad por semana de los tres planes (`App.calExport.dias`).
- **Calendario:** cada semana muestra «Q n» (sesiones de calidad; no cuentan los días en pausa) y la leyenda enlaza al módulo. `App.plan.CALIDAD` define qué tipos cuentan (Q, H, S, T, F, V, M; el largo y las carreras van aparte).
- Rutinas de pesas A, B y U: línea final de calidad (2–3 repeticiones en reserva, bajada de 3 s, 2 min de pausa en lo pesado).

### Nota
- La evidencia se verificó por búsqueda (Stöggl y Sperlich 2014, Esteve-Lanao 2007, Wilson 2012, Schoenfeld 2016/2017, Robinson 2024, Kassiano 2023, Wehrlin y Hallén 2006, Mountjoy 2018, entre otros). Se corrigieron afirmaciones previas: correr interfiere con la fuerza y pedalear no (Wilson 2012); el rango de 10–20 series por semana no está demostrado como tal. Los planes no equivalen literalmente a 1/2/3 sesiones de calidad.

## [0.14.1] — 2026-10-29

### Añadido
- **V-taper guardado en un archivo, no sólo en el navegador.** Lo hecho (`hechos`) y las medidas (`medidas`) se guardan en `data/vtaper.json` (con `connector/serve.mjs`, nuevo `POST /api/vtaper`) o en `mistrava-store/datos/vtaper.json` (servidor PHP: acciones `vt_leer` y `vt_guardar` de `registro/api.php`, con el token de Registro). Las prefs de localStorage siguen siendo la copia de trabajo; al abrir el módulo se lee el archivo (servidor → `data/vtaper.json`) y se reconcilia: unión si el navegador no tenía marca `vtT`, y si no gana lo más reciente. Línea de estado, botón «Guardar en el archivo» y validación de rangos también en el servidor.
- **Medida «cuello–hombro»** (`cuelloHombro`, 8–40 cm) en el formulario y la tabla. Primera medición real (29 oct): hombros 115 cm (contorno completo) y cuello–hombro 20 cm → índice V ≈ 1,22 con la cintura del escaneo (93,98 cm); meta 1,40.
- `connector/navegador.mjs`: la opción `url` apunta el navegador de pruebas a otro servidor (p. ej. `serve.mjs`).

### Corregido
- El módulo V-taper añadía un escuchador de clics nuevo en cada refresco, y la casilla «marcar» podía dispararse dos veces (marcar y desmarcar). Ahora hay uno solo; el modal de Hoy usa `App.vtaper.marcar`.

## [0.14.0] — 2026-10-29

### Añadido
- **Módulo 16 «V-taper»** (`assets/modules/vtaper.js`, en Cuerpo y ciencia): trabajo diario de espalda y hombros (hombros anchos contra cintura estrecha) y su seguimiento. Semana con casillas «marcar» por día, KPIs (sesiones de la semana, racha, series laterales semanales, sesiones desde el 30 oct), formulario de medidas (cintura, pecho, hombros, brazo, peso) con el escaneo del 6 oct como punto de partida, gráficos de cintura (meta 85 cm) e índice V (hombros ÷ cintura, meta 1,40), tabla con borrado, y exportar/importar copia JSON (las prefs `vtHecho` y `vtMedidas` viven sólo en el navegador).
- **Rutinas V / W / L** (`plan.js`): V (dorsales + lateral, 14 min), W (hombro posterior, lateral y postura, 12 min) y L (sólo laterales, 5 min). `ajuste.js` → `aplicarVTaper` las reparte desde el 30 oct (lun/jue V, mar/vie W, mié/sáb L, domingo libre); los días de fuerza B/U, la víspera de un evento y el día siguiente a una MTB larga sólo llevan L. El detalle del día (`actividad.js`) muestra la rutina.
- **Comida de la rodada de 100 km** (`cuerpo.js`, `menu.js`): sábado 31 oct de carga (sin déficit, 6 g/kg de carbohidrato), domingo 1 nov con techo del 90 % del gasto (≈ 4 900 kcal; la salida gasta ≈ 3 300) y plan hora por hora (60 g de carbohidrato por hora, líquido y sodio), lunes 2 nov de recuperación sin déficit; guía desplegable en la página Comida hasta el 2 nov.
- **Calendario:** icono de V-taper (verde si está hecho), la columna semanal añade horas de bici y V-taper hechos/programados, y entrada en la leyenda. Ficha «V-taper» en Hoy con la rutina y botón para marcarla.

## [0.13.3] — 2026-10-29

### Añadido
- **Evento «Rodada de 100 km, 2.000 m D+»** (domingo 1 nov, salida 6:00, prioridad B; `plan.js`, id `rodada100`): sustituye el MTB Z2 de 150 min del día en los tres planes (≈ 390 min con la milla de la racha al terminar y la prevención lumbar). Es la salida más larga del año y el ensayo de desnivel real para el sueño de 2.000 m.

### Cambiado
- **Semana alrededor de la rodada** (`ajuste.js`, `RETORNO`): viernes 30 trote suave de 2 km + pesas U (las que faltaban) y revisión de la bici; sábado 31 bici suave de 40 min con activación (sin FTP) y carbohidrato; lunes 2 nov descanso; martes 3 nov bici Z2 de 60 min en lugar de la calidad. La calidad de la semana de Campanabaj queda en la activación del jueves 5 nov y el evento.
- Análisis Strava 26–29 oct: racha 294–296; MTB 66, 55, 111 y 107 min (82 km, +1.481 m en lunes–jueves, el cuádruple en km que la semana anterior); trote de 6,1 km a 7:33/km con FC 128 el 28 oct; potencia media de 163 W el 29 oct (la mayor del periodo, sin datos de FC); pesas sólo el 26 oct.

## [0.13.2] — 2026-10-26

### Cambiado
- **Cintura primero** (`cuerpo.js`): hasta la semana de carrera el déficit de los planes Normal e Intermedio pasa de −300 a **−500 kcal** (≈ −0,45 kg/sem, proteína 2,0 g/kg; techo ≈ 2 050 kcal con ~77 kg). Motivo: la semana 22–25 oct sólo tuvo la milla de la racha (~2 km, 30 min), así que el cálculo ×1,55 sobreestimaba el gasto y −300 equivalía a mantenimiento. Brutal sigue en mantenimiento hasta el 24 nov (−750 después); semana de carrera (16–23 nov) y días de evento, sin déficit.
- Página **Comida**: panel «Esta semana» (sesión, techo de kcal y días largos de lun–dom) y los números de cintura (94 cm → meta 85 cm; medir los lunes en ayunas; si no baja en 2 semanas, −100 kcal).

### Análisis de la semana 22–26 oct (Strava al 26 oct)
- Cumplido: racha 290–293 (trote/caminata de 1,7–2,2 km, FC 107–123) y, hoy, MTB 66 min / 13,9 km / +206 m (FC media 138, esfuerzo relativo 80, la mejor señal desde la lesión; sin dolor).
- No hecho: ninguna bici de calidad ni pesas (U/G) entre el 22 y el 25 oct. La semana 26 oct–1 nov conserva la estructura de 0.13.1 (AM bici, PM trote + pesas U/G, trote de prueba el 30 oct, MTB largo de 150 min el 1 nov como ensayo de Campanabaj el 8 nov).

- Actualización 27 oct (Strava): el 26 oct también hubo racha 294 (trote/caminata de 2,6 km en 28:23, 10:56/km, FC 119, todo en Z1; el último tramo de 394 m a 6:34/km sin subir la FC) y pesas de 22 min por la noche. Hoy, MTB «Climbing train»: 12,4 km, 55 min, +283 m, 149 W de media (ayer 122 W), FC 144 media y 191 máxima, esfuerzo relativo 83 (1,5 por minuto contra 1,2 ayer): cuenta como la calidad de bici del día, aunque Strava no trae intervalos para confirmar los 5 × 4 min.

## [0.13.1] — 2026-10-26

### Cambiado
- **Retorno ajustado al pie real** (`ajuste.js`, tabla `RETORNO`, ahora 22 oct–7 nov, igual en los tres planes): el pie permite bici sin dolor fuerte y trote suave (~9:00/km, dolor máx. 3/10), así que la racha vuelve a ser trote (fila con marca de trote, `caminar = 0`) y se retoma la calidad en bici de pie o sentado.
- **Agenda realista**: Strava del 22–25 oct muestra sólo la milla de la racha (ninguna bici ni pesas de las planeadas) y hoy aparece por primera vez una salida de mañana (MTB 66 min, 6:58). Cada día ahora tiene como mucho dos citas con hora: **AM 5:30–6:00** (bici, la única sesión principal) y **PM 18:30** (trote de la racha seguido de las pesas U o el boxeo G, en el mismo rato). Calidad en bici martes, jueves y sábado; MTB larga el domingo 1 nov (ensayo de Campanabaj); descanso el lunes 2 nov; activación el 5 nov y descarga el 6–7 nov.
- Datos de Strava al 26 oct: racha 293, MTB 13,9 km, 66 min, +206 m, FC 138 (máx. 179).

### Añadido
- **Auto-actualización** (`app.js`): cada 10 min y al volver a la pestaña (tras 2 min) compara la huella (ETag, fecha o tamaño) de `ano2026_datos.min.json` e `index.html`; si cambió, recarga la página para traer los datos y el código nuevos. No recarga con un diálogo abierto ni al imprimir, y no corre desde `file://`. Se apaga con la casilla del pie (pref `autoActualizar`).

## [0.13.0] — 2026-10-23

### Añadido
- **Página «Comida»** (`assets/modules/menu.js`, módulo 15): calendario mensual (23 oct–14 ene) de comida guatemalteca con tope diario de kcal (sale de `App.cuerpo.metaDia` del plan activo), porciones por grupo (palmas, tortillas, tazas) y menú de 4 comidas; reglas de cocina (plato servido, cocina cerrada 21:00, sin líquidos con calorías). Del 24 nov al 14 ene (Charlotte) las mismas bases con reglas para porciones de EE. UU. (mitad en la caja antes de empezar, tamaño regular, cocinar 5 de 7 días, una comida libre medida el sábado).

### Cambiado
- **Xab Sibaná** (22 nov): 22 km / 700 m D+ (antes 20 km / 800 m); se anota la alternativa Dec Santo Tomás (30 km, 800 m D+, rifa de bici). Pendiente: el usuario aún no decide.
- Versión de los assets a `?v=0.13.0`.

## [0.12.9] — 2026-10-22

### Cambiado
- **Se levanta la pausa y se reestructuran dos semanas (22 oct–4 nov)** (`ajuste.js`, `RETORNO` + `aplicarRetorno`, iguales en los tres planes): el pie mejora (2 km caminando con algo de dolor; la bici sin dolor).
  - **La bici manda:** Z2 de 45–150 min y calidad **sentado** (FTP 2 × 12 y 3 × 10 los sábados; 5 × 4 y 6 × 3 los miércoles), nada de pararse sobre los pedales ni sprints de pie. MTB de 150 min el 1 nov como ensayo de Campanabaj.
  - **La racha se cumple caminando** 1,6–2 km (`d.caminar`); el detalle del día muestra «Caminata de la racha» en vez de un bloque de correr, y el calendario la puntúa como «Caminata (racha)».
  - **Pesas sin cargar el pie** (rutina nueva **U**, 30 min) 3 veces por semana y **boxeo sin desplazamiento** (rutina nueva **G**, sólo golpes, sin cuerda ni pivotar sobre la punta) 2 veces por semana; descanso los lunes con sólo la caminata.
  - **Trote como prueba** el 31 oct y el 3 nov, sólo con 2 días caminando sin dolor (dolor ≤ 2/10, sin cojear); el 29 oct, caminata de 2–3 km para decidirlo. Sin natación ni equilibrio a una pierna en estas dos semanas.
  - Desde el 5 nov vuelve el plan original, con un recordatorio: la calidad corriendo sólo si los trotes de prueba fueron sin dolor.
- `PAUSA.activa = false` (el código de pausa y la ruta de lesión del 21 oct siguen ahí, sin borrar). Las regex de fuerza aceptan `fuerza U` y `fuerza G` (`actividad.js`, `calendario.js`, `hoy.js`, `replan.js`, `ajuste.js`).

## [0.12.8] — 2026-10-21

### Añadido
- **Pausa general por posible fractura de un dedo del pie** (`ajuste.js`, constante `PAUSA`; `calendario.js`, `resumen.js`, `hoy.js`, `cuerpo.js`): desde el 21 oct todo el plan queda en pausa **sin borrar ni reescribir nada**; cada día lleva `d.pausa = 1`.
  - **Portada:** el hero pasa a gris («Pausa · hasta nuevo aviso»), con botón «Qué hacer» (hielo, elevar, radiografía, decisión sobre la racha, enlace a la guía), la tira semanal con ‖ y sin «No la hice». La comida se calcula **sin déficit** mientras sana el hueso.
  - **Calendario:** banner de pausa, celdas en gris con borde punteado y un anillo de pausa; el detalle de cada día muestra el plan original dentro de un acordeón; la columna de km semanal dice «pausa»; la leyenda incluye «en pausa». Las proyecciones de carga y los km del bloque no cuentan los días en pausa (la carga decae).
  - **Reanudar:** pon `activa: false` en `PAUSA` (o fija `hasta`); el plan original y la ruta de vuelta del 21–28 oct siguen intactos.
- **Guía ampliada del dedo roto** (`prevencion.js`, módulo «Pie, espalda y equilibrio»): síntomas de más leve a más serio, cuándo ir hoy a urgencias, dedo gordo frente a dedos pequeños, qué preguntar al médico, **analgésicos de venta libre** (paracetamol primero, ibuprofeno con criterio, combinar, gel de diclofenaco, contraindicaciones, aviso de que el analgésico no es permiso para entrenar), nutrición para el hueso y cómo volver. Información general, no diagnóstico ni receta.

### Cambiado
- La cabecera usa todo el ancho (la última entrada, «Registro», se recortaba en pantallas de 900–1100 px) y el modal de la portada cierra al seguir un enlace interno.
- Auditoría de contraste: el degradado del hero se evalúa con las variables del propio hero (el hero en pausa tiene otra paleta). Sigue en verde.

## [0.12.7] — 2026-10-21

### Cambiado
- **Golpe fuerte en el pie (20 oct): se pausa la calidad esta semana** (`ajuste.js`, `aplicarLesion`, en los tres planes). 21–25 oct: milla de la racha lenta o caminada, core y tren superior sin cargar el pie, prevención lumbar y natación opcional; el sábado, prueba del pie (trote de 2 km si hay 2 días sin dolor) y el domingo trote fácil de 3 km sólo si no duele. 26–28 oct: sólo fácil (se quitan HIIT/Q/sprints, FTP y sprints en bici, fuerza A y boxeo). El 29 oct la calidad vuelve sólo con 2 días sin dolor.
- Datos de Strava al 20 oct: racha 288 (3,17 km, FC 118) y fuerza nocturna de 21 min.

### Añadido
- Rutina **Z «core y tren superior sin cargar el pie»** (`plan.js`) y su bloque en el detalle del día (`actividad.js`).
- Sección «Golpe fuerte en el pie» en Espalda y equilibrio: cuándo pedir radiografía, primeros días, criterio para volver. No es un diagnóstico.

## [0.12.6] — 2026-10-20

### Añadido
- **Orden de correr y bici en los días híbridos, con interruptor** (`actividad.js`, `calendario.js`). Propuesta por defecto: si la bici es lo principal (tipos B/F/V/M), primero la bici y luego un trote corto (transición «ladrillo»); si lo principal es correr (calidad, largo, fácil), primero correr y luego bici suave. El botón «Orden en días híbridos» del calendario lo voltea y se guarda en el navegador (`ordenInvertido`). El detalle numera los bloques (1.º / 2.º) con una línea de motivo y la celda corta muestra «A → B».
- La fuerza se recomienda separada unas 6 h de la calidad (efecto de interferencia).

### Nota
- El orden propuesto sale de la literatura general (la sesión de calidad con piernas frescas; bici→carrera sólo como habilidad específica de triatlón; sin evidencia clara de que un orden queme más grasa), no de datos individuales.

## [0.12.5] — 2026-10-19

### Añadido
- **Tramos de bici unidos** (`metrics.js`, `unirBicis`): los tramos de bici del mismo día con 45 min o menos entre el final de uno y el inicio del siguiente se cuentan como una sola salida (Strava la parte cada vez que se pausa el reloj). Suma distancia, tiempo y desnivel, pondera la FC por el tiempo en movimiento y usa el nombre del tramo más largo con «(N tramos unidos)». Hoy: 4 tramos → una MTB de 20,4 km, 1:17:40 en movimiento, +399 m, FC media 145 y máxima 195, esfuerzo relativo 122.
- Racha 287/365 (trote de 3 km, FC 128).

### Cambiado
- **Reacomodo hasta la Guatemágica** para bajar grasa y ganar fuerza, equilibrio y core con varias sesiones de calidad por semana: tres sesiones de calidad en las semanas del 19 y 26 oct (FTP en bici los sábados 24 y 31 oct, lejos del HIIT y del Q) y activación de sprints con fuerza A ligera el 18 nov, para que la semana de la carrera no quede sin fuerza. Se mantienen dos fuerzas por semana, la prevención lumbar/core tres o cuatro veces y el equilibrio dos veces.

## [0.12.4] — 2026-10-18

### Añadido
- **Módulo «Espalda y equilibrio»** (`prevencion.js`, en la página «Cuerpo y ciencia»): qué pasó con el dolor lumbar en la última subida y cómo evitar que se repita (cadencia, cambios de postura, pelvis, ajuste de la bici), prevención y actuación ante **calambres** (fatiga neuromuscular, ritmo, cadencia, sodio, carbohidrato), **equilibrio al subir** (mirada, marcha, posición, presión de llantas, práctica) y señales de alarma para consultar a un profesional.
- **Dos rutinas nuevas** en `P.RUTINAS`: `P` «espalda baja y cadera» (12 min) y `E` «equilibrio y estabilidad» (10 min).
- **En el calendario** (`ajuste.js`, desde el 19 oct, los tres planes): prevención lumbar lunes, miércoles y viernes y al terminar cada MTB larga (Colomba, Campanabaj, Entre Senderos, Xab Sibaná); equilibrio jueves y sábado. El detalle del día muestra las rutinas con sus ejercicios.
- **Xab Sibaná es MTB** (22 nov, 20 km, 800 m D+): rodada suave de 120 min más la milla de la racha.

## [0.12.3] — 2026-10-18

### Añadido
- **Calendario de noviembre con las pruebas fuertes**: Campanabaj MTB (8 nov, 30 km, 1.200 m D+), Entre Senderos MTB (15 nov, 50 km, 1.500 m D+), Guatemágica Nocturna 15K (21 nov, 19:00, con bici suave de 40 min por la mañana o la tarde) y **Xab Sibaná MTB** (22 nov, 8:00, 20 km, 800 m D+, rodada suave y la milla de la racha). En Campanabaj y Entre Senderos sólo se añade la milla de la racha.
- **Calidad obligatoria cada semana** en los tres planes hasta la Guatemágica: dos sesiones por semana (Q, HIIT, sprints o FTP), con activación corta de sprints en la semana de cada prueba y un Q de afinación de 3 × 2 km a ritmo de 15K el 17 nov. El largo de la semana de Entre Senderos se acorta.

### Cambiado
- Racha 286/365: el trote de 2,2 km del 18 oct (FC 127) cumplió el mínimo tras Colomba.

## [0.12.2] — 2026-10-18

### Cambiado
- **Reajuste tras la ida a Colomba** (lluvia, piernas y espalda cargadas): hoy sólo la milla de la racha (1,6 km); el 19 sigue suave y el 20 es fácil. La calidad vuelve el 21 (HIIT en los tres planes) y el 22 (Q en normal e intermedio); el intermedio añade FTP en bici el 24. El 29 pasa a HIIT (normal) o sprints (intermedio y brutal).
- Colomba en Strava: 14,7 km, 98 min, FC media 144 y máxima 181 (el plan preveía unos 180–210 min).

## [0.12.1] — 2026-10-17

### Añadido
- **Charlotte con bici**: la calidad se hace en el **Sugar Creek Greenway (Freedom Park → Pineville)**, el tramo más plano para velocidad, HIIT e intervalos; cada semana hay una salida de trail «de una vez» (Crowders Mountain State Park o U.S. National Whitewater Center, alternando) y un día de bici. Los tres planes tienen 6–8 sesiones de calidad en el viaje; el detalle del día muestra «📍 Dónde». Los parques son sugerencias, confírmalos.
- «No la hice · reorganizar» sigue dejando como mínimo la milla de la racha (1,6 km) en los días saltados, también en Charlotte.

### Cambiado
- Se retira el supuesto «sin bici en Charlotte» de 0.12.0.

## [0.12.0] — 2026-10-17

### Añadido
- **Análisis de sesiones pasadas** (`calendario.js`): el detalle de cada día tiene ahora pestañas **Sesión · Análisis · Horario**. El análisis da un veredicto graduado —cumplida, **parcial** o sin calidad—, el porqué (minutos en Z2/Z3 por kilómetro, bloque continuo más largo, ritmo), qué faltó y la tabla km a km. Una sesión con esfuerzo aeróbico real pero por debajo del umbral ya no se marca «sin calidad»: es parcial y no se reprograma. Nueva sección «Calidad hasta ahora» con resumen.
- **Racha de la milla** (`ajuste.js`): no hay un solo día sin correr hasta el 6 de enero de 2027 (mínimo 1,6 km); los descansos son de bici y fuerza. Banner con el día de racha y los días que faltan.
- **Natación opcional** (una vez por semana, 30 min, no penaliza si no se hace) y **boxeo** repartido (una vez por semana; dos en el camino brutal).
- **Viaje a Charlotte (25 nov – 13 ene)**: los tres planes se extienden hasta el 13 de enero; recordatorio de hacer la calidad por la mañana, hito de vuelo (aterrizaje 15:27) y de regreso (vuelo 14:00, milla a las 22:00 en Guatemala).
- **Horario del día** (pestaña «Horario» y «Hoy»): línea de tiempo con la hora de levantarse según la fase —verano de Utah, horario estándar desde el 1 de noviembre, o Charlotte (trabajo 9:00–18:00, dos sesiones entre 6:00 y 8:30).
- Iconos de natación, vuelo, reloj y recordatorio; tarjetas de próximos hitos; .ics con recordatorios.

### Cambiado
- El botón «No la hice · reorganizar» queda deshabilitado en días pasados (se detectan solos con Strava).
- Una sesión saltada ya no deja un día en cero: queda como la milla de la racha. El «Días libres» del resumen se sustituye por la racha.

### Corregido
- Texto de zona de FC en «Día» con contraste insuficiente (ahora punto de color + texto normal).

## [No publicado]

### Añadido
- **Reacomodo de intervalos con datos reales** (`replan.js`, `calendario.js`): la calidad «hecha» se juzga por kilómetro (splits, FC por zonas, ritmo contra la mediana) y no por la FC media; sólo se recupera una sesión dura por semana (la más reciente); las calidades de los próximos 14 días se topan a 1,25 × la salida más larga de 28 días. La bitácora cita los datos (km, tiempo, ritmo, FC).
- **Navegación por páginas** (`app.js`, `index.html`): los 14 módulos dejan de ser un único scroll de ~15 000 px y se agrupan en seis páginas
  —Hoy, Calendario, Rendimiento, Metas, Cuerpo y ciencia, Registro— con URL propia (`#calendario`) y un índice interno sticky cuando una página agrupa varios módulos.
  Los enlaces antiguos a un módulo (`#carga`, `#recursos`…) abren su página y bajan hasta él. Barra superior de seis entradas (antes dos filas) y barra inferior móvil con las seis.
- **Calendario rehecho** (`calendario.js`, `icons.js`, `app.css`): cada día muestra **iconos** de lo que toca (correr, bici, fuerza, descanso, competencia; calidad, largo, trail, HIIT…).
  En los días pasados, un **anillo de cumplimiento** (✓ / % / ✕) más una marca en cada icono (✓ hecho, ½ parcial, ✕ no hecho) y «real/plan» en el volumen: el estado se lee por forma, no sólo por color.
  Tres **diseños** (Cuadrícula, Compacta, Agenda; la agenda es la de móvil por defecto) y seis **interruptores de datos** (Iconos, Sesión, Ritmo, Volumen, Cumplimiento, Competencias), guardados en el navegador.
  Color por familia de sesión (6 en vez de 14) sólo en borde e icono; el texto va siempre en tinta normal. Se reordena la página: plan, vista y calendario arriba; KPIs, competencias y gráficas debajo; «Plan reorganizado» pasa a acordeón.
- **Exportar a PDF**: botón «PDF» (esta página o todo el informe; fuerza tema claro, abre acordeones, oculta menús, el calendario sale apaisado) y `node connector/pdf.mjs` para generarlo sin abrir el navegador.
- **Auditoría de contraste** `node connector/contraste.mjs`: mide WCAG AA (texto 4,5:1, gráficos 3:1) sobre la página real, en claro y oscuro y en las seis páginas, incluidas etiquetas SVG, iconos, anillos y el degradado del hero. Sale con código 1 si algo falla.

- **Calidad no cumplida** (
eplan.js, calendario.js): si una sesión Q/H/S/T ya pasada aparece en Strava corrida fácil (FC media < 80 % de la máxima), se marca sola como «hecho fácil, sin calidad» y la calidad se reubica en el primer día suave de los próximos 6 sin dos duros seguidos ni competencia cerca; si no hay hueco, no se acumula.
- **«No la hice · reorganizar»** (`assets/replan.js`, `calendario.js`, `resumen.js`): si no se hizo la sesión de la mañana, un botón en el hero y en el detalle de cada día
  marca la sesión como no realizada y el calendario se reorganiza con **reglas fijas, sin IA**: una sesión dura (Q, H, S, T, F, V, M, L) pasa al primer día suave
  de los próximos 4 sin dejar dos días duros seguidos ni caer cerca de una competencia (≤2 días de una A/B); si no hay hueco, baja a volumen fácil al 70 %;
  el volumen fácil (km y minutos de bici) se reparte con tope de +25 % por día (máx. +2 km y +20 min) y lo que no cabe se descarta; la fuerza pasa al primer día
  suave sin fuerza. Si Strava ya trae algo ese día, sólo se reprograma lo que falta. Una competencia no se reprograma. Hay bitácora de cambios (modal del hero y panel
  en el calendario) y «Restablecer plan original». Los días saltados se guardan en `localStorage` (`calSaltos`); `App.calExport.dias()` ya devuelve el plan reorganizado,
  así que hero, día, calendario y proyecciones lo usan sin cambios.

### Cambiado
- **Rediseño visual** (`app.css`, `resumen.js`, `index.html`): paleta nueva pensada para apps de ejercicio (naranja energía como acento,
  azul marino profundo en oscuro, fondo cálido en claro, verde/ámbar/rojo sólo con significado de estado), tipografía más fuerte con
  cifras tabulares, tarjetas con profundidad suave y botones redondeados. Nuevo **hero** en la portada (sesión de hoy, cuenta atrás a la
  Guatemágica y tira semanal) y fichas como **slider** deslizable con *scroll-snap* y puntos en móvil (cuadrícula desde 700 px).
  Las fichas «Hoy» y «Esta semana» pasan al hero. `theme-color` actualizado a `#0b1120`. Documentado en README, sección «Diseño».

### Corregido
- **Tema claro mezclaba azul de Pico y naranja propio**: el selector claro de Pico (`:root:not([data-theme=dark])`) era más específico que el nuestro, así que enlaces, botones y foco salían azules. Ahora el tema usa un único juego de variables.
- **Contraste**: el semáforo claro (`--ok/--warn/--bad/--info/--accent`) ahora es apto para texto (antes ámbar 2,7:1 y verde 3,4:1 sobre blanco); insignia de módulo y botones primarios con ≥ 5:1; las celdas del calendario ya no pintan texto en naranja sobre naranja.
- **«App.hoy.render is not a function» / módulos mezclados tras desplegar**: los scripts se servían de caché (hasta 1 h) y una `resumen.js` antigua convivía con una `hoy.js` nueva. Los recursos llevan ahora `?v=<versión>`; sube el número en `index.html` en cada versión.
- Calendario: el detalle de un día mostraba `99.53333333333333` minutos; ahora se redondea.

- **15K Trail Milpas Altas eliminado**: no se corrió. Se quitó el evento, su preparación, el conflicto «llega muy pronto» y la fila de hidratación; el 11 oct queda como rodaje suave en los tres planes.
- **Fecha del 15K Trail de San Bartolomé Milpas Altas**: es el **domingo 11 de octubre a las 8:00**, no el 14.
  Se corrigió el evento (`assets/plan.js`, con hora de salida) y se re-escaló el *taper* en los tres caminos para
  que la carrera caiga el 11: el sábado 10 pasa a ser rodaje corto con rectas (pre-carrera), el largo de esa semana
  lo absorbe la propia carrera, y el miércoles 14 —antes día de carrera— vuelve a una sesión normal de calidad.
  Actualizadas también las notas y el conflicto «El 15K Trail llega muy pronto».

### Añadido
- **Portada rediseñada como tablero** (`resumen.js`, `hoy.js`, `app.css`): en lugar de un scroll largo, fichas con lo esencial —hoy, comer hoy,
  cintura, semana en curso (lunes a domingo: hecho/pendiente), Strava hoy, cuenta atrás de la Guatemágica, próximo evento y forma (VDOT/ACWR)— y
  el selector de plan arriba. Cada ficha abre un **modal** (`<dialog>` nativo, se cierra tocando fuera o con ✕) con el detalle completo: detalle por
  deporte, macros y meta de talla, tabla plan-contra-Strava, las tres metas y los veredictos. `hoy.js` ahora expone `App.hoy.partes(D)` en vez de HTML
  y `metaTalla` devuelve un objeto con cifras y `html`.
- **«Meta de talla» en la portada** (`cuerpo.js` → `App.cuerpo.metaTalla`, usada por `hoy.js` bajo las kcal del día): cintura actual contra la meta
  (0,5 × estatura), reducción estimada hasta el 15 nov según el plan activo y semanas restantes tras la Guatemágica; aclara que la grasa
  de pecho, costados y panza no se quita por zona sino con déficit sostenido; lista qué evitar (líquidos azucarados, pan dulce, fritanga,
  alcohol, picoteo nocturno) y un menú chapino del día que cambia según sea día largo, de fuerza o de descanso.
- **Copia legible del JSON de datos** (`connector/build.mjs`): además de `ano2026_datos.min.json` (el que usa la app, no cambia),
  cada build escribe `ano2026_datos.json`, la misma información indentada (los arreglos de `splits` quedan en una línea).
  Está en `.gitignore`: se genera en local con `npm run build` / `npm run actualizar`.
- **Semana 15–21 oct reconstruida para la nueva rutina** (`assets/plan.js`): cada día, ventana de 5:30–7:30 para un solo
  deporte (bici, correr, trail o HIIT) y desde las 18:00 lo pendiente o pesas. Se recuperó la calidad que no se hizo el
  miércoles 14, la Ida a Colomba (18 oct) sustituye a la rodada de los Capis en los tres planes y `HORARIO` refleja la
  nueva disponibilidad.
- **Ida a Colomba (18 oct)**: nueva travesía de ~800 m de desnivel (`assets/plan.js`, con nota de preparación en `preparacion.js`).
- **Seguimiento automático de plan vs. realidad en el calendario** (`assets/modules/calendario.js`): los días pasados enlazan las actividades importadas desde Strava, marcan su actividad y comparan kilómetros de carrera y minutos de bici; un resumen muestra los últimos siete días con datos frente al plan activo. Se conserva el registro manual, que prevalece sobre los valores importados cuando se edita un día. El plan no se modifica automáticamente.
- **Puntuación por actividad planificada** (`assets/modules/calendario.js`, `assets/modules/dia.js`): carrera, bici y fuerza se evalúan por separado; cada componente suma un punto sólo si aparece al menos una actividad de ese deporte y alcanza el mínimo de volumen (80% de lo previsto; fuerza, 15 minutos). Los detalles muestran cuántas actividades reales se registraron, el calendario marca `cumplidas/previstas` y el resumen semanal añade el total global. Los minutos manuales sin deporte identificado no se atribuyen a bici ni a fuerza. Los km planeados y la carga proyectada ya no cuentan como carrera los valores de relleno de los días de descanso o de bici. Las actividades de otros deportes ya no pueden hacer pasar una sesión de fuerza ni una bici breve como cumplidas.
- **Selector de fecha en «Sesión del día»** (`assets/modules/dia.js`): además del último día con datos, ahora puedes
  revisar el análisis de cualquier día pasado con actividad. Los botones ◀ ▶ saltan al día anterior/siguiente con datos y una
  lista desplegable muestra todos los días (el más reciente marcado «último»). Usa el hook `montar` y `App.refrescar`
  para repintar sólo ese módulo; la elección vive en memoria (al recargar vuelve al último día). Sin dependencias nuevas.
- **Registro de comidas reorganizado** (`assets/modules/registro.js`, `assets/app.css`): el listado agrupa por
  día en bloques plegables (`<details>`), con el día más reciente abierto y el título en fecha larga (día de la
  semana + «7 de octubre de 2026» + nº de registros). Cada día muestra sus comidas en una rejilla de tarjetas
  compactas (dos por fila en pantalla ancha) con el tipo de comida como chip de color. Al tocar una foto se abre
  a tamaño completo en un `<dialog>` (lightbox nativo, se cierra tocando fuera); usa la imagen original de
  Cloudinary cuando existe. Reutiliza `U.acc`, `U.chip`, `U.note` y la rejilla `.cols`, sin dependencias nuevas.
- **Fotos del registro de comidas en Cloudinary** (`registro/api.php`, `assets/modules/registro.js`,
  `connector/comidas.mjs`). Si existe `mistrava-store/.env` con las claves de Cloudinary
  (`CLOUDINARY_CLOUD_NAME` / `API_KEY` / `API_SECRET`, ver `registro/store.env.example`), la subida se firma
  en el servidor —el secreto nunca llega al navegador— y la foto va a su CDN; se guardan `url` y `public_id`
  en el índice. El navegador muestra la imagen directo desde la URL de Cloudinary (con `f_auto,q_auto,c_limit`,
  sin descargar un blob con token por foto), al borrar se elimina también en Cloudinary y el conector baja la
  foto del CDN. Sin ese `.env` todo sigue igual que antes: las fotos caen en `mistrava-store/datos/`. Esto quita
  los límites de disco del hosting y descarga al servidor de servir imágenes.
- **Sección «Sesión del día»** (`assets/modules/dia.js`): analiza por separado cada actividad del último día con
  datos en Strava (hoy pueden ser varias: la de correr, la de la bici, la fuerza…). Por cada una muestra las
  métricas que tienen sentido según el deporte, clasifica la intensidad contra tus zonas reales (ritmo frente al
  VDOT y FC frente a la máxima), y en las carreras con parciales añade el **ritmo kilómetro a kilómetro** (gráfico
  con eje invertido coloreado por zona de FC), el **tiempo en cada zona de FC** y la tabla detallada. Arriba, un
  resumen del día y el **veredicto contra el plan activo** (Normal/Intermedio/Brutal). Aparece en el menú y en la
  barra inferior. El análisis histórico (año, running, bici…) sigue en sus módulos.

### Documentación
- **Documentación del seguimiento plan vs. Strava en el README**: sección detallada que explica el cruce automático con Strava, la puntuación por componentes (umbrales del 80% y 15 min), insignias de cumplimiento en el calendario y el cálculo del balance rodante de 7 días.
- **Despliegue en Hostinger con cron**, documentado con diagramas Mermaid en el README: topología de las tres
  carpetas (public_html + `mistrava-store` + `mistrava-cron`), la autenticación headless con Strava (autorizas
  una vez en local, el servidor sólo refresca por HTTPS) y el ciclo del cron (`git pull` → sync → build →
  `git push` → deploy).
- Nuevo **[CHEATSHEET.md](CHEATSHEET.md)** con los comandos de uso diario, el montaje del servidor paso a paso
  y la tabla de «si algo falla».
- `connector/actualizar.sh`: script de cron que refresca los datos desde el servidor y los publica por git.
- `.gitattributes` fuerza fin de línea LF en los `.sh` para que el shebang funcione en el servidor Linux.

## [0.10.1] — 2026-10-06

### Corregido
- **Persistencia del registro de comidas en el hosting.** El deploy de Hostinger borra todo el contenido de `public_html` en cada publicación, así que el token (`config.php`) y las fotos subidas (`datos/`) no sobrevivían por estar en `.gitignore` (ignorar un archivo no lo protege del borrado). `registro/api.php` ahora guarda el token y las fotos en un almacén **fuera de `public_html`**: usa `MISTRAVA_STORE` si está definida, o detecta sola una carpeta `mistrava-store` a la par de `public_html`, y cae a `__DIR__` en local. Sólo hay que crear esa carpeta con `config.php` una vez; sobrevive a los deploys.

## [0.10.0] — 2026-10-06

### Añadido
- **Entrenamiento híbrido (bici + correr el mismo día)** en los tres caminos del calendario, dosificado por nivel y fundado en ciencia del deporte: la bici suma volumen aeróbico sin impacto (hasta ~50 % del running es sustituible sin perder rendimiento), los dobles AM/PM reparten la carga (una sesión dura, otra suave, ≥4–6 h de separación) y los bricks bici→carrera entrenan la transición por especificidad.
  - **Estructurado:** un doble suave AM/PM a la semana (rodaje fácil + bici Z2) y un mini-brick bici→trote cada dos sábados.
  - **Intermedio:** un brick por semana (FTP o fondo + 3–4 km en seco al bajar) y uno o dos dobles AM/PM.
  - **Brutal:** dobles casi a diario (corre por la mañana, rueda y pega la fuerza por la noche) con bricks largos el fin de semana; la semana de la Guatemágica queda limpia.

### Cambiado
- El efecto de interferencia fuerza/resistencia guía el orden: en los planes suaves la fuerza se separa; donde se apila (brutal) se asume el coste.
- `assets/actividad.js`: la línea corta de cada día muestra los dos deportes en los días híbridos (p. ej. «5:40/km + Z2»). El motor ya renderizaba dos deportes por día; sólo faltaban los datos.

## [0.9.0] — 2026-10-06

### Añadido
- Detalle de la actividad por deporte: al tocar cualquier día del calendario (y en «Lo que te toca hoy») se abre la referencia de qué hacer —ritmo objetivo al correr calculado desde tus zonas, intensidad en la bici (RPE/zonas/FTP) y la rutina de fuerza en casa— reutilizada como componente (`assets/actividad.js`).
- Tercer camino **Ruta intermedia**, entre la estructurada y la brutal, con calidad de verdad y un día libre real. Los tres aparecen en el calendario, en «Lo que te toca hoy» y en la comparación de riesgo (ACWR).
- Seis tipos de sesión nuevos: HIIT (VO₂máx), Sprints, Trail duro, FTP en bici, Sprints en bici y Montaña dura, con color propio en la leyenda y referencia específica.
- Registro real por día: el plan ya no se edita; cada día muestra sus km e intensidad como referencia fija y un campo libre para anotar lo que hiciste de verdad (km, minutos, ritmo/intensidad y sensaciones), con el porcentaje de desvío plan vs realidad para ver dónde se está fallando.

### Cambiado
- El modal de día pasó de «editar la sesión» a «ver detalles + registrar lo real». El botón de exportación «Deshacer mis ediciones» ahora es «Borrar mi registro real».

## [0.8.1] — 2026-10-06

### Añadido
- Módulo Preparación: qué debe ocurrir 15, 10 y 5 días antes de cada evento del calendario (carrera, trail o bici), con matices por evento y la Guatemágica alineada al plan.

## [0.8.0] — 2026-10-06

### Añadido
- «Lo que te toca hoy» en el Resumen: sesión del día (modo normal o brutal), rutina de fuerza, metas de comida y comparación contra Strava de los últimos 7 días.
- Módulo Ciencia: lactato, ultradistancia, combustible en carrera, evaluación de tus suplementos y cómo mejorar tus comidas favoritas.
- Módulo Registro de comidas: foto y descripción hacia un endpoint PHP con token (`registro/api.php`); `connector/comidas.mjs` descarga el registro y arma el resumen semanal para evaluarlo con IA en local.

### Corregido
- Las clasificaciones de monotonía y ACWR devolvían objetos y siempre mostraban «fuera de rango».
- La FCmax estimada se acota con la fórmula de Tanaka (+10 lpm) cuando el percentil 98 observado la supera.
- Cuerpo 360: déficit del camino normal coherente (−300 hasta la carrera, −400 después).

## [0.7.1] — 2026-10-06

### Cambiado
- Las fotos del escaneo llevan además un desenfoque suave en toda la imagen (la mitad del de la cara).

## [0.7.0] — 2026-10-06

### Cambiado
- Los dos calendarios se recalculan desde hoy según tu horario real (entre semana desde las 18:00, sábado desde las 14:00, domingo desde las 05:00): sin MTB de 2 h de noche ni rutas largas que acaben a oscuras.
- Fuerza en casa en ambos caminos (A y B; el brutal suma C de boxeo), nunca antes de calidad ni durante la semana de la Guatemágica.

### Añadido
- Rutinas A, B y C con el equipo de casa en «Cuerpo 360».
- Se publican las fotos difuminadas y `body360.js` (los originales siguen fuera).

## [0.6.0] — 2026-10-06

### Añadido
- Módulo 6 «Cuerpo 360»: medidas y fotos de un escaneo, estimación de grasa, dos rutas de composición (normal y brutal), nutrición guatemalteca, sueño, estrés y fuerza.
- `connector/body360.py`: difumina la cara, borra EXIF/GPS y genera `body360.js`; las fotos y medidas no se versionan.

## [0.5.2] — 2026-10-06

### Añadido
- Licencia MIT y capturas (móvil y escritorio) en el README.

### Corregido
- Fondo del `body` heredado de la página original (`var(--bg)`) que dejaba fondo blanco con texto de tema oscuro; ahora usa las variables de Pico.

## [0.5.1] — 2026-10-06

### Añadido
- `ano2026_datos.min.json` se publica como ejemplo de referencia (decisión del autor: los datos ya son públicos en Strava).

### Cambiado
- `.gitignore` sigue excluyendo credenciales, el crudo con trazados GPS y las copias de seguridad.

## [0.5.0] — 2026-10-05

### Añadido
- Análisis por frecuencia cardiaca en el módulo de running: reparto por zonas (Z1 < 77 % · Z2 < 87 % · Z3 de la FCmáx),
  eficiencia aeróbica mensual y deriva cardiaca de las salidas largas.
- El conector guarda FC, cadencia, potencia, kJ y parciales por kilómetro de cada carrera.
- `build.mjs` conserva una copia del JSON anterior antes de sobrescribirlo.

### Cambiado
- `sync.mjs` se detiene con un mensaje claro cuando se agota el cupo diario de Strava, en lugar de reintentar sin fin.
  Los 429 de 15 minutos siguen esperándose, con un máximo de 12 intentos.
- Puerto por defecto del callback de OAuth: `8765` (el `8080` suele estar ocupado).

### Corregido
- Se detecta el error `EADDRINUSE` en `auth.mjs` con instrucciones, en vez de volcar el stack.

## [0.4.0] — Conector de Strava
- OAuth local de un solo uso, descarga incremental, generación del JSON, servidor estático y despliegue a Google Cloud Storage.
- Detección de actividades con datos inconsistentes (duplicados manuales, tiempos corruptos, GPS erróneo).
- `serve.mjs` nunca sirve `.env`, `.tokens.json` ni `data/raw/`.

## [0.3.0] — Proyecciones, calendario, sueños y recursos
- Módulo 2: proyecciones a corto, mediano y largo plazo.
- Módulo 3: dos planes (estructurado y «brutal») con las seis carreras de octubre y noviembre, edición por día,
  exportación `.ics` con plegado RFC 5545 y enlaces a Google Calendar.
- Módulo 4: sueños con hoja de ruta. Módulo 5: nutrición, recuperación y referencias verificadas.

## [0.2.0] — Análisis profundo
- Carga, monotonía (Foster), ACWR (EWMA), recuperaciones, resumen del año, hábitos, running (VDOT de Daniels) y bici (VAM).

## [0.1.0] — Base
- Página dirigida por datos, mobile-first, sobre Pico.css. Motor de métricas, gráficas SVG sin dependencias.
