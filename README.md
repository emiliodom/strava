# Análisis 2026 · Emilio

Página de análisis de entrenamiento y planificación, alimentada por tus propios datos de Strava.
Todo el cálculo ocurre en el navegador; el conector sólo descarga y transforma.

## Capturas

<p align="center"><img src="docs/movil-oscuro.png" alt="Vista móvil" width="320"> <img src="docs/escritorio-oscuro.png" alt="Vista de escritorio" width="560"></p>

```mermaid
flowchart LR
  S[Strava API] -->|connector/sync.mjs| R[data/raw/*.json]
  R -->|connector/build.mjs| J[datos.min.json]
  J -->|fetch| P[index.html en el navegador]
```

> **Versión 0.57.0** · ver [CHANGELOG.md](CHANGELOG.md) · comandos rápidos en [CHEATSHEET.md](CHEATSHEET.md)

## Los datos son públicos a propósito

`datos.min.json` está en el repositorio como **ejemplo real** de un análisis de ciencia del deporte aplicado
a Strava: es el resultado de `connector/build.mjs` con las actividades de 2026 de su autor, y toda esa información
ya es visible en su perfil de Strava. Puedes abrir la página y verla funcionando sin configurar nada.

Para analizar **tus** datos, sigue los pasos de abajo: el conector genera tu propio JSON y lo sobrescribe.
Nunca se publican las credenciales (`connector/.env`, `.tokens.json`) ni el crudo de la API (`data/raw/`, que incluye trazados GPS).

## Qué mide

| Módulo | Contenido |
|---|---|
| Resumen y año | Totales, horas por deporte, hábitos, composición semanal y **«Lo que te toca hoy»** (la sesión del día con su detalle por deporte y comparación contra Strava) |
| Sesión del día | Desglose del **último día con datos** —o de **cualquier día del histórico** con el selector de fecha (◀ ▶ y lista desplegable)—, actividad por actividad: métricas por deporte, intensidad clasificada contra tus zonas (ritmo/FC), **ritmo y FC kilómetro a kilómetro** en las carreras, tiempo en cada zona de FC y veredicto contra el plan activo y **sección de coaching en cada actividad** (plan, lo bien/lo mal, qué mejorar y la versión al pie de la letra, con avatar y voz; ver [docs/coaching.md](docs/coaching.md)) |
| Carga | Carga diaria, monotonía de Foster, ACWR (EWMA), recuperaciones |
| Running | VDOT de Daniels, ritmos de entrenamiento, metas, zonas por frecuencia cardiaca, eficiencia aeróbica y deriva |
| Bici | VAM, desnivel, MTB frente a ruta |
| Proyecciones | Corto, mediano y largo plazo |
| Pre Race Day | Análisis reciente (14 días) y guías de víspera/race day para MTB, 5K y 10K (ejercicios, notas mentales y checklist) |
| Calendario | **Tres volúmenes flexibles** (normal, intermedio y alto; la calidad bloqueada 21 dic–14 mar es idéntica en los tres) de octubre 2026 a mayo 2027 (Medio Maratón de Cobán), dividido en **pestañas por mes** con su bloque de **análisis del mes completado**, y **entrenamiento híbrido** (bici + correr el mismo día): dobles AM/PM y bricks bici→carrera dosificados por nivel. Las actividades de Strava marcan automáticamente los días pasados y puntúan cada componente del plan por separado (carrera, bici, fuerza), además de mostrar un total global y los últimos 7 días frente al plan. Cada día abre el **detalle por deporte** y permite añadir notas o ajustar el registro. Cada día muestra **iconos** de lo que toca y, en los días pasados, un **anillo de cumplimiento**; hay tres diseños (cuadrícula, compacta, agenda) e interruptores para elegir qué datos ver. Exportable a `.ics` |
| Sueños | Maratón, 2.000 m D+, 150–200 km, mini Ironman |
| Cuerpo 360 | Escáner corporal: medidas, % de grasa estimado y rutas de composición (ver abajo) |
| Ciencia | Lactato, ultradistancia, combustible en carrera, suplementos y comidas favoritas |
| Calidad e intensidad | Niveles de 1/2/3 sesiones de calidad por semana, qué es calidad en bici, carrera y pesas, subidas/altitud y los estudios detrás; conteo real de cada plan |
| Entrenos (`#entrenos` · `#pdfs`) | **Buscador de entrenos** del calendario (texto, nivel, deportes combinables, bloque, mes y tipo; modal limpio sin saturar) + **Exportar PDF** por línea de tiempo: día, semana, mes, bloque, nivel (con comparativa) y objetivo (por evento o tema), con vista previa y CLI `connector/pdf-entrenos.mjs` |
| Ejercicios (`#ejercicios`) | Catálogo completo de los **35 ejercicios** del plan por grupo muscular (20 con GIF 3D interactivo + `#ejDlg`, 15 en SVG), con ciencia biomecánica/fisiológica (16 referencias DOI), alternativa **sin pesas** y **3 niveles** (`N1`–`N3`) |
| V-taper | Trabajo diario de dorsales y hombros (rutinas V/W/L de 5–14 min, sin cargar el pie), semana con casillas, medidas (cintura, pecho, hombros, brazo, peso), índice V = hombros ÷ cintura y copia JSON |
| Preparación | Qué hacer 15, 10 y 5 días antes de cada evento del calendario |
| Espalda y equilibrio | Dolor lumbar al subir, calambres y pérdida de equilibrio: causas, prevención, señales de alarma y dos rutinas (12 y 10 min) que también están en el calendario |
| Orden correr/bici | Botón en el calendario que voltea el orden propuesto en los días con correr y bici (bici primero si la bici es lo principal; correr primero en el resto) |
| Registro | Registro de comidas con foto hacia un endpoint PHP (ver abajo) |
| Recursos | Nutrición, recuperación y lecturas con enlaces verificados |

