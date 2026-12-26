# Tu coach en cada actividad (v0.56.0; día completo v0.58.0)

Cada actividad de **Sesión del día** (`#dia`, selector de fecha = todo el histórico,
620+ actividades) lleva una sección de coaching generada en el navegador por
`assets/coaching.js`. Nada está escrito a mano por actividad: sale de los datos de
la actividad (distancia, tiempo en movimiento y total, ritmo, FC media/máxima,
cadencia, desnivel, esfuerzo relativo, splits por kilómetro) cruzados con el plan
escrito de ese día si existe.

## Qué muestra

1. **Veredicto** — una frase.
2. **El plan** — tipo de sesión y texto tal cual de la agenda (`ajuste.js` sobre los
   planes de `plan.js`, vía `App.calExport.dias`). Si ese día no hay plan escrito
   (histórico anterior al bloque), lo dice honestamente y el análisis sale de las
   zonas, los splits y el marco.
3. **Lo que salió bien / Lo que salió mal** — puntos concretos con números:
   volumen frente a lo previsto, techo fácil 6:30/km, techo sub-umbral 5:20/km
   (o el techo escrito en la sesión), mejor kilómetro frente a la zona pedida,
   progresión o caída entre mitades (se omite si el calentamiento/pausas de los
   primeros km distorsionan las mitades), pausas acumuladas (total − movimiento),
   cadencia, zona de FC, hora de salida frente a la pedida, carga del día anterior,
   racha. Bici, fuerza y otros deportes tienen reglas propias (sin techos de ritmo
   de carrera; pico GPS irreal en bici; dosis de fuerza ≥ 12 min).
4. **Qué mejorar** — 2–4 cues atados a los hallazgos, no relleno genérico. Si no
   hay nada que reprochar, dice qué consolidar.
5. **Si lo hubieras seguido al pie de la letra** — tabla El plan / Lo que hiciste /
   Al pie de la letra (estimado): distancia, tiempo en movimiento, ritmo o
   intensidad y esfuerzo esperado, más la estructura por bloques (calentamiento,
   series a ritmo objetivo con recuperaciones al trote, vuelta a la calma) con
   minutos y km estimados por bloque. El texto libre del plan se parsea con regex
   (`3 × 6 min a 5:15–5:25/km con 2 min de trote`, `techo 5:10/km`, hora de
   salida…) y, si no hay estructura parseable, se cae a la dosis del día a los
   ritmos del marco. Todo lo estimado va etiquetado como estimación.

## Semáforo de autorregulación (v0.57.0)

En Hoy, Emilio marca cada mañana su color (verde/amarillo/rojo, guardado por fecha en
las preferencias del navegador) y la guía del día sale del tipo de sesión escrita: menú
extra si verde, plan tal cual si amarillo, mínimo/Z1 de la racha si rojo médico. Reglas
completas en `docs/framework.md` §11. El coaching cita el color cuando existe (verde con
techo roto = extra no ganado); sin marca, la generación no cambia.

## Reglas que respeta (docs/framework.md)

- Techo fácil **6:30/km** (nunca objetivo; fácil de verdad 6:45–7:30/km),
  techo de largo 6:40/km, techo sub-umbral **5:20/km** sin permiso de 5:15.
- Precio proporcional (v0.64.0): minutos sobre el plan + minutos bajo el techo
  ponderados por brecha de intensidad, × cercanía a la próxima bloqueada.
  Suelo de irrelevancia: desviación leve se anota y no se cobra (caso 25 dic:
  5,0 km a 5:47/km vs 4 km, firma a 96 h, fuerza K faltante = leve, fuerza
  pendiente principal). Una sola mención de precio; intención sólo con input
  Elegido/Deriva o copy neutro; tabla contrafactual sólo con delta >15 % de
  tiempo; patrón separado del episodio; 6:30/km es techo de recuperación, no
  la E fisiológica de Daniels.
- Calidad: primera repetición la más lenta, series parejas, recuperaciones al
  trote nunca parado; si la segunda repetición sale más lenta al mismo esfuerzo,
  la sesión se acaba.
- Sin objetivo de cadencia 180: sólo se señala cadencia baja (< 168 ppm) con
  rectas suaves como cue.
- Si un dato no existe (sin FC, sin splits, sin plan), ese punto se omite: no se
  inventan métricas. Las actividades con datos inconsistentes reciben coaching
  de «registro roto», no un juicio de entrenamiento.

## Avatar y voz

