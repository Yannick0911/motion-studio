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

Python (alignement, audio) : `uv venv scripts/.venv && uv pip install --python scripts/.venv/bin/python -r scripts/requirements.txt -r scripts/requirements-dev.txt`.
Débruitage : `./scripts/install_deepfilter.sh`.

## Qualité
`npm run verify` = types + ESLint (plugin Remotion) + règles de charte + tests (vitest, pytest) + image de test.
`npm run qa:stills -- <Composition>` produit une planche de contrôle avec l'overlay de safe zone.

## Documentation
`MOTION_DESIGN.md` (charte) · `.agents/skills/motion-studio/SKILL.md` (workflow agents) · `src/design/tokens.ts` (valeurs).

## Auteur
Built by **Yannick Sica** | Full-Stack Engineer & AI-Native Solo Builder (Abidjan, Côte d'Ivoire).
