---
name: motion-studio
description: Workflow maître, architecture et règles du pipeline vidéo vertical 9:16 30 fps Motion Studio (Remotion). À lire avant de planifier, coder, aligner l'audio, prévisualiser ou rendre une vidéo dans ce dépôt.
---

# Motion Studio - Skill de production

Pipeline **9:16 vertical, 1080x1920, 30 fps** pour TikTok, Reels et Shorts. Chemins **relatifs à la racine du dépôt**.
Les valeurs (couleurs, safe zone, tailles, springs) sont dans **`src/design/tokens.ts`** : les référencer, jamais les recopier.

## 1. Règles non négociables
1. Contenu dans `SAFE_ZONE` (880x1280) avec `safeZoneStyle`. Les sous-titres aussi (`KineticCaptions`).
2. Tailles minimales `TYPE` (lisibilité téléphone) ; code affiché : ~36 caractères par ligne, 6 à 10 lignes.
3. Mouvement 100 % piloté par la frame (`spring`, `interpolate`, `@remotion/noise`, `random("seed")`). Interdits : CSS `transition-*`/`animate-*`/`@keyframes`, `setTimeout`, `setInterval`, `requestAnimationFrame`, `Math.random`.
4. Zéro emoji Unicode dans `src/`.
5. Couleurs : `COLORS` ; polices : `src/design/fonts.ts` (auto-hébergées dans `public/fonts/`).
6. Python via `scripts/.venv/bin/python`.
7. Ne pas modifier `remotion.config.ts` (bt709, JPEG 95, CRF 15, slow) sans raison mesurée.

## 2. Carte du dépôt
| Chemin | Rôle |
|---|---|
| `src/design/tokens.ts`, `fonts.ts` | Source de vérité visuelle, polices |
| `src/Root.tsx` | Compositions : `MainVertical` (gabarit tech/voix-off), `Planaire` (démo sans voix), `PlanaireV2` (voix de synthèse, texte cinétique) |
| `src/components/` | `KineticCaptions`, `MockWorkspace`, `AudioMix`, `SafeZoneOverlay` |
| `src/compositions/planaire/` | Exemple complet : `script.ts` (durées, sous-titres, SFX), `Planarian.tsx`, scènes |
| `src/compositions/planaire-v2/` | v2 : `script.ts` (plans et cues calés sur la voix), `timing.json` (généré), `fx.tsx` (entrées et sorties à flou de mouvement, texte tapé, annotations, détourages), `shots-a/b/c.tsx` (24 plans), `parts.tsx` (fond, cercle), `timing.ts` (logique pure testée) |
| `src/utils/` | `motion.ts` (springs, beats, stagger), `audio.ts` (ducking), `timeline.ts`, `planarian.ts` + tests `*.test.ts` |
| `scripts/` | `prep_voice.sh`, `align_subtitles.py`, `master_export.sh`, `qa_stills.sh`, `check_rules.sh`, `synth_demo_audio.py`, `install_deepfilter.sh`, `voice_planaire_v2.py` (Piper), `planaire_v2_narration.txt`, `fetch_planaire_assets.py` (images libres + crédits) |
| `public/inputs/` (ignoré) | `voice.wav`, `script.txt`, `subtitles.json` |
| `public/sounds/` | SFX/memes perso ; `generated/` (ignoré) = audio de démo |

## 3. Workflow
### Étape 0 - Cadrage et storyboard (obligatoire)
Ne jamais générer une vidéo de 30 à 60 s d'un bloc. Proposer d'abord un storyboard scène par scène : durées en frames, mise en page dans la safe zone, sous-titres, SFX. Attendre la validation avant d'écrire une composition.

### Étape 1 - Voix-off
`npm run prep-voice -- brut.m4a` → `public/inputs/voice.wav` (DeepFilterNet si `tools/bin/deep-filter` existe : `scripts/install_deepfilter.sh`).

### Étape 2 - Alignement
`npm run align -- --audio public/inputs/voice.wav --script public/inputs/script.txt --output public/inputs/subtitles.json [--music piste.mp3]`. Vérifier les mots de `meta.needsReview`.
Voix de synthèse : `npm run voice:planaire` (voir `scripts/voice_planaire_v2.py`).
Sans voix-off : `captionsFromLines()` (voir `src/compositions/planaire/script.ts`).

### Étape 3 - Composition
`<TransitionSeries>` pour les scènes ; `AudioMix` pour voix + musique ducking + SFX ; `beatPulse()` pour les accroches rythmiques. Logique pure → test vitest d'abord.

### Étape 4 - Vérification (definition of done)
```bash
npm run verify                 # typecheck + lint + check:rules + tests + still
npm run qa:stills -- MaComposition   # planche de contrôle avec overlay safe zone (QA_FRAMES="30 90 ..." pour choisir les images)
```
Regarder la planche : rien hors safe zone, rien d'illisible.

### Étape 5 - Rendu et mastering
```bash
npm run render -- MaComposition out/video.mp4
npm run master -- out/video.mp4      # audio -14 LUFS, vidéo copiée, +faststart
```

## 4. Hygiène de session
Dépôt Git propre avant une tâche agentique ; `git diff` relu en fin de tâche ; un commit par sous-tâche avec un titre clair ; hook secrets : `git config core.hooksPath .githooks` (gitleaks).

## 5. Contraintes machine (8 Go de RAM)
`REMOTION_CONCURRENCY=2` (ou 1 pour les scènes lourdes), cache webpack désactivé, ~5 Go de disque : `npm run clean` après les rendus.
