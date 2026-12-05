#!/usr/bin/env bash
# Renders 4 key frames (0 %, 25 %, 55 %, 90 %) with the safe-zone overlay forced ON
# and tiles them into out/qa/<Composition>_contact.png. Attach it to every delivery.
# Usage: ./scripts/qa_stills.sh <CompositionId> [extra remotion args, e.g. --browser-executable=...]
# Env:   QA_FRAMES="30 75 200"  to choose the frames yourself (e.g. one per scene) instead of 0/25/55/90 %.
set -euo pipefail
cd "$(dirname "$0")/.."

COMP="${1:?Usage: $0 <CompositionId> [remotion args]}"
shift || true
OUT="out/qa"
mkdir -p "$OUT"

rm -f "$OUT/${COMP}"_*.png
if [[ -n "${QA_FRAMES:-}" ]]; then
  FRAME_LIST="$QA_FRAMES"
else
  LINE="$(npx remotion compositions src/index.ts "$@" 2>/dev/null | grep -E "^${COMP}[[:space:]]" | head -1 || true)"
  FRAMES="$(echo "$LINE" | awk '{for(i=1;i<=NF;i++) if ($i ~ /^[0-9]+x[0-9]+$/) {print $(i+1); exit}}')"
  if [[ -z "$FRAMES" ]]; then echo "Composition '$COMP' not found (or its duration could not be read)." >&2; exit 1; fi
  FRAME_LIST=""
  for pct in 0 25 55 90; do
    f=$(( FRAMES * pct / 100 )); (( f >= FRAMES )) && f=$(( FRAMES - 1 ))
    FRAME_LIST="$FRAME_LIST $f"
  done
fi

i=0
for f in $FRAME_LIST; do
  npx remotion still src/index.ts "$COMP" "$OUT/${COMP}_$(printf '%02d' $i).png" --frame="$f" \
    --props='{"showSafeZone":true}' "$@" >/dev/null 2>&1
  i=$((i+1))
done

COLS=$(( i < 6 ? i : 6 ))
ffmpeg -y -hide_banner -loglevel error -pattern_type glob -i "$OUT/${COMP}_??.png" \
  -vf "scale=360:-1,tile=${COLS}x$(( (i + COLS - 1) / COLS ))" -frames:v 1 "$OUT/${COMP}_contact.png"
echo "Contact sheet: $OUT/${COMP}_contact.png"
