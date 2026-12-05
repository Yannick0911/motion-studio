# Motion Studio — Programmatic 9:16 60 FPS Video Pipeline (Remotion)

![Remotion](https://img.shields.io/badge/Remotion-60_FPS_Vertical-0B84F3?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-React-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)

**Motion Studio** is a code-driven **9:16 60 FPS vertical video production studio** built on **Remotion** and Tailwind CSS v4. It enables deterministic, version-controlled motion graphics, product showcases, beat-synced captions, and automated MP4 rendering directly from React components.

---

## Architecture

```mermaid
flowchart LR
    SPEC["Scene Spec & Motion Design Rules"] --> COMP["React + Remotion Compositions<br/>(Transitions · Motion Blur · Noise · Paths)"]
    AUDIO["Audio / SFX / Captions"] --> COMP
    COMP --> STUDIO["Remotion Studio Preview (:3018)"]
    COMP --> RENDER["Headless Chromium + FFmpeg Render<br/>(1080×1920 · 60 FPS MP4)"]
```

---

## Key Capabilities

- **Full Remotion Stack**: `@remotion/transitions`, `@remotion/motion-blur`, `@remotion/captions`, `@remotion/sfx`, `@remotion/shapes`, `@remotion/paths`, `@remotion/noise`, and `@remotion/google-fonts`.
- **Design System Discipline**: Governed by `MOTION_DESIGN.md` with strict typography, easing curves, and safe-zone rules for vertical social/product video.
- **Reproducible Renders**: Every frame is pure code — enabling rapid iteration, automated variants, and pixel-accurate exports.

---

## Local Setup

```bash
npm install
npm run dev   # Launches Remotion Studio
```

---

## Author

Built by **Yannick Sica** — Full-Stack Engineer & AI-Native Solo Builder (Abidjan, Côte d'Ivoire).
