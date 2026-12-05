/**
 * Deterministic, OFFLINE font loading: woff2 files live in public/fonts/ (SIL OFL, latin subset,
 * synced from @fontsource by scripts/sync_fonts.sh). No network or TLS needed at render time.
 * @remotion/fonts blocks the render until each font is ready. Import this file ONCE (src/Root.tsx).
 */
import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

const face = (family: string, file: string, weight: string) =>
  loadFont({ family, url: staticFile(`fonts/${file}`), weight, style: "normal", format: "woff2" });

face("Inter", "inter-latin-400-normal.woff2", "400");
face("Inter", "inter-latin-600-normal.woff2", "600");
face("Inter", "inter-latin-700-normal.woff2", "700");
face("JetBrains Mono", "jetbrains-mono-latin-400-normal.woff2", "400");
face("JetBrains Mono", "jetbrains-mono-latin-700-normal.woff2", "700");
face("Outfit", "outfit-latin-800-normal.woff2", "800");
face("Space Grotesk", "space-grotesk-latin-700-normal.woff2", "700");

export const FONT = {
  sans: '"Inter", system-ui, sans-serif',
  mono: '"JetBrains Mono", ui-monospace, monospace',
  keyword: '"Outfit", "Inter", system-ui, sans-serif',
  display: '"Space Grotesk", "Inter", system-ui, sans-serif',
} as const;
