#!/usr/bin/env bash
# Voice-over preparation script for Motion Studio
# Applies: 80 Hz high-pass filter, gentle speech compression, -16 LUFS normalization, 48 kHz WAV output
# Usage: ./scripts/prep_voice.sh <raw_voice.(wav|mp3|m4a)> [output_clean.wav]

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

OUTPUT="${2:-public/inputs/voice.wav}"
mkdir -p "$(dirname "$OUTPUT")"

echo "Cleaning and leveling voice-over -> $OUTPUT"
ffmpeg -y -hide_banner -i "$INPUT" \
  -af "highpass=f=80,acompressor=threshold=-18dB:ratio=3:attack=10:release=120:makeup=2dB,loudnorm=I=-16:TP=-1.5:LRA=9" \
  -ar 48000 -ac 1 -c:a pcm_s16le "$OUTPUT"

echo "Voice-over ready: $OUTPUT"