La FC sólo existe en las actividades donde el dispositivo la registró; la página indica la cobertura real.
Si conoces tu FC máxima, ponla en **Perfil**: las zonas se recalculan.

## Páginas, PDF y contraste

La página **Metas** abre con «Temporada 2027» (`temporada.js`, módulo 30): todos los eventos de 2027 de `EVENTOS` con fecha estimada por la edición 2026, eventos por mes y deporte, choques del mismo día, la decisión del primer 50K (UTG Antigua 21 nov o UTAM 24 oct) con pruebas de «listo», el Reto Cantel como referencia y la velocidad de 2026 frente al desnivel en los eventos de bici que se repiten.

**Clima** (`connector/clima.mjs`, `npm run clima`; lo corre `actualizar.sh` tras el sync): APIs gratuitas y sin clave. Open-Meteo (reanálisis ERA5 para el pasado, modelos para los últimos 10 días y el pronóstico de 7 días) y, en Charlotte, observaciones medidas de la estación NWS KCLT (últimos ~7 días). Escribe `data/clima.json` con el clima de cada actividad (lugar por fechas de viaje y por nombre: Cobán, Cantel, Antigua…) y el pronóstico del lugar actual. La web (`assets/clima.js`) lo muestra en el hero (mañana, mediodía y la regla del frío para la bici: sensación térmica a 25 km/h > −5 °C) y en la pestaña «Análisis» de cada día del calendario.

