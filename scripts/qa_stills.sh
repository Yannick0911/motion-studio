#!/usr/bin/env bash
# Renders 4 key frames (0 %, 25 %, 55 %, 90 %) with the safe-zone overlay forced ON
# and tiles them into out/qa/<Composition>_contact.png. Attach it to every delivery.
# Usage: ./scripts/qa_stills.sh <CompositionId> [extra remotion args, e.g. --browser-executable=...]
set -euo pipefail
cd "$(dirname "$0")/.."

COMP="${1:?Usage: $0 <CompositionId> [remotion args]}"
shift || true
OUT="out/qa"
mkdir -p "$OUT"

LINE="$(npx remotion compositions src/index.ts "$@" 2>/dev/null | grep -E "^${COMP}[[:space:]]" | head -1 || true)"
FRAMES="$(echo "$LINE" | awk '{for(i=1;i<=NF;i++) if ($i ~ /^[0-9]+x[0-9]+$/) {print $(i+1); exit}}')"
if [[ -z "$FRAMES" ]]; then echo "Composition '$COMP' not found (or its duration could not be read)." >&2; exit 1; fi

i=0
for pct in 0 25 55 90; do
  f=$(( FRAMES * pct / 100 )); (( f >= FRAMES )) && f=$(( FRAMES - 1 ))
  npx remotion still src/index.ts "$COMP" "$OUT/${COMP}_$i.png" --frame="$f" \
    --props='{"showSafeZone":true}' "$@" >/dev/null 2>&1
  i=$((i+1))
done

ffmpeg -y -hide_banner -loglevel error -i "$OUT/${COMP}_%d.png" \
  -vf "scale=540:-1,tile=4x1" -frames:v 1 "$OUT/${COMP}_contact.png"
echo "Contact sheet: $OUT/${COMP}_contact.png"
