#!/usr/bin/env bash
# Installs the DeepFilterNet CLI (single static binary, model embedded, NO PyTorch needed)
# into tools/bin/deep-filter (tools/ is git-ignored).
# Usage: ./scripts/install_deepfilter.sh
set -euo pipefail

VERSION="0.5.6"
ARCH="$(uname -m)"
OS="$(uname -s)"
if [[ "$OS" != "Linux" || "$ARCH" != "x86_64" ]]; then
  echo "Unsupported platform ($OS/$ARCH). See https://github.com/Rikorose/DeepFilterNet/releases" >&2
  exit 1
fi

# SHA-256 of the v0.5.6 linux x86_64 musl binary (recorded at first download, trust-on-first-use).
SHA256="70775e251eee44c0f2451a1e833326cf8bcbbe304d3e7cd12851e6fce72ef7da"
URL="https://github.com/Rikorose/DeepFilterNet/releases/download/v${VERSION}/deep-filter-${VERSION}-x86_64-unknown-linux-musl"
DEST="$(cd "$(dirname "$0")/.." && pwd)/tools/bin/deep-filter"

mkdir -p "$(dirname "$DEST")"
if [[ -x "$DEST" ]] && echo "$SHA256  $DEST" | sha256sum -c --status; then
  echo "deep-filter already installed: $DEST"
  exit 0
fi

echo "Downloading deep-filter v${VERSION} (~36 MB)..."
curl -fsSL -o "$DEST" "$URL"
echo "$SHA256  $DEST" | sha256sum -c -
chmod +x "$DEST"
echo "Installed: $DEST"
