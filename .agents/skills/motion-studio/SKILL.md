---
name: motion-studio
description: Master workflow, architecture, visual/motion rules, and audio/video production commands for the Motion Studio vertical 9:16 60fps pipeline (/home/sycy0911/dev/motion-studio). Read this first before planning, coding, aligning audio, previewing, or rendering any video in Motion Studio.
---

# Motion Studio — Master Production Skill

You are working in **`/home/sycy0911/dev/motion-studio`**, an AI-automated **9:16 vertical short-form video pipeline** (`1080×1920`, `60 fps`) designed for TikTok, Instagram Reels, and YouTube Shorts (tech, dev, code demos, Nouchi storytelling, and punchy motion design).

Every model and agent working in this repository **must** follow these rules, paths, and commands strictly.

---

## 1. Non-Negotiable Technical & Visual Rules

1. **Canvas & Safe Zone**:
   - Format: `1080 × 1920 px` (`9:16`), **`60 fps` strict** (`src/Root.tsx`).
   - Centered Safe Zone: `900 × 1500 px` (`SAFE_ZONE` in `src/utils/motion.ts` — `marginX: 90px`, `marginY: 210px`). Keep all critical text, captions, and UI out of the top 14% and bottom 20% social platform overlays.
2. **Dark Mode & Neon Identity** (`src/styles/index.css`):
   - Background: `#0D1117` | Surface: `#161B22` | Border: `#30363D`
   - Neon Accents: Cyan `#00F0FF` | Green `#39FF14` | Magenta `#FF2E97` | Amber `#FFB800`
3. **Zero Native Unicode Emojis in `src/`**:
   - **Never** insert Unicode emojis in React/Remotion components.
   - Use **`lucide-react`**, **`@remotion/shapes`**, **`@remotion/paths`**, or custom inline SVG exclusively.
4. **Deterministic Frame-Driven Motion Only**:
   - All animations **must** derive from `useCurrentFrame()` with `spring()`, `interpolate()`, `<TransitionSeries>` (`@remotion/transitions`), or `@remotion/noise` (`noise2D`/`noise3D`).
   - **Forbidden**: CSS `transition-*`, `animate-*`, `@keyframes`, `setTimeout`, `setInterval`, `requestAnimationFrame`, or unseeded `Math.random()`.
   - Use the shared presets in `src/utils/motion.ts`:
     - `snappy`: `{ damping: 20, stiffness: 240, mass: 0.8 }`
     - `smooth`: `{ damping: 24, stiffness: 140, mass: 1.0 }`
     - `punchy`: `{ damping: 14, stiffness: 280, mass: 0.7 }`
5. **Typography & Code Highlighting**:
   - Load fonts deterministically via `@remotion/google-fonts` (`loadFont()`).
   - Syntax highlighting uses `shiki` (`github-dark-default`) gated with `delayRender()` / `continueRender()`.

---

## 2. Repository Map & Reusable Building Blocks

| Path | Purpose |
|---|---|
| `src/Root.tsx` | Registers compositions (`MainVertical`, `1080×1920`, `60 fps`). |
| `src/compositions/` | Scene & video compositions (modular scenes chained with `<TransitionSeries>`). |
| `src/components/MockWorkspace.tsx` | Reusable IDE/terminal/screenshot window with Shiki syntax highlighting and `spring()` entrance. |
| `src/components/KineticCaptions.tsx` | Word-by-word TikTok-style captions consuming `@remotion/captions` JSON (`subtitles.json`). |
| `src/utils/motion.ts` | `SAFE_ZONE`, `SPRING_PRESETS`, `useSnappySpring()`, `isBeatFrame()`. |
| `public/inputs/` | `voice.wav`, `script.txt`, `subtitles.json` (generated). |
| `public/sounds/sfx/` | Custom UI clicks, whooshes, error alerts. |
| `public/sounds/memes/` | Nouchi soundboard & punchline audio clips. |
| `public/templates/` | Real Ubuntu / IDE screenshots for `MockWorkspace` (`screenshotFile` prop). |
| `inspirations/` | Reference clips/GIFs for cloning animations with `reanimate`. |
| `scripts/` | Python venv (`scripts/.venv`) + `align_subtitles.py`, `prep_voice.sh`, `master_export.sh`. |

---

## 3. Standard Production Workflow (Step-by-Step)

