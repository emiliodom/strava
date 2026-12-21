#!/usr/bin/env bash
# actualizar.sh — tarea de cron del servidor: baja Strava, regenera datos.min.json
# y lo publica por git para que el deploy de Hostinger lo republique en public_html.
#
# Vive en un CLON del repo FUERA de public_html (así sobrevive al deploy y guarda los
# secretos: connector/.env y connector/.tokens.json, ambos ignorados por git).
#
# Requisitos (una sola vez): npm install en connector/, connector/.env con las claves de
# Strava, connector/.tokens.json copiado tras hacer `npm run auth` en local, y un remoto
# con permiso de push (PAT o deploy key).
#
# Seguro para correr cada hora (el horario se pone en hPanel, no en el repo):
# una sola corrida a la vez (flock) y el clima sólo se publica si cambió Strava
# o si el último clima publicado tiene 12 h o más; si no, cada corrida horaria
# sería un commit + deploy aunque no hubiera actividad nueva.
set -euo pipefail

# Si el PAT caduca, git debe fallar rápido y no quedarse esperando credenciales.
export GIT_TERMINAL_PROMPT=0

# nvm no está en el PATH de cron: lo cargamos a mano.
export NVM_DIR="$HOME/.nvm"
# shellcheck disable=SC1090
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$RAIZ"

# Salida silenciosa: todo va a un log temporal; solo se muestra si algo falla
# (o con -v / --verbose). El resumen final es una sola línea.
LOG="$(mktemp)"
exec 3>&1                      # fd 3 = salida original, para el resumen
if [ "${1:-}" = "-v" ] || [ "${1:-}" = "--verbose" ]; then
  exec > >(tee "$LOG") 2>&1
  trap 'rm -f "$LOG"' EXIT
else
  exec >"$LOG" 2>&1
  trap 'c=$?; [ $c -ne 0 ] && cat "$LOG" >&3; rm -f "$LOG"' EXIT
fi
resumen() { echo "$1" >&3; }

# Una sola corrida a la vez: si la anterior sigue en el backoff de Strava
# (429), esta se salta. Sin esto, dos corridas se pisan el git y, peor,
# el refresco del token de Strava (cada refresco invalida el anterior).
if command -v flock >/dev/null 2>&1; then
  exec 9>"$RAIZ/.actualizar.lock"
  if ! flock -n 9; then
    resumen "· $(date +%F' '%H:%M) otra corrida en curso, salto esta"
    exit 0
  fi
fi

# El clon del servidor debe estar en main: si alguien lo dejó en otra rama,
# publicar desde ahí empujaría un main viejo o rebasaría la rama equivocada.
RAMA="$(git rev-parse --abbrev-ref HEAD)"
if [ "$RAMA" != "main" ]; then
  echo "✗ el clon está en '$RAMA', no en main; no publico nada"
  exit 1
fi

git pull --rebase --autostash origin main
( cd connector && npm run actualizar )   # sync.mjs + build.mjs --js
# Feed del plan (plan.json/plan.ics) desde el registro bloqueado: determinista,
# sólo cambia si cambia el plan. Si la aserción falla, se restaura el feed anterior
# (nunca se publica texto negociable) y el sync de Strava sigue.
if ! ( cd connector && node plan-feed.mjs ); then
  echo "· plan-feed falló: se conserva el feed anterior"
  git checkout -- plan.json plan.ics 2>/dev/null || rm -f plan.json plan.ics
fi
# Clima (Open-Meteo + NWS, gratis y sin clave). Si falla la red, no frena el sync de Strava.
( cd connector && node clima.mjs ) || echo "· clima no disponible esta vez"

NUEVAS="$(grep -o '([0-9]* nuevas)' "$LOG" | head -1 || true)"
# Publicar sólo si cambió Strava, o si el clima publicado ya tiene 12 h
# (el pronóstico se refresca dos veces al día aunque no haya actividad).
# El clima cambia en cada corrida (marca de tiempo + pronóstico), así que
# sin este freno un cron horario haría un commit + deploy cada hora.
CAMBIO_STRAVA=0
[ -n "$(git status --porcelain -- datos.min.json)" ] && CAMBIO_STRAVA=1
CAMBIO_PLAN=0
[ -n "$(git status --porcelain -- plan.json plan.ics)" ] && CAMBIO_PLAN=1
ULTIMO_CLIMA="$(git log -1 --format=%ct -- data/clima.json)"
EDAD_CLIMA=$(( $(date +%s) - ${ULTIMO_CLIMA:-0} ))

if [ "$CAMBIO_STRAVA" -eq 0 ] && [ "$CAMBIO_PLAN" -eq 0 ] && [ "$EDAD_CLIMA" -lt 43200 ]; then
  # Descartar el clima recién generado: si queda sin commitear, el próximo
  # git pull --autostash lo arrastraría y podría chocar al reaplicarlo.
  git checkout -- data/clima.json
  resumen "· $(date +%F' '%H:%M) sin cambios en los datos"
elif [ -z "$(git status --porcelain -- datos.min.json data/clima.json plan.json plan.ics)" ]; then
  resumen "· $(date +%F' '%H:%M) sin cambios en los datos"
else
  MOTIVO=""
  [ "$CAMBIO_STRAVA" -eq 0 ] && [ "$CAMBIO_PLAN" -eq 1 ] && MOTIVO=" (solo plan)"
  [ "$CAMBIO_STRAVA" -eq 0 ] && [ "$CAMBIO_PLAN" -eq 0 ] && MOTIVO=" (solo clima)"
  git add datos.min.json data/clima.json plan.json plan.ics
  git commit -q -m "datos: sync automático $(date +%F' '%H:%M)"
  # el sync puede tardar y main avanzar entretanto: rebase antes de empujar
  git pull --rebase --autostash origin main
  git push -q origin main
  resumen "✓ $(date +%F' '%H:%M) publicado ${NUEVAS}${MOTIVO}"
fi
