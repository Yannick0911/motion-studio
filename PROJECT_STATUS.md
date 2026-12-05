# PROJECT_STATUS.md - Radiographie Motion Studio

**Date de mise à jour** : 2026-12-05
**Répertoire racine** : `/home/sycy0911/dev/motion-studio`
**Port Remotion Studio** : `3018` (enregistré dans `~/dev/PORTS.md`)

## 1. État de l'Infrastructure

| Composant | Version / Emplacement | Statut |
|---|---|---|
| Node.js / npm / pnpm | `v22.23.3` / `10.9.9` / `12.8.1` | Opérationnel |
| Bun | `1.4.5` (`~/.bun/bin/bun`, ajouté à `~/.zshrc` & `~/.bashrc`) | Opérationnel |
| FFmpeg / FFprobe / jq / yt-dlp | `ffmpeg 6.1.1` (`libx264` + `aac`), `jq`, `yt-dlp` | Opérationnel |
| Remotion Core + Écosystème complet | `4.0.548` (`remotion`, `cli`, `captions`, `media-utils`, `tailwind-v4`, `transitions`, `google-fonts`, `sfx`, `shapes`, `paths`, `noise`, `motion-blur`, `media`) | Installé & aligné |
| Chrome Headless Shell (Remotion) | Installé via `npx remotion browser ensure` | Opérationnel & rendu vérifié |
| Lucide React + Shiki | `lucide-react` + `shiki` (`github-dark-default`) | Opérationnel (`MockWorkspace.tsx`) |
| Composants Starter | `MockWorkspace.tsx`, `KineticCaptions.tsx`, `MainVertical.tsx` | Prêts à l'emploi |
| Python Audio Venv (`uv`) | `scripts/.venv` (CPython `3.11.17`, `faster-whisper 1.2.1`, `librosa 0.11.0`, `soundfile 0.14.0`) | Opérationnel |
| Scripts Production | `align_subtitles.py`, `prep_voice.sh`, `master_export.sh` (`chmod +x`) | Prêts à l'emploi |
| Video Shotcraft | `tools/video-shotcraft` + symlinks skills | Cloné & relié |
| Reanimate | `tools/reanimate` + symlinks skills (+ Bun 1.4.5) | Cloné & relié |
| HyperFrames | `tools/hyperframes` + symlinks skills (+ Bun 1.4.5) | Cloné & relié |
| Remotion Best Practices | `tools/remotion-skills` + symlinks skills | Cloné & relié |

## 2. Commandes Clés

```bash
# 1. Nettoyer & normaliser une voix-off brute -> public/inputs/voice.wav
npm run prep-voice -- chemin/vers/ma_voix_brute.m4a

# 2. Aligner voice.wav + script.txt -> public/inputs/subtitles.json (+ beats optionnels)
npm run align -- \
  --audio public/inputs/voice.wav \
  --script public/inputs/script.txt \
  --output public/inputs/subtitles.json \
  --music public/sounds/bgm.mp3

# 3. Lancer Remotion Studio (port 3018)
npm run studio

# 4. Vérifier les types, compiler et tester 1 image (preview rapide)
npm run typecheck && npm run build && npm run render:still

# 5. Rendre la vidéo finale + Masteriser pour TikTok/Reels/Shorts (-14 LUFS, Rec.709)
npm run render
npm run master -- out/video.mp4
```

## 3. Ce qu'il te reste à apporter au lancement du 1er projet

- **Voix-off + Script** : Déposer `voice.wav` (ou brute via `prep-voice`) et `script.txt` dans `public/inputs/`.
- **Assets Audio** : Ajouter tes SFX perso dans `public/sounds/sfx/` et ton soundboard Nouchi / memes dans `public/sounds/memes/` (les SFX de base sont déjà dispo via `@remotion/sfx`).
- **Captures réelles** : Déposer tes screenshots Ubuntu / IDE dans `public/templates/`.
- **Inspirations** : Déposer des vidéos courtes dans `inspirations/` (ou les télécharger via `yt-dlp`) pour `reanimate`.
- **Clés API (optionnel)** : Créer un `.env` local (déjà ignoré par Git) uniquement si tu branches ElevenLabs, HuggingFace, Runway ou Freesound.
- **Vigilance Disque** : Partition `/` à ~91 % (~5 Go libres) - surveiller l'espace avant de gros rendus ou d'installer de lourds modèles locaux.