La página Hoy incluye la bitácora «Los últimos 15 días» (textos en `assets/notas.js`). En Rendimiento, la pestaña «Tus 5K» (`#cincok`, módulo `cincok.js`) calcula en vivo la progresión de todos los 5K del año (mejor marca acumulada y referencia sub-23), compara kilómetro a kilómetro tus dos mejores 5K y, para el Parkrun del 5 dic 2026, desglosa los segundos perdidos (bici previa, salida, chaleco, humedad), el potencial fresco estimado, el trabajo en bici de Charlotte, la lectura «sin excusas», el plan del próximo Parkrun y qué hacer con las piernas cargadas. La página se organiza en once **páginas** (Hoy · Calendario · Entrenos · Rendimiento · Ruta Candelaria · Guía de resistencia · Metas · Cuerpo y ciencia · Comida · Horarios · Registro); cada una agrupa módulos afines y tiene su URL (`#calendario`, `#rendimiento`…). «Horarios» (`#horarios`, módulo `zonas.js`) muestra la hora de Guatemala, Charlotte y West Jordan (Utah), un convertidor y las etapas del viaje con el trabajo (8:00–17:00 de Utah) en hora local. «Ruta Candelaria» (`#ruta`, módulo `candelaria.js`) separa cada pasada por la vuelta de ≈24 km/500 m por temporada (seca nov–abr, lluvias may–oct) y por la carga de bici de los 7 días previos, y explica con 12 estudios verificados cómo volver a los 20 km/h; las pasadas de 2024–2025 están fijas en `HISTORICO` (tomadas de Strava). «Guía de resistencia» (`#resistencia`, módulos `guia.js`, `sesiones.js`, `barra.js`, `salsa.js`, `charlotte.js`, `barrancas.js`, `volver.js`, `ultra.js` y `leccion.js`) tiene once pestañas: qué crea a un atleta de ultradistancia (durabilidad, calidad frente a cantidad), si la fuerza de piernas garantiza resultados (estudios frente a consejos de la comunidad), trampas que parecen buenas, un catálogo de sesiones con días y semanas tipo por etapa, «Barra» (`barra.js`: de cero a 10 dominadas estrictas por niveles y estimador de fecha), «Bici o correr» (`salsa.js`: niveles y calculadora de FTP en subida sin potenciómetro), «Charlotte» (`charlotte.js`: 49 días con frío y sin pesas, calentamiento en casa, ajuste por frío y pruebas de referencia), «Barrancas» (`barrancas.js`: guía de montaña del Reto Las Barrancas — ya no es objetivo ni evento del plan, decisión del 16 dic 2026; queda como referencia de torque/altura), «Volver» (`volver.js`: cómo volvió Alain Robert de dos comas y un 66 % de incapacidad al máximo nivel, según su autobiografía, con cómo entrenaba, su mentalidad, lo que dice la ciencia de cada lección, lo que no hay que copiar, una hoja de ruta de 12 compromisos y su aplicación al isquiotibial, la rodilla y Barrancas; 13 referencias verificadas en Crossref; dossier completo en `docs/alain-robert.md`), «Ultra» (`ultra.js`: Challenge Cobán km a km, escalera 21K → trail → 50K → 42K → 100K y claves del trail), y «Tu 2026» (`leccion.js`: lecciones, gráficas del año, decisiones para 2027 y pronósticos en vivo); 28 referencias comprobadas por DOI y PubMed.

```bash
node connector/pdf.mjs [salida.pdf]   # informe completo en PDF (A4, tema claro, calendario apaisado)
node connector/contraste.mjs          # auditoría WCAG AA de texto y gráficos, claro y oscuro (código 1 si falla)
```

Ambos usan Chrome sin interfaz (variable `CHROME` si no está en la ruta habitual). El botón «PDF» de la cabecera hace lo mismo desde el navegador.
Al publicar una versión nueva, cambia `?v=…` de los `<script>`/`<link>` de `index.html` para que ningún navegador mezcle módulos viejos y nuevos.

## Pausa por lesión

`assets/ajuste.js` define `PAUSA` (`activa`, `desde`, `hasta`, `motivo`). Mientras esté activa, los días desde `desde` llevan `d.pausa = 1`: la portada y el calendario se ven en gris, no exigen nada, no cuentan para la carga proyectada y la comida va sin déficit. **No se borra nada del plan**: para reanudar basta `activa: false` (o fijar `hasta`). Tras la pausa del 21 oct, `RETORNO` (22 oct–4 nov) sobrescribe esos días en los tres planes: bici como base, racha caminando, pesas sin cargar el pie (rutina U) y boxeo sin desplazamiento (rutina G).

## Agenda real, viaje y zonas horarias

`assets/ajuste.js` aplica, después de `RETORNO`, estas capas iguales en los tres planes:

| Constante | Qué hace | Cómo cambiarla |
|---|---|---|
| `AGENDA` | Filas fijas `[tipo, km, min bici, sesión, recordatorio, -, natación]` del 7 al 26 nov (eventos de noviembre, viaje del 24–25 nov, Thanksgiving) y del 13–14 ene. Los días con evento no se tocan. | Edita o añade filas por fecha. |
| `RUTINA_ENE` | Semana tipo desde el 15 ene (rutina del colegio): correr 5:00–6:00, bici a las 18:30, respaldo 7:00–9:00. Del 9 feb al 29 may manda el bloque `MEDIO_SEM` (Medio Maratón de Cobán, 30 may). El plan llega hasta `FIN_PLAN` (31 may). Natación desactivada en Charlotte/enero y reactivada desde febrero. | Cambia la plantilla lunes…domingo. |
| `SIN_PESAS` | En Charlotte, fuerza A/B/U → K (peso corporal) y C/G → O (boxeo de sombra). | `false` si consigues pesas. |
| `UTAH` | Viaje tentativo a West Jordan (19–20 dic). Sin confirmar sólo avisa. | `confirmado: true` → milla mínima y hora de Utah esos días. |
| `ZONAS`, `TRABAJO_UT` | Zonas IANA y horario de trabajo (8–17 de Utah). `horarioDe` calcula con `Intl` las fases verano · invierno · charlotte · utah · colegio. | Cambia `TRABAJO_UT` si cambia tu jornada. |

