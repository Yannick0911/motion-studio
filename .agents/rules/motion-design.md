# Règles Agentiques — Motion Studio

1. **Canvas 9:16 60 fps** : Toutes les compositions Remotion doivent cibler `1080x1920` à `60 fps` avec le contenu clé dans la safe zone `900x1500` centrée.
2. **Physique Déterministe** : Utiliser exclusivement `spring()`, `interpolate()`, `@remotion/transitions` (`<TransitionSeries>`), et `@remotion/noise` pilotés par `useCurrentFrame()`. Ne jamais utiliser de transitions CSS (`transition-*`), d'animations CSS (`animate-*`) ou de timers JS.
3. **Zéro Émoji Unicode** : Ne jamais utiliser d'émoji Unicode natif dans `src/`. Utiliser uniquement `lucide-react`, `@remotion/shapes`, `@remotion/paths`, ou du SVG.
4. **Palette Dark Mode & Fonts** : Respecter le fond `#0D1117`, surface `#161B22` et les accents néon définis dans `src/styles/index.css`. Charger les polices via `@remotion/google-fonts` (`loadFont()`).
5. **Composants & SFX Réutilisables** : Réutiliser `src/components/MockWorkspace.tsx`, `src/components/KineticCaptions.tsx` (`@remotion/captions`) et les effets sonores CC0 de `@remotion/sfx`.
6. **Environnement Python Isolé** : Toujours exécuter les scripts audio via `scripts/.venv/bin/python` (ou `npm run align`), jamais via le Python système.
7. **Mastering & Performance (8 Go RAM)** : Conserver `concurrency=2` (ou `--concurrency=1` si scène lourde) dans `remotion.config.ts`. Toujours passer l'export final dans `npm run master -- out/video.mp4` (`-14 LUFS`, `yuv420p`, `Rec.709`, `+faststart`).
8. **Port Studio** : Toujours lancer Remotion Studio sur le port `3018` (`npm run studio`).