### Step 0 — Storyboard Before Coding (Mandatory)
- **Never** generate a full 30–60s video blindly in one shot.
- First propose a **scene-by-scene storyboard** with:
  - Target duration & frame ranges (60 fps) synced to `voice.wav` / `subtitles.json`
  - Visual layout per scene (`MockWorkspace`, `KineticCaptions`, custom graphics, or cloned `reanimate` motion)
  - Audio cues (`@remotion/sfx` whooshes/clicks + `public/sounds/memes/` punchlines)
- Wait for user sign-off on the storyboard before writing composition code (unless the user explicitly asks to skip confirmation).

### Step 1 — Voice-Over Preparation
Clean, high-pass (`80 Hz`), compress, and normalize raw voice recordings to `-16 LUFS` (`48 kHz` mono WAV):
```bash
npm run prep-voice -- /path/to/raw_voice.m4a
# Outputs: public/inputs/voice.wav
```

### Step 2 — Forced Subtitle & Beat Alignment
Always run Python scripts via `scripts/.venv/bin/python` (never system `python3`):
```bash
npm run align -- \
  --audio public/inputs/voice.wav \
  --script public/inputs/script.txt \
  --output public/inputs/subtitles.json
# Optional beat detection: add --music public/sounds/bgm.mp3
```
- Uses `faster-whisper` (`int8` CPU) + `difflib.SequenceMatcher` forced alignment against `script.txt` so Nouchi slang and technical terms are preserved verbatim.
- Outputs `@remotion/captions`-compatible JSON ready for `<KineticCaptions />`.

### Step 3 — Build Composition & Sound Design
- Use `<TransitionSeries>` (`@remotion/transitions`) for scene cuts.
- Use `@remotion/sfx` (`whoosh`, `whip`, `mouseClick`, `switch`, etc.) for built-in CC0 UI/transition SFX, plus `public/sounds/sfx/` and `public/sounds/memes/`.
- Use `isBeatFrame()` from `src/utils/motion.ts` when syncing visual hits to `beats` metadata.

### Step 4 — Preview & Fast Verification
- **Remotion Studio** runs strictly on port **`3018`** (registered in `~/dev/PORTS.md`):
  ```bash
  npm run studio
  ```
- Before claiming any composition works, run:
  ```bash
  npm run typecheck && npm run build && npm run render:still
  ```
- Inspect slow frames if needed with `npx remotion log=verbose render MainVertical out/video.mp4`.

### Step 5 — Final Render & Social Mastering
```bash
npm run render
npm run master -- out/video.mp4
# Outputs: out/video_master.mp4
```
`scripts/master_export.sh` runs a **2-pass FFmpeg `loudnorm`** (`-14 LUFS`, `-1.0 dBTP`) + `libx264` (`yuv420p`, `Rec.709`, `+faststart`, AAC `192k` `48 kHz`) so TikTok, Instagram Reels, and YouTube Shorts do not crush audio or wash out colors.

---

## 4. Companion Skills Routing

Use the right installed skill for specialized sub-tasks:
- **`remotion-best-practices`**: Detailed Remotion v4 patterns (`<TransitionSeries>`, `@remotion/captions`, `@remotion/google-fonts`, `@remotion/media`, `@remotion/sfx`).
- **`reanimate`**: Reverse-engineering an animation frame-by-frame from `inspirations/*.mp4|gif` or a live URL (uses `bun`).
- **`video-shotcraft`**: 2.5D product promo shot recipe cards and Freesound SFX sourcing.
- **`hyperframes`**: HTML/GSAP-to-video compositions (only when explicitly requested instead of Remotion).

---

## 5. Hardware & Environment Constraints (Ubuntu Laptop)

- **7.4 GiB RAM**: `remotion.config.ts` locks `Config.setConcurrency(2)` and `jpeg` + `yuv420p` to prevent OOM/swap thrashing. Pass `--concurrency=1` for heavy Shiki/blur/3D scenes.
- **Webpack Cache**: Keep `Config.setCachingEnabled(false)` in `remotion.config.ts` to prevent `WasmHash` crashes on Linux.
- **Disk Space**: Root partition `/` has limited free space (~5 GiB); delete intermediate files in `out/` when finished and do not run full `pnpm install` inside `tools/hyperframes`.
- **Runtimes Available**: Node `v22.23.3`, Bun `1.4.5` (`~/.bun/bin/bun`), `ffmpeg`/`ffprobe` `6.1.1`, `yt-dlp`, `jq`, and Remotion `4.0.548` with Chrome Headless Shell pre-installed.
