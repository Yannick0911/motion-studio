#!/usr/bin/env bash
# Two-pass FFmpeg mastering for TikTok / Instagram Reels / YouTube Shorts
# Enforces: -14 LUFS integrated loudness, -1.0 dBTP true peak, yuv420p, Rec.709, +faststart, AAC 192k 48kHz
# Usage: ./scripts/master_export.sh <input.mp4> [output_master.mp4]

set -euo pipefail

if [[ $# -lt 1 ]]; then
  echo "Usage: $0 <input.mp4> [output_master.mp4]" >&2
  exit 1
fi

INPUT="$1"
if [[ ! -f "$INPUT" ]]; then
  echo "Error: input file not found: $INPUT" >&2
  exit 1
fi

if [[ $# -ge 2 ]]; then
  OUTPUT="$2"
else
  BASENAME="${INPUT%.*}"
  OUTPUT="${BASENAME}_master.mp4"
fi

echo "[1/2] Analyzing audio loudness (Pass 1)..."
STATS_JSON=$(ffmpeg -hide_banner -i "$INPUT" \
  -af "loudnorm=I=-14:TP=-1.0:LRA=11:print_format=json" \
  -f null - 2>&1 | awk '/^\{/{flag=1} flag{print} /^\}/{flag=0}')

INPUT_I=$(echo "$STATS_JSON" | jq -r '.input_i')
INPUT_TP=$(echo "$STATS_JSON" | jq -r '.input_tp')
INPUT_LRA=$(echo "$STATS_JSON" | jq -r '.input_lra')
INPUT_THRESH=$(echo "$STATS_JSON" | jq -r '.input_thresh')
OFFSET=$(echo "$STATS_JSON" | jq -r '.target_offset')

if [[ -z "$INPUT_I" || "$INPUT_I" == "null" || "$INPUT_I" == "-inf" ]]; then
  echo "No audible audio track detected (silent video). Applying video mastering only..."
  ffmpeg -y -hide_banner -i "$INPUT" \
    -c:v libx264 -preset medium -crf 19 -pix_fmt yuv420p \
    -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
    -an -movflags +faststart "$OUTPUT"
else
  echo "Measured: I=${INPUT_I} LUFS | TP=${INPUT_TP} dBTP | LRA=${INPUT_LRA} LU"
  echo "[2/2] Rendering mastered MP4 (Pass 2: -14 LUFS, -1.0 dBTP, yuv420p, Rec.709, +faststart)..."
  ffmpeg -y -hide_banner -i "$INPUT" \
    -c:v libx264 -preset medium -crf 19 -pix_fmt yuv420p \
    -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
    -af "loudnorm=I=-14:TP=-1.0:LRA=11:measured_I=${INPUT_I}:measured_TP=${INPUT_TP}:measured_LRA=${INPUT_LRA}:measured_thresh=${INPUT_THRESH}:offset=${OFFSET}:linear=true:print_format=summary" \
    -c:a aac -b:a 192k -ar 48000 -ac 2 \
    -movflags +faststart "$OUTPUT"
fi

echo "Done! Mastered file ready for TikTok/Reels/Shorts: $OUTPUT"
