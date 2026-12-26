# Pendientes

## Auditoría dura 25 dic 2026 — estado tras v0.64.0
Hecho en v0.64.0: evaluarDia/analizarSesion/Hoy/coach unificados (parcial =
parcial, firma/cuestas/test/largo con criterio propio, caminata de racha
cuenta); racha que sigue en ajuste/Hoy/resumen/calendario/actividad/cuerpo/
sesiones; gobierno post-14 mar declarado (calidad del martes en ajuste.js sin
versión B/C, densidad 16 mar/27 abr/taper corregida); precioReto rojo sin
bandera médica no cancela; aviso 48 h; calidad escondida etiquetada histórica
o reescrita (actividad, calidad, sesiones, entrenos); feed con SEQUENCE/
DTSTAMP de release, aserción robusta con --desde rodante y NEGOCIABLE amplio;
replan con tope acumulado de reparto, moverDura fuera de protección 48 h y sin
pre-saltar bloqueadas futuras; bug 29 may «bici 0 min» corregido.

### Abierto con severidad
- **P1 feed/correo/selector, tres verdades:** el feed es canónico
  `estructurado` (declarado en plan.json) e ignora saltos/cancelada médica del
  navegador; el correo día-antes lee el feed, no el estado local. Falta un
  canal único de estado (saltos/médica) que feed y correo compartan.
- **P1 saltos=4 médica sin UI:** replan sabe marcar cancelada médica, pero no
  hay botón para declararla; hoy sólo se puede no hacerla. Falta UI estrecha
  (bandera médica) sin convertirla en negociación.
- **P2 actualizar.sh fallo silencioso:** si el feed falla se restaura el
  anterior y el sync sigue; falta aviso visible (correo/log consultable) cuando
  el feed queda viejo más de un ciclo.
- **P2 century 60 a 3 días de Firma #4:** excepción declarada por decisión
  explícita con mitigaciones (§16); riesgo residual si el checkpoint sale
  grande o con desnivel. Century 70/85/100 en junio.
- **P2 carga invisible:** natación/V-taper/prevención fuera de programa v2
  cuentan como extra si se hacen, pero no hay registro automático que los sume
  a las horas semanales reales (sólo a las previstas).
- **P2 calor en compliance:** techos por esfuerzo declarados en coach/docs;
  falta ajuste automático por temperatura registrada en el veredicto.
- **P3 navegación 11→5 y lazy-load** (batch 2 anterior), verificación móvil
  interactiva (tap semáforo/Mañana/intención Elegido-Deriva) en el teléfono.
- Tras Cobán (30 may): decidir siguiente registro bloqueado y bloque century
  70/85/100 de junio; re-anclar ritmos con test 25 abr.
