#!/usr/bin/env bash
# Enforces the Motion Studio charter on src/ (fails the build instead of trusting prose).
# Rules: no emoji, no CSS animation/transition, no timers, no unseeded randomness,
#        no hard-coded charter hex outside src/design/tokens.ts and src/styles/index.css.
set -uo pipefail
cd "$(dirname "$0")/.."

fail=0
report() { echo "RULE VIOLATION [$1]"; echo "$2" | sed 's/^/  /'; fail=1; }

SRC_FILES=$(git ls-files --cached --others --exclude-standard -- 'src/*.ts' 'src/*.tsx' 'src/**/*.ts' 'src/**/*.tsx' 'src/**/*.css' | grep -v '\.test\.ts$' | sort -u)

hits=$(grep -nP '[\x{1F300}-\x{1FAFF}\x{2600}-\x{27BF}\x{1F000}-\x{1F2FF}\x{FE0F}]' $SRC_FILES 2>/dev/null)
[[ -n "$hits" ]] && report "no-emoji (use lucide-react / SVG)" "$hits"

hits=$(grep -nE '(^|[^a-zA-Z-])(animate-[a-z]|transition-[a-z]|transition:|@keyframes)' $SRC_FILES 2>/dev/null)
[[ -n "$hits" ]] && report "no-css-animation (drive everything from useCurrentFrame)" "$hits"

hits=$(grep -nE '\b(setTimeout|setInterval|requestAnimationFrame)\b|Math\.random\(' $SRC_FILES 2>/dev/null)
[[ -n "$hits" ]] && report "no-timers / no-Math.random (use random(seed) from remotion)" "$hits"

HEX_FILES=$(echo "$SRC_FILES" | grep -vE '^src/design/tokens\.ts$|^src/styles/index\.css$')
hits=$(grep -nEi '#(05070A|D32429|EAEAE9|0D1117|161B22|30363D|00F0FF|39FF14|FF2E97|FFB800|090D12|E6EDF3|8B949E|484F58|F0F6FC)\b' $HEX_FILES 2>/dev/null)
[[ -n "$hits" ]] && report "no-hardcoded-charter-hex (import COLORS from src/design/tokens.ts)" "$hits"

if [[ $fail -eq 0 ]]; then echo "check_rules: OK ($(echo "$SRC_FILES" | wc -l) files)"; fi
exit $fail