- Dos coaches con avatar SVG en línea (sin imágenes externas): **Coach Martín**
  y **Coach Lucía**, en la paleta del sitio, con parpadeo y balanceo suaves y
  estado «hablando» (aro + boca) mientras suena la voz. Respeta
  `prefers-reduced-motion`. La elección se guarda en `localStorage`
  (preferencia `coach`, junto al resto de preferencias del sitio).
- Voz con la **Web Speech API** (`speechSynthesis`) del navegador: perfiles
  «voz masculina» / «voz femenina» que eligen la mejor voz en español instalada
  (heurística por nombre: Lucía/Paulina/Helena/Sabina… frente a
  Jorge/Diego/Pablo/Raúl…, con preferencia por voces naturales/neural), ajuste
  de tono por perfil, velocidad 0,9×/1×/1,1× persistente, reproducir / pausa /
  detener, lectura por secciones con resaltado sincronizado y texto normalizado
  para voz («5:15/km» → «cinco quince por kilómetro», km → kilómetros, etc.).
  Si no hay voz en español instalada, se usa la del navegador y se avisa; si el
  navegador no tiene síntesis de voz, queda el texto.
- **No es Supertonic.** Emilio pidió voces «como las supertonic hfc male/female»;
  un sitio estático no debe cargar un modelo neural pesado en este batch. Ruta de
  mejora futura, en orden de coste: (1) Supertonic/Supertone ONNX en el navegador
  (WebGPU/WASM, modelo cacheado tras la primera descarga, voces hfc masculina y
  femenina reales); (2) audio pregenerado en el servidor para las sesiones
  recientes y Web Speech para el histórico; (3) seguir con Web Speech si las
  voces del dispositivo convencen. La interfaz ya está preparada: perfiles con
  nombre, resaltado por sección y estado «hablando» no cambiarían.


## El día completo (v0.58.0)

Antes de juzgar una actividad, el coach reúne **todas** las del día por categoría
(correr, caminar, bici, fuerza, nado, otros), ordenadas por hora, con totales de
tiempo, distancia por categoría y esfuerzo relativo sumado (etiquetado parcial si
alguna actividad no lo trae). Cada pieza recibe un rol: **principal** (cumple el
tipo escrito), **parte** de la principal (doble carrera/bici: se suma, no compite),
**componente** escrito (fuerza/bici/caminata del plan), **apoyo** suave,
**desplazamiento** (caminata lenta, de almuerzo o aeropuerto: vida diaria, no
sesión fallida) o **carga adicional dura**. El plan se juzga una vez a nivel de
día —incluidos rangos escritos como «2–3 km»— y todas las tarjetas comparten el
mismo veredicto de día; cada una añade sólo lo propio. Interacciones con orden:
carga dura antes de la calidad o después de ella se señala (con sobregasto si toca);
lo suave extra es descarga, nunca sobregasto; sin FC se declara y no se inventa.
Ejemplo 18 dic 2026: racha 2,33 km (principal, viaje) + Lunch Walk + Afternoon
Walk de aeropuerto = «día bien compuesto», no tres juicios sueltos. Tests con
mocks: `node tests/coaching-dia.test.mjs` (16 casos, sin tocar datos reales).


## Framework A (v0.59.0)
Calidad bloqueada (v0.63.0): registro con fecha/dosis/techo obligatorio, semáforo sólo informa, rojo sólo médico estrecho cancela sin reprogramar. Fichas sólo para aventura/extras flexibles. Firma se puntúa por repetibilidad, sin lactato inventado, sin rep extra.


## Relato humano v0.61.0
Historia/Lectura/Precio/Siguiente ruta en prosa; selección no acumulación; sin Z1 sin umbrales, sin vatios estimados como veredicto, sin dosis por minutos, sin carbos genéricos sin registro. Aventura se cierra con precio en fichas, firma protegida, prueba 48 h y pregunta humana.

Audio v0.62: pregenerado solo Dec20 aventura; demás días TTS navegador. No afirmar voz humana.


## Framework v2 (v0.64.0)
La racha sigue tras el hito 365 (5 ene 2027); recuperación con días mínimo/Z1 y
descarga cada 4ª semana. Horas semanales como métrica titular en Hoy, Mañana,
calendario, Metas y feed (`horasSemana`, `protagonista`, `desnivelSemana`,
`fuerzaPM`/`fuerzaB`). Fuerza A martes PM consolidada + B corta viernes.
Firma/cuestas/test/largo con criterio propio y veredicto unificado en coach,
calendario y Hoy (parcial = parcial; caminata de racha cuenta).
