#!/usr/bin/env bash
# Copies the self-hosted woff2 files (latin subset, SIL OFL) from @fontsource into public/fonts/.
# Re-run only if you add a weight in src/design/fonts.ts.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p public/fonts
cp node_modules/@fontsource/inter/files/inter-latin-{400,600,700}-normal.woff2 public/fonts/
cp node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-{400,700}-normal.woff2 public/fonts/
cp node_modules/@fontsource/space-grotesk/files/space-grotesk-latin-700-normal.woff2 public/fonts/
cp node_modules/@fontsource/outfit/files/outfit-latin-800-normal.woff2 public/fonts/
echo "Fonts synced -> public/fonts/"
