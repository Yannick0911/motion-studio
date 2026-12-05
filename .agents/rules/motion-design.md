# Règles Agentiques - Motion Studio

Valeurs : **`src/design/tokens.ts`** (ne jamais les recopier). Détails : `MOTION_DESIGN.md`.

1. **30 fps, 1080x1920**, contenu dans `SAFE_ZONE` (880x1280) via `safeZoneStyle`.
2. **Mouvement déterministe** : `useCurrentFrame()` + `spring()`/`interpolate()`/`@remotion/noise`/`random("seed")`. Jamais de CSS animé ni de timer.
3. **Zéro emoji** dans `src/` (`lucide-react` / SVG).
4. **Couleurs et tailles = tokens** (`COLORS`, `TYPE`, `SPRING`, `EASE`). Pas de hex de la charte en dur.
5. **Polices** : uniquement celles de `src/design/fonts.ts` (auto-hébergées).
6. **Python** : `scripts/.venv/bin/python` (ou `npm run align`), jamais le Python système.
7. **Rendu** : ne pas toucher à la config d'encodage ; `npm run master` après `npm run render`.
8. **Studio** : port `3018`.
9. **Definition of done** : `npm run verify` vert + planche `npm run qa:stills -- <Composition>` jointe au rapport.
10. **TDD** : écrire le test (vitest/pytest) d'abord pour toute logique pure ; commits avec un titre clair ; `git diff` relu avant acceptation.
