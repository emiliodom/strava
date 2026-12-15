#!/usr/bin/env bash
# actualizar.sh — tarea de cron del servidor: baja Strava, regenera ano2026_datos.min.json
# y lo publica por git para que el deploy de Hostinger lo republique en public_html.
#
# Vive en un CLON del repo FUERA de public_html (así sobrevive al deploy y guarda los
# secretos: connector/.env y connector/.tokens.json, ambos ignorados por git).
#
# Requisitos (una sola vez): npm install en connector/, connector/.env con las claves de
# Strava, connector/.tokens.json copiado tras hacer `npm run auth` en local, y un remoto
# con permiso de push (PAT o deploy key).
set -euo pipefail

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

git pull --rebase --autostash origin main
( cd connector && npm run actualizar )   # sync.mjs + build.mjs --js
# Clima (Open-Meteo + NWS, gratis y sin clave). Si falla la red, no frena el sync de Strava.
( cd connector && node clima.mjs ) || echo "· clima no disponible esta vez"

NUEVAS="$(grep -o '([0-9]* nuevas)' "$LOG" | head -1 || true)"
if git diff --quiet -- ano2026_datos.min.json data/clima.json; then
  resumen "· $(date +%F' '%H:%M) sin cambios en los datos"
else
  git add ano2026_datos.min.json data/clima.json
  git commit -q -m "datos: sync automático $(date +%F' '%H:%M)"
  # el sync puede tardar y main avanzar entretanto: rebase antes de empujar
  git pull --rebase --autostash origin main
  git push -q origin main
  resumen "✓ $(date +%F' '%H:%M) publicado ${NUEVAS}"
fi
