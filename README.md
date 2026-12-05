# Motion Studio | Pipeline vidéo verticale 9:16 30 FPS (Remotion)

![Remotion](https://img.shields.io/badge/Remotion-9:16_30_FPS-0B84F3?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-React-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)

Studio de production vidéo **9:16 (1080x1920, 30 fps)** piloté par le code : motion design déterministe, sous-titres cinétiques, musique avec ducking, rendu MP4 reproductible.

```mermaid
flowchart LR
    TOK["tokens.ts (source de vérité)"] --> COMP["Compositions React + Remotion"]
    VOICE["Voix brute"] --> PREP["prep_voice (DeepFilterNet, loudnorm)"] --> ALIGN["align (Whisper + script)"] --> COMP
    COMP --> RENDER["Rendu H.264 unique (bt709, CRF 15)"] --> MASTER["Mastering audio -14 LUFS"]
```

## Démarrage

```bash
npm install
npm run dev                 # Remotion Studio sur :3018
npm run demo:assets         # (une fois) synthétise la musique/SFX de la démo (venv Python requis)
npm run render -- Planaire out/planaire.mp4
npm run master -- out/planaire.mp4
```

### Planaire v2 (voix-off de synthèse, 24 plans, images libres de droits)
```bash
uv pip install --python scripts/.venv/bin/python -r scripts/requirements-voice.txt   # Piper et Pillow (outils de génération)
# modèle fr_FR-siwis-medium (.onnx et .onnx.json, CC BY 4.0) à placer dans tools/piper/, voir scripts/voice_planaire_v2.py
npm run voice:planaire      # voix + alignement + src/compositions/planaire-v2/timing.json
npm run assets:planaire     # images Wikimedia Commons (CC0, domaine public, CC BY) détourées + docs/credits-planaire-v2.md
npm run demo:assets         # musique et SFX (crête limitée à la source)
npm run render -- PlanaireV2 out/planaire_v2.mp4 && npm run master -- out/planaire_v2.mp4
```
La durée de la vidéo et chaque coupe suivent les mots de la voix (`timing.json`). Les crédits images sont à coller dans la description (`docs/credits-planaire-v2.md`). Pour utiliser ta propre voix : dépose un enregistrement par ligne de `scripts/planaire_v2_narration.txt` dans `tools/piper/scene_<n>.wav` puis `npm run voice:planaire -- --skip-tts`.

Python (alignement, audio) : `uv venv scripts/.venv && uv pip install --python scripts/.venv/bin/python -r scripts/requirements.txt -r scripts/requirements-dev.txt`.
Débruitage : `./scripts/install_deepfilter.sh`.

## Qualité
`npm run verify` = types + ESLint (plugin Remotion) + règles de charte + tests (vitest, pytest) + image de test.
`npm run qa:stills -- <Composition>` produit une planche de contrôle avec l'overlay de safe zone.

## Documentation
`MOTION_DESIGN.md` (charte) · `docs/inspiration-analysis.md` et `docs/storyboard-planaire-v2.md` (style et storyboard v2) · `.agents/skills/motion-studio/SKILL.md` (workflow agents) · `src/design/tokens.ts` (valeurs).

## Auteur
Built by **Yannick Sica** | Full-Stack Engineer & AI-Native Solo Builder (Abidjan, Côte d'Ivoire).