## Versionado

[SemVer](https://semver.org/lang/es/) con una etiqueta `vX.Y.Z` por hito. Mientras sea `0.x`, el esquema del JSON
puede cambiar entre versiones menores; el `CHANGELOG.md` lo indica.

## Puesta en marcha (una sola vez)

Necesitas **Node 20 o superior**. No hay dependencias que instalar.

### 1. Crear tu aplicación de Strava

En <https://www.strava.com/settings/api> crea "My API Application":

| Campo | Valor |
|---|---|
| Category | Data Importer |
| Website | `http://localhost:8000` |
| **Authorization Callback Domain** | **`localhost`** (exactamente eso, sin `http://` ni puerto) |

Apunta el **Client ID** y el **Client Secret**.

### 2. Configurar el conector

```bash
cp connector/.env.example connector/.env
# edita connector/.env y pega STRAVA_CLIENT_ID y STRAVA_CLIENT_SECRET
```

`connector/.env` y `connector/.tokens.json` están en `.gitignore`. **No los subas a ningún sitio.**

### 3. Autorizar

```bash
node connector/auth.mjs
```

Se abre el navegador, aceptas y la terminal confirma la conexión. Concede **"Ver todas tus actividades,
incluidas las privadas"**: sin ese permiso faltarán entrenamientos.

### 4. Descargar y generar

```bash
node connector/sync.mjs          # descarga incremental (la 1.ª vez tarda; después, segundos)
node connector/build.mjs --js    # genera datos.min.json, datos.js y datos.json (copia indentada, sólo local)
```

### 5. Ver la página

```bash
node connector/serve.mjs
```

Imprime una dirección `http://localhost:8000` y otra de tu red local para abrirla **en el móvil**
(la página está diseñada para pantalla pequeña primero).

Si prefieres abrir `index.html` con doble clic, funciona siempre que hayas generado `datos.js`
con `build.mjs --js`: el navegador bloquea `fetch` sobre `file://`, y `datos.js` esquiva esa limitación.

**V-taper: dónde se guardan lo hecho y las medidas.** La página (módulo V-taper) lo guarda en un archivo, además de en el navegador:
con `serve.mjs`, en `data/vtaper.json` (se versiona: haz commit); en el servidor PHP, en `mistrava-store/datos/vtaper.json`
(sobrevive a los deploys; hace falta poner el token en la página Registro). Sin ninguna de las dos, queda sólo en el navegador y
se usa «Exportar copia». Al abrir el módulo se lee el archivo y se reconcilia con el navegador (gana lo más reciente, o la unión
si el navegador no tenía marca de tiempo). Ojo: `data/vtaper.json` es público en la web desplegada.

## Uso diario

```bash
node connector/sync.mjs && node connector/build.mjs --js
```

o, desde `connector/`, `npm run actualizar`.

## Publicar en Google Cloud Storage

```bash
# una sola vez
gcloud auth login
gcloud config set project TU-PROYECTO
gcloud storage buckets create gs://TU-BUCKET --location=us-central1 --uniform-bucket-level-access
gcloud storage buckets add-iam-policy-binding gs://TU-BUCKET --member=allUsers --role=roles/storage.objectViewer
gcloud storage buckets update gs://TU-BUCKET --web-main-page-suffix=index.html --web-error-page=index.html

# y luego, cada vez
# (pon GCS_BUCKET=TU-BUCKET en connector/.env)
node connector/deploy.mjs --simular   # enseña los comandos sin ejecutarlos
node connector/deploy.mjs
```

Sube sólo `index.html`, `datos.min.json` y `assets/`. Nunca `.env`, `.tokens.json` ni `data/raw/`.

> **Ojo con publicarlo**: el bucket queda accesible para cualquiera que tenga el enlace. Son tus datos de
> entrenamiento, con fechas y lugares. Si no quieres eso, quédate con `serve.mjs` en tu red local.

## Despliegue en Hostinger (producción con cron)

El sitio se publica en un hosting compartido de Hostinger conectado a GitHub: cada `push` a `main`
**borra y recrea todo `public_html`** con el contenido del repo. Eso obliga a separar tres cosas, porque
lo que se escribe en el servidor no puede vivir dentro de `public_html` (se borraría en cada publicación).

### Topología: qué vive dónde

Todo cuelga de `~/domains/<tu-sitio>.hostingersite.com/`:

```mermaid
flowchart TB
  subgraph srv["Hostinger · domains/&lt;sitio&gt;.hostingersite.com/"]
    PH["public_html/<br/>el sitio que sirve el dominio<br/><b>el deploy la BORRA y recrea</b>"]
    STORE["mistrava-store/<br/>config.php + .env (Cloudinary)<br/>(persistente)"]
    CRON["mistrava-cron/<br/>clon del repo + .env + .tokens.json<br/>(persistente)"]
  end
  CRON -->|git push| GH[(GitHub<br/>emiliodom/strava)]
  GH -->|deploy automático| PH
  PH <-. "api.php sube por el árbol<br/>y lee/escribe aquí" .-> STORE
```

- **`public_html/`** — sólo lo que el navegador descarga. `datos.min.json` está versionado en el
  repo, así que llega aquí con cada deploy (queda junto a `index.html` y el `fetch` relativo lo encuentra).
  Que el wipe lo borre da igual: el deploy lo repone al instante.
- **`mistrava-store/`** (hermana de `public_html`) — el token (`config.php`) y, opcionalmente, las claves de
  Cloudinary (`.env`, ver `registro/store.env.example`). `registro/api.php` sube por el árbol hasta encontrar
  `public_html` y usa esta carpeta hermana, así que sobrevive a los deploys. Con Cloudinary las fotos del
  registro se guardan en su CDN (el navegador las pide directo por URL, sin pasar por el servidor); sin
  Cloudinary caen en `mistrava-store/datos/` como hasta ahora.
- **`mistrava-cron/`** (hermana de `public_html`) — un clon del repo que hace de "fábrica": aquí viven los
  secretos de Strava (`.env`, `.tokens.json`) y desde aquí corre el cron. **El dominio nunca mira esta
  carpeta**; sólo empuja datos a GitHub.

### Autenticación con Strava sin navegador (headless)

OAuth tiene un paso interactivo (navegador) y uno automático (sólo HTTP). El servidor sólo necesita el
automático:

```mermaid
sequenceDiagram
  participant Yo as Tu PC (navegador)
  participant St as Strava
  participant Sv as Servidor (cron)
  Note over Yo,St: UNA sola vez, en tu PC
  Yo->>St: npm run auth → autorizas en el navegador (callback localhost:8765)
  St-->>Yo: refresh_token guardado en .tokens.json
  Yo->>Sv: scp .env + .tokens.json al clon
  Note over Sv,St: Cada sync, sin navegador
  Sv->>St: POST /oauth/token con el refresh_token
  St-->>Sv: access_token nuevo (y refresh_token nuevo)
  Sv->>St: GET /athlete/activities
```

El `refresh_token` de Strava no caduca mientras no revoques el acceso, y `sync.mjs` nunca toca `localhost`:
por eso el servidor no necesita navegador. Como Strava devuelve un `refresh_token` nuevo en cada refresco y
el connector lo reescribe, el `.tokens.json` **debe** vivir en el clon persistente (no en `public_html`).

### El ciclo del cron

```mermaid
flowchart LR
  C([Cron 08:00 / 20:00]) --> PULL[git pull]
  PULL --> SYNC[sync.mjs<br/>baja Strava]
  SYNC --> BUILD[build.mjs --js<br/>regenera el JSON]
  BUILD --> DIFF{¿cambió<br/>el JSON?}
  DIFF -->|no| END([fin, sin publicar])
  DIFF -->|sí| PUSH[git commit + push]
  PUSH --> DEP[deploy de Hostinger]
  DEP --> LIVE[public_html al día]
```

El script es [`connector/actualizar.sh`](connector/actualizar.sh). La primera corrida tarda ~40-45 min
(baja el detalle de todas las carreras, con el límite de 100 peticiones/15 min de Strava); las siguientes
son incrementales y tardan segundos.

> **Los pasos exactos de montaje y los comandos están en [CHEATSHEET.md](CHEATSHEET.md).**

## Exportar el calendario a Google Calendar

Dentro del módulo **Calendario** tienes dos salidas, para el volumen flexible que tengas activo (normal, intermedio o alto; la calidad bloqueada no cambia):

- **Descargar .ics** — el archivo que importas en Google Calendar (*Configuración → Importar y exportar*),
  en Apple Calendar o en Outlook. Crea los ~133 días del bloque (oct 2026–feb 2027) como eventos de todo el día.
- **Añadir a Google Calendar** — un enlace por día, por si sólo quieres meter las carreras.

## Calendario y seguimiento frente al plan (Strava)

El calendario analiza continuamente el cumplimiento de tu entrenamiento cruzando lo programado con lo registrado en Strava:

- **Tres caminos personalizables**: Estructurado, Intermedio y Brutal, ajustados a tus competencias y con soporte de **entrenamiento híbrido** (carrera + bici el mismo día, dobles AM/PM y bricks).
- **Cruce automático con Strava**: Los días pasados detectan automáticamente tus actividades registradas en Strava (carrera, ciclismo, fuerza u otros entrenamientos) sin necesidad de captura manual. Si añades notas o ajustas un día manualmente, tu registro prevalece sobre los valores automáticos.
- **Puntuación rigurosa por componente**:
  - Cada sesión planificada se descompone en sus disciplinas previstas: carrera (km), ciclismo (minutos) y fuerza (rutinas A/B/C).
  - Cada componente exige un umbral mínimo de volumen (≥75 % del volumen previsto, ≥70 % si hubo intensidad o desnivel, ≥60 % en eventos, o el 90 % del mínimo cuando hay rango como `45–60 min`; mínimo 12 minutos en fuerza) para considerarse cumplido (`✓`).
  - Actividades incompletas o de duración residual (por ejemplo, 1–3 minutos de rodaje suave o transferencias breves) se clasifican como parciales (`≈`) y no inflan el puntaje de cumplimiento.
  - La ausencia de actividad en el deporte programado se clasifica como no realizada (`✗`).
  - Los deportes distintos no se intercambian: una actividad de bici no convalida una sesión de fuerza o carrera.
- **Insignias y estado visual diario**: Cada celda del calendario muestra una insignia compacta con el recuento de componentes cumplidos frente a los previstos (`cumplidas/previstas`, ej. `2/2` o `1/2`), con bordes codificados por color (verde para día completo, ámbar para parcial, rojo para día no realizado).
- **Balance rodante de los últimos 7 días**: Una tarjeta resumen compara los km de carrera y minutos de bici acumulados en la última semana frente al plan activo, calculando una **puntuación global** (`X/Y cumplidas` y porcentaje de adherencia real).
- **Consistencia en carga y descanso**: Los días de descanso o eventos en bicicleta con distancias nominales no distorsionan el volumen de carrera planificado ni inflan falsamente la carga proyectada (ACWR).

**Calidad en el calendario (v0.50):** cada día de calidad lleva una píldora con rayo y su tipo (Umbral, Intervalos, Cuestas, Sprints, Umbral bici, Montaña) más una franja superior; las pruebas de referencia llevan «Prueba» en contorno. La columna semanal cuenta «⚡ n calidades» con el mismo criterio (`calidadDe` en `calendario.js`). En el detalle del día, «El plan del día» muestra la sesión real por momentos (`App.ui.pasos`) antes de la referencia genérica por deporte; los análisis largos usan `App.ui.prosa` (entradilla, párrafos cortos, rótulos y cifras destacadas).

## Reorganizar el plan cuando no se hizo una sesión

En el hero de la portada y en el detalle de cada día del calendario hay un botón **«No la hice · reorganizar»**. Al usarlo, `assets/replan.js` reacomoda los días siguientes con reglas fijas (sin IA, sin red):

1. Las competencias y los descansos no se reprograman.
2. Si Strava ya trae algo ese día, sólo se reprograma lo que faltó (plan − real).
3. **Sesión dura** (Q, H, S, T, F, V, M, L): pasa entera al primer día suave (E/R/D) de los próximos 4 que no deje dos días duros seguidos y no caiga a ≤2 días de una competencia A/B (≤1 de cualquier otra). Sin hueco seguro, baja a volumen fácil al 70 %.
4. **Volumen fácil** (km de carrera y minutos de bici): se reparte en los próximos 4 días con tope de +25 % por día (máx. +2 km, +20 min). Lo que no cabe se descarta; no se «cobra» el atraso de golpe.
5. **Fuerza**: pasa al primer día suave sin fuerza; si no hay, se descarta.

Todo queda en una bitácora (modal «Plan reorganizado» en el hero y panel en el calendario) y se puede deshacer día por día o con «Restablecer plan original». Los días saltados se guardan sólo en el navegador (`calSaltos`). `App.calExport.dias(plan)` ya devuelve el plan reorganizado, así que todos los módulos lo usan.

## Diseño

Móvil primero, sin dependencias nuevas (ni fuentes ni librerías de UI): todo vive en `assets/app.css` sobre Pico.

**Paleta (psicología del color para apps de ejercicio)**

| Rol | Claro | Oscuro | Por qué |
|---|---|---|---|
| Acento primario (naranja) | `#e0541b` | `#ff6a2b` | Energía, acción y motivación: botones, pestaña activa, barras. |
| Base | `#faf7f3` cálido | `#0b1120` azul marino | El azul profundo transmite enfoque y calma; el fondo cálido cansa menos la vista. |
| Ok / recuperación | `#0f9f78` | `#2dd4a3` | Verde-turquesa: recuperado, cumplido. |
| Precaución | `#d98a00` | `#fbb73a` | Ámbar: a medias, vigilar. |
| Riesgo | `#d93a3a` | `#ff6b6b` | Rojo sólo para alertas reales. |

Los tokens están al final de `app.css` (`:root` y `[data-theme=dark]`); cambiar el tema entero es editar esas variables. Los colores de Pico (`--pico-*`) se sobrescriben ahí mismo.

**Tipografía**: pila de sistema (`Inter` si está instalada), títulos de peso 800–900 con interletrado cerrado y cifras tabulares para que las métricas no «bailen». El título del hero usa `clamp()` para escalar con la pantalla.

**Portada**
- **Hero**: la sesión de hoy en grande (tipo, distancia/minutos, objetivo), clima del día, botón «Ver sesión», cuenta atrás al próximo objetivo A/B (desde el 16 dic 2026, sin Barrancas: el siguiente es Travesía Tecpanpana el 6 feb) y la tira de la semana. El brillo pasa a ámbar en días tipo `C`. Se pinta en `resumen.js` (clases `.hero*`).
- **Slider**: bajo 700 px las fichas son una fila deslizable con *scroll-snap* y puntos de posición (`#slider`, `#dots`); desde 700 px vuelven a ser una cuadrícula. Los puntos se sincronizan en `montar()` de `resumen.js`.
- Las fichas «Hoy» y «Esta semana» ya no existen como fichas: sus modales se abren desde el hero (`data-modal='hoy'` / `'semana'`).
- Se respeta `prefers-reduced-motion`.

## Estructura

| Ruta | Qué es |
|---|---|
| `index.html` | El armazón: carga los estilos y los módulos. |
| `assets/pico.css` | Pico.css, el framework de base. |
| `assets/app.css` | La capa propia, móvil primero: tokens de color, tipografía, hero, calendario por meses, clima y slider (ver «Diseño»). |
| `assets/core.js` | Formato de números, fechas y estadística. |
| `assets/ui.js` | Componentes de interfaz reutilizables (tarjetas, KPIs, tablas, notas y acordeones). |
| `assets/icons.js` | Iconos SVG de páginas, familias de sesión y estado. |
| `assets/pictos.js` | Visor híbrido de ejercicios: 19 GIFs 3D animados (`assets/ejercicios/*.gif`, Z-Anatomy CC BY-SA 4.0 / Movement Lab) para 20 ejercicios, modal ampliado con músculos/ejecución, y 35 pictogramas SVG de respaldo (para los 15 restantes e impresión PDF). |
| `assets/charts.js` | Gráficas en SVG, sin librerías. |
| `assets/metrics.js` | El motor: carga, ACWR, monotonía, VDOT, zonas. |
| `assets/plan.js` | Los tres planes base, tipos de sesión, rutinas de fuerza/prevención y competencias. |
| `assets/ajuste.js` | Capas reales sobre el plan: racha, viaje a Charlotte, `FRIO`, `AGENDA`, `RUTINA_ENE`, `UTAH`, `PAUSA` y horarios. |
| `assets/replan.js` | Reacomodo automático con reglas fijas cuando marcas «No la hice · reorganizar». |
| `assets/actividad.js` | El detalle de cada actividad por deporte (ritmo e intensidad objetivo), reutilizado en el calendario y en «Lo que te toca hoy». |
| `assets/data.js` | Carga del JSON (HTTP primero, respaldo `datos.js` en `file://`) y preferencias en `localStorage`. |
| `assets/clima.js` | Clima histórico, de actividades y pronóstico 7 días desde `data/clima.json`. |
| `assets/notas.js` | Bitácora manual día a día y resumen de 15 días a partir de Strava. |
| `assets/entrenos.js` | Capa de datos de «Entrenos»: niveles, 6 bloques de entrenamiento, objetivos por evento y por tema, búsqueda y resúmenes por semana. |
| `assets/modules/*.js` | Un archivo por módulo de la página (38 módulos en 11 páginas). |
| `connector/` | OAuth, descarga, transformación, servidor y despliegue. |
| `connector/actualizar.sh` | Tarea de cron del servidor: `git pull` → sync → build → `git push` del JSON. |
| `registro/api.php` | Endpoint del registro de comidas (acciones `lista`, `foto`, `subir`, `borrar`) y del V-taper (`vt_leer`, `vt_guardar`); guarda token, fotos y `vtaper.json` en `mistrava-store/` (fuera de public_html). |
| `CHEATSHEET.md` | Comandos rápidos: uso diario, montaje del servidor y cron. |
| `data/raw/` | El crudo de la API. No se versiona: se regenera. |

## Si algo falla

| Síntoma | Causa |
|---|---|
| `Faltan STRAVA_CLIENT_ID…` | No creaste `connector/.env` a partir del ejemplo. |
| Strava devuelve `redirect_uri` inválido | El *Callback Domain* de tu app no es exactamente `localhost`. |
| `No hay sesión de Strava` | Ejecuta `node connector/auth.mjs` antes que `sync.mjs`. |
| La página dice que no encuentra los datos | Abriste `index.html` con doble clic sin generar `datos.js`. Usa `build.mjs --js` o `serve.mjs`. |
| Sin VDOT ni mejores esfuerzos | Sincronizaste con `--sin-detalle`. Los 1k/5k vienen del detalle de cada carrera. |
| `límite de la API alcanzado` | Strava permite 100 peticiones cada 15 min. El conector espera solo; déjalo correr. |

## Datos inconsistentes

`build.mjs` marca y excluye de las estadísticas las actividades con datos imposibles (entradas manuales
duplicadas, tiempos corruptos, ritmos de GPS disparatado) y las lista al terminar. Si no estás de acuerdo
con alguna, crea `connector/anomalias.json`:

```json
{ "14321234567": "motivo por el que la excluyo", "14399999999": null }
```

`null` rehabilita una actividad que el detector marcó por error.
Las actividades excluidas se conservan visibles, pero no se mezclan con otros tramos de bici ni cuentan
para la carga o las estadísticas. El archivo de overrides se versiona para que la corrección persista
en cada sincronización.

## Cuerpo 360 (experimental)

Escáner corporal: pon las fotos y un `measurements.txt` (`waist=37in`, `weight=77kg`, `height=1.70mts`, `age`, `gender`…) en `data/body360/<atleta>/<fecha>/`, añade las cajas de cara en `connector/caras.json` y ejecuta `python connector/body360.py` (sólo Pillow). El script difumina la cara (pixelado + desenfoque), borra EXIF/GPS y genera `body360.js`; el módulo calcula IMC, cintura/talla, % de grasa estimado (CUN-BAE y Deurenberg) y dos rutas (normal y brutal), con nutrición guatemalteca, sueño, estrés y fuerza. Los originales (con cara) están en `.gitignore`; sólo se publican las copias difuminadas y las medidas, por decisión del autor.

## Registro de comidas (PHP)

Copia `registro/config.example.php` como `config.php` dentro de `mistrava-store/` (no se versiona) y pon un token largo; el mismo token se escribe una vez en el módulo Registro. Para que las fotos vayan a Cloudinary (recomendado: quita límites de disco, sirve por CDN y descarga al servidor de guardarlas), copia `registro/store.env.example` como `.env` en esa misma carpeta con tu `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` y `CLOUDINARY_API_SECRET`; sin ese `.env` las fotos se guardan en disco como antes. Para evaluar la semana en local agrega `COMIDAS_URL` y `COMIDAS_TOKEN` a `connector/.env` y ejecuta `node connector/comidas.mjs`: crea `data/comidas/resumen-<fecha>.md` con las fotos (las baja del CDN si están en Cloudinary), listo para pasárselo a la IA.

## Licencia

[MIT](LICENSE) © 2026 Emilio Dominguez. Los datos de ejemplo son del propio autor; el logotipo de Strava no se redistribuye.
