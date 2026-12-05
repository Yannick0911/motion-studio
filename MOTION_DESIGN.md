# MOTION_DESIGN.md - Charte Technique Motion Studio

> **Source de vérité des valeurs : `src/design/tokens.ts`** (couleurs, safe zone, échelle typographique, springs, easings, durées).
> Ce document explique les règles ; il ne recopie pas les valeurs. Si tu modifies une valeur, modifie `tokens.ts` et ses tests.

## 1. Canvas, cadence, safe zone
- **Format** : vertical 9:16, `1080 x 1920`, **30 fps** (`VIDEO` dans `tokens.ts`). Le 60 fps a été écarté : coût de rendu x2 pour un gain peu visible après recompression par les plateformes.
- **Safe zone** (`SAFE_ZONE`) : zone utile **880 x 1280** (marges haut 220, bas 420, gauche 60, droite 140). Elle évite la barre de profil (haut), la légende et le son (bas), la colonne de boutons (droite).
  - Les chiffres viennent de relevés tiers (TikTok, Reels, Shorts), pas d'une spec officielle : valider avec un brouillon par plateforme avant de les figer.
  - Placer le contenu avec `safeZoneStyle` (jamais avec des `px` en dur mesurés depuis le canvas).
  - `<SafeZoneOverlay />` affiche les zones mortes dans le Studio ; en QA : `--props='{"showSafeZone":true}'`.

## 2. Lisibilité sur téléphone
Une vidéo de 1080 px s'affiche à ~0,36 pt par pixel de canvas. Minimum imposé par les tests (`TYPE`) : hook 96, titre 72, sous-titres 68, corps 44, **code 34**, labels 28.
- Code affiché : lignes **courtes (~36 caractères), 6 à 10 lignes**. On réécrit le code pour l'écran, on ne colle pas du vrai code.

## 3. Identité visuelle
- Dark mode, palette néon : voir `COLORS`. **Aucun hex de la charte en dur hors de `tokens.ts` et `src/styles/index.css`** (`npm run check:rules`).
- Polices **auto-hébergées** (`public/fonts/`, SIL OFL, sous-ensemble latin) et chargées par `src/design/fonts.ts` : rendu hors ligne et reproductible (aucun réseau ni TLS requis). Ajouter une graisse = `scripts/sync_fonts.sh`.
- **Zéro emoji Unicode** dans `src/` : `lucide-react`, SVG, `@remotion/shapes`, `@remotion/paths`.
- Coloration syntaxique : `shiki` allégé (moteur regex JS, 4 langages) dans `MockWorkspace`, avec `useDelayRender()`.

### Style v2 (texte cinétique)
Issu de `docs/inspiration-analysis.md` (section 10 : lecture image par image) : fond quasi noir à grille discrète, photos libres détourées avec halo blanc, un plan toutes les 1 à 3 s, entrées et sorties avec flou de mouvement directionnel, léger zoom avant continu, texte tapé lettre par lettre (`MOTION.typeCps`) en blanc cassé `COLORS.ink`, annotations rouges (trait d'abord, puis texte) et cercles tracés à la main avec l'unique accent `COLORS.accent`. Valeurs mesurées : `MOTION` dans `tokens.ts`. Primitives : `src/compositions/planaire-v2/fx.tsx`.

## 4. Règles d'animation
- Tout dérive de `useCurrentFrame()` via `spring()`, `interpolate()`, `@remotion/noise` ou `random("seed")`.
- Interdits (vérifiés par ESLint et `check_rules.sh`) : `transition-*`, `animate-*`, `@keyframes`, `setTimeout`, `setInterval`, `requestAnimationFrame`, `Math.random`.
- Scènes enchaînées avec `<TransitionSeries>` ; `sceneStarts()` / `totalDuration()` (`src/utils/timeline.ts`) donnent les débuts absolus (les transitions se chevauchent).
- Pièges déjà rencontrés :
  - `interpolate()` avec `extrapolateLeft: "clamp"` renvoie la **première valeur de sortie avant le début** : pour un flash, garder `frame < start ? 0 : ...`.
  - Les props de composition doivent être des `type`, pas des `interface`.
  - Un `<Planarian>`/SVG clippé laisse une couture : afficher le ver entier avant une coupe, les fragments après.
- Presets : `SPRING` (`snappy`, `smooth`, `punchy`, `gentle`), `EASE`, `DUR_MS` + `framesFor(ms)` (indépendants du fps), `stagger()`, `beatPulse()` / `framesSinceLastBeat()` pour la synchro musicale.

## 5. Audio, sous-titres, mastering
- **Voix-off** : `npm run prep-voice -- <brut>` → débruitage **DeepFilterNet** (binaire `tools/bin/deep-filter`, installé par `scripts/install_deepfilter.sh`, sans PyTorch ; repli `afftdn` ; `DENOISE=none|afftdn|deepfilter`), passe-haut 80 Hz, de-esser, compression douce, **loudnorm 2 passes à -16 LUFS**, WAV 48 kHz mono.
- **Alignement** : `npm run align -- --audio ... --script ... --output ...` (faster-whisper + difflib sur le script). Les mots interpolés ont `confidence: 0` et sont listés dans `meta.needsReview` : à vérifier dans le Studio. `--model large-v3-turbo` pour tester un modèle plus précis.
- **Voix de synthèse (v2)** : `npm run voice:planaire` (Piper, un clip par scène, créneaux alignés sur les images, `timing.json` versionné). Chaque coupe et chaque mot clé se calent sur la voix avec `findWordFrame()` (`SHOT_STARTS` et `at()` dans `src/compositions/planaire-v2/script.ts`).
- **Sans voix-off** : `captionsFromLines()` fabrique les sous-titres depuis des lignes minutées (démo Planaire).
- **Sous-titres** : `KineticCaptions` se cale sur `SAFE_ZONE` (jamais sur le canvas). Chaque mot doit avoir un espace initial (sauf le tout premier) sinon il est soudé au précédent.
- **Crêtes** : `scripts/synth_demo_audio.py` limite chaque fichier synthétisé à la source, pour que le master reste sous la cible de crête vraie.
- **Musique** : `AudioMix` + `duckingVolume()` baisse la musique pendant la parole (déterministe, testé).
- **Rendu** : `remotion.config.ts` encode **une seule fois** en H.264 (JPEG 95, CRF 15, preset slow, bt709). `npm run master` ne retraite que l'audio (loudnorm 2 passes à -14 LUFS, AAC 192k) et **copie la vidéo**.

## 6. Performance (8 Go de RAM)
- `REMOTION_CONCURRENCY` (défaut 2). `--concurrency=1` pour les scènes lourdes. Mesurer une fois : `npx remotion benchmark`.
- Garder `setCachingEnabled(false)` tant que le crash `WasmHash` n'est pas écarté sur ta machine.
- Surveiller le disque : `npm run clean` supprime `out/`, `build/`, `.remotion/`.
