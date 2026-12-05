# MOTION_DESIGN.md - Charte Technique Motion Studio

## 1. Canvas & Cadence
- **Format** : Vertical 9:16 (`1080 × 1920 px`)
- **Framerate** : `60 fps` strict (aucun compromis à 30 fps pour les animations UI)
- **Safe Zone** : `900 × 1500 px` centrée (`marginX: 90px`, `marginY: 210px`) afin de rester lisible hors overlays TikTok, Reels et YouTube Shorts (top 14 %, bottom 20 %).

## 2. Identité Visuelle & UI
- **Dark Mode Absolu** : Fond principal `#0D1117`, surfaces `#161B22`, bordures `#30363D`.
- **Palette Néon** :
  - Cyan : `#00F0FF`
  - Vert : `#39FF14`
  - Magenta : `#FF2E97`
  - Ambre : `#FFB800`
- **Typographie** : Chargée de manière déterministe via `@remotion/google-fonts` (`Space Grotesk`, `Inter`, `JetBrains Mono`) pour éviter tout FOUT/clignotement au rendu.
- **Zéro Émoji Unicode Natif** : Interdiction stricte d'injecter des émojis Unicode dans les composants UI. Utiliser exclusivement des icônes vectorielles `lucide-react` ou des SVG dédiés (`@remotion/shapes`, `@remotion/paths`).
- **Coloration Syntaxique** : `shiki` avec thème `github-dark-default` synchronisé via `delayRender()` / `continueRender()`.

## 3. Règles Physiques d'Animation (Remotion)
- **Pilotage par Frame Obligatoire** : Toute animation doit dériver de `useCurrentFrame()` combiné à `spring()`, `interpolate()`, ou `@remotion/noise` (`noise2D`/`noise3D` pour un mouvement organique déterministe).
- **CSS Asynchrone Banni** : Aucun `transition-*`, `animate-*`, `@keyframes` ou `setTimeout`/`requestAnimationFrame` dans les compositions. Les rendus headless frame-par-frame cassent avec le CSS asynchrone.
- **Transitions de Scènes** : Utiliser `<TransitionSeries>` de `@remotion/transitions` (`slide`, `wipe`, `fade`, `springTiming`) plutôt que des cuts manuels complexes.
- **Presets `spring()`** (définis dans `src/utils/motion.ts`) :
  - `snappy`: `{ damping: 20, stiffness: 240, mass: 0.8 }`
  - `smooth`: `{ damping: 24, stiffness: 140, mass: 1.0 }`
  - `punchy`: `{ damping: 14, stiffness: 280, mass: 0.7 }`

## 4. Audio, Sous-Titres & Mastering
- **Nettoyage Voix-Off** : `npm run prep-voice -- <raw_voice>` (filtre passe-haut 80 Hz, compression douce, normalisation `-16 LUFS`, WAV 48 kHz).
- **Alignement Forcé** : `npm run align -- --audio public/inputs/voice.wav --script public/inputs/script.txt --output public/inputs/subtitles.json` pour aligner les mots exacts (Nouchi / termes techniques) sans hallucination.
- **Sous-Titres Kinétiques** : Composant prêt à l'emploi `src/components/KineticCaptions.tsx` (`@remotion/captions`).
- **Beat Sync** : Passer `--music <piste.mp3>` au script d'alignement pour extraire les beats via `librosa` et caler les transitions avec `isBeatFrame()`.
- **Sound Design** :
  - `@remotion/sfx` : SFX CC0 intégrés et normalisés (`whoosh`, `whip`, `mouseClick`, `switch`, etc.) utilisables immédiatement.
  - `public/sounds/sfx/` : clics mécaniques, whoosh, alertes erreurs custom.
  - `public/sounds/memes/` : soundboard Nouchi / punchlines.
- **Mastering Export Social** : `npm run master -- out/video.mp4` applique un FFmpeg 2 passes (`-14 LUFS`, `-1.0 dBTP`, `yuv420p`, Rec.709, `+faststart`, AAC 192k 48 kHz) pour éviter la dégradation sur TikTok / Reels / Shorts.

## 5. Performance Matérielle & Ports (Ubuntu / 8 Go RAM)
- **Concurrency** : Fixée à `2` dans `remotion.config.ts` (`Config.setConcurrency(2)`) et format JPEG (`yuv420p`) pour éviter tout OOM/swap sur 7,4 Go RAM. Passer `--concurrency=1` pour les scènes 3D/Shiki très lourdes.
- **Remotion Studio** : Port `3018` (`npm run studio`), conforme au registre `~/dev/PORTS.md`.
