# TTS de calidad — rama `tts-piper` (prototipo, no mergeado)

Pedido de Emilio (26 dic 2026): todos los textos con buen TTS, no el barato,
voz femenina y masculina, en rama separada. Preguntó si Piper ofrece inglés:
**sí** — 27 voces en_US y 11 en_GB en el catálogo rhasspy/piper-voices.

## Voces elegidas (evidencia: catálogo oficial voices.json)
| Rol | Voz Piper | Calidad | Tamaño |
|---|---|---|---|
| Lucía (femenina ES) | `es_AR-daniela-high` | high | ~114 MB |
| Martín (masculina ES) | `es_MX-claude-high` | high | ~63 MB |
| Femenina EN | `en_US-amy-medium` | medium | ~63 MB |
| Masculina EN | `en_US-lessac-high` | high | ~114 MB |

Otras ES: `es_ES-davefx-medium`, `es_ES-carlfm-medium`, `es_ES-sharvard-medium`
(2 hablantes), `es_MX-ald-medium`. Licencia: motor Piper actual GPL-3.0
(OHF-Voice/piper1-gpl); cada voz lleva la licencia de su dataset en su
MODEL_CARD — revisar antes de uso comercial. Kokoro-82M suena más natural y
es Apache-2.0, con voces ES `ef_dora`/`em_alex`, pero pesa más en CPU y su
G2P usa eSpeak-NG (GPL). Edge TTS suena muy bien pero es nube de Microsoft
sin licencia comercial clara. La voz del navegador es el fallback actual.

## Diseño para «todos los textos»
El sitio genera textos dinámicos en JS (coach diario, guía, sesiones), así
que cargar un modelo de 63–114 MB por voz en el navegador móvil es mala
compra. Arquitectura elegida: **pregneración + manifiesto por hash + fallback**.

1. `tools/tts_piper.py` sintetiza textos a MP3 (~7 KB/s de audio) y escribe
   `assets/audio/tts/manifest.json` indexado por hash FNV-1a de texto+voz.
2. `assets/tts.js` busca el audio del texto exacto y coach elegido
   (selector Lucía/Martín ya existente); si existe, suena Piper.
3. Si no existe (texto nuevo no pregenerado), cae a `speechSynthesis`
   como hoy. Nada se rompe; la cobertura crece pregenerando.
4. Textos estáticos (guía, sesiones, framework) se pregeneran una vez.
   Textos dinámicos del coach se pregeneran en el sync del servidor tras
   cada actividad nueva: solo las secciones del día, 2 voces.
5. Toda voz se etiqueta «voz sintética Piper» en la UI. Nunca voz humana.

## Estado del prototipo
- `assets/tts.js` + integración en `coaching.js` (Piper primero, navegador
  después), `tools/tts_piper.py`, `tests/tts.test.mjs`.
- Muestras reales generadas fuera del repo para escucha de Emilio.
- Los MP3 no viajan en el push de la rama (binarios); se generan con el
  script. Falta: pregenerar guía/sesiones completas, enganche en el sync
  del servidor, y decisión de Emilio para mergear a main.
