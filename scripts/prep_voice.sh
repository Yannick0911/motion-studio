#!/usr/bin/env bash
# Voice-over preparation for Motion Studio.
# Chain: [denoise] -> highpass 80 Hz -> de-esser -> gentle compression -> 2-pass loudnorm (-16 LUFS) -> 48 kHz mono WAV
# Denoise: DeepFilterNet (tools/bin/deep-filter, see scripts/install_deepfilter.sh); falls back to ffmpeg afftdn.
# Usage:   ./scripts/prep_voice.sh <raw_voice.(wav|mp3|m4a)> [output_clean.wav]
# Env:     DENOISE=auto|deepfilter|afftdn|none   (default: auto)

set -euo pipefail

if [[ $# -lt 1 ]]; then
  echo "Usage: $0 <raw_voice_file> [output_clean.wav]" >&2
  exit 1
fi

INPUT="$1"
if [[ ! -f "$INPUT" ]]; then
  echo "Error: input audio not found: $INPUT" >&2
  exit 1
fi

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUTPUT="${2:-public/inputs/voice.wav}"
DENOISE="${DENOISE:-auto}"
mkdir -p "$(dirname "$OUTPUT")"

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

DF_BIN=""
if [[ -x "$ROOT/tools/bin/deep-filter" ]]; then
  DF_BIN="$ROOT/tools/bin/deep-filter"
elif command -v deep-filter >/dev/null 2>&1; then
  DF_BIN="$(command -v deep-filter)"
fi

# 1. Normalize to 48 kHz mono PCM (DeepFilterNet works at 48 kHz)
ffmpeg -y -hide_banner -loglevel error -i "$INPUT" -ar 48000 -ac 1 -c:a pcm_s16le "$TMP/in.wav"
STAGE="$TMP/in.wav"
PRE_FILTER=""

# 2. Denoise
case "$DENOISE" in
  auto)       if [[ -n "$DF_BIN" ]]; then MODE=deepfilter; else MODE=afftdn; fi ;;
  deepfilter) MODE=deepfilter ;;
  afftdn|none) MODE="$DENOISE" ;;
  *) echo "Error: DENOISE must be auto|deepfilter|afftdn|none" >&2; exit 1 ;;
esac

if [[ "$MODE" == "deepfilter" ]]; then
  if [[ -z "$DF_BIN" ]]; then
    echo "Error: deep-filter not found. Run ./scripts/install_deepfilter.sh (or use DENOISE=afftdn)." >&2
    exit 1
  fi
  echo "[1/3] Denoise: DeepFilterNet"
  mkdir -p "$TMP/df"
  "$DF_BIN" --pf -D -o "$TMP/df" "$STAGE" >/dev/null 2>&1
  STAGE="$TMP/df/in.wav"
elif [[ "$MODE" == "afftdn" ]]; then
  echo "[1/3] Denoise: ffmpeg afftdn (fallback; DeepFilterNet is better, see install_deepfilter.sh)"
  PRE_FILTER="afftdn=nf=-25,"
else
  echo "[1/3] Denoise: none"
fi

# 3. Tone + dynamics (before loudness so loudnorm sees the final signal)
CHAIN="${PRE_FILTER}highpass=f=80,deesser=i=0.4:m=0.5:f=0.5,acompressor=threshold=-18dB:ratio=3:attack=10:release=120:makeup=2dB"

# 4. Two-pass loudnorm (-16 LUFS, TP -1.5 dBTP)
echo "[2/3] Measuring loudness"
STATS="$(ffmpeg -hide_banner -i "$STAGE" -af "${CHAIN},loudnorm=I=-16:TP=-1.5:LRA=9:print_format=json" -f null - 2>&1 | awk '/^\{/{f=1} f{print} /^\}/{f=0}')"
I=$(echo "$STATS" | jq -r '.input_i'); TP=$(echo "$STATS" | jq -r '.input_tp'); LRA=$(echo "$STATS" | jq -r '.input_lra')
TH=$(echo "$STATS" | jq -r '.input_thresh'); OFF=$(echo "$STATS" | jq -r '.target_offset')

echo "[3/3] Rendering $OUTPUT (measured I=${I} LUFS, TP=${TP} dBTP)"
ffmpeg -y -hide_banner -loglevel error -i "$STAGE" \
  -af "${CHAIN},loudnorm=I=-16:TP=-1.5:LRA=9:measured_I=${I}:measured_TP=${TP}:measured_LRA=${LRA}:measured_thresh=${TH}:offset=${OFF}:linear=true" \
  -ar 48000 -ac 1 -c:a pcm_s16le "$OUTPUT"

echo "Voice-over ready: $OUTPUT"
