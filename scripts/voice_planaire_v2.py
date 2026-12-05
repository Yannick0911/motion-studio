#!/usr/bin/env python3
"""
Planaire v2 voice-over: Piper TTS (one clip per scene) -> frame-exact scene slots -> prep_voice.sh
-> align_subtitles.py -> src/compositions/planaire-v2/timing.json.

Swap in your own voice: record one take per narration line, drop them as tools/piper/scene_<n>.wav
(n from 0) and run with --skip-tts; the rest of the pipeline is identical.

Usage: scripts/.venv/bin/python scripts/voice_planaire_v2.py [--skip-tts]
Needs: scripts/requirements-voice.txt and tools/piper/fr_FR-siwis-medium.onnx(.json) (CC BY 4.0, Hugging Face rhasspy/piper-voices).
"""
from __future__ import annotations

import argparse
import json
import math
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
FPS = 30
LEAD_MS = 120
TAIL_MS_DEFAULT = 220  # the reference voice almost never pauses (R9)
TAIL_MS_BY_SCENE = {4: 450, 8: 2800}  # beat after the question (R3), long final hold (R10)
LENGTH_SCALE = "0.9"  # Piper speed: about 4 words/s, close to the reference 4.2 (R9)
SENTENCE_SILENCE = "0.12"
PIPER_DIR = ROOT / "tools" / "piper"
MODEL = PIPER_DIR / "fr_FR-siwis-medium.onnx"
NARRATION = ROOT / "scripts" / "planaire_v2_narration.txt"
OUT_DIR = ROOT / "public" / "inputs" / "planaire_v2"
TIMING = ROOT / "src" / "compositions" / "planaire-v2" / "timing.json"


def slot_frames(durations_ms: list[float], leads_ms: list[float], tails_ms: list[float], fps: int) -> list[int]:
    """Frames of each scene slot = ceil((voice + lead + tail) in frames)."""
    return [math.ceil((d + a + b) / 1000 * fps - 1e-9) for d, a, b in zip(durations_ms, leads_ms, tails_ms)]


def starts_frames(slots: list[int]) -> list[int]:
    out, acc = [], 0
    for s in slots:
        out.append(acc)
        acc += s
    return out


def read_wav(path: Path) -> tuple[np.ndarray, int]:
    with wave.open(str(path), "rb") as w:
        sr = w.getframerate()
        x = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(np.float32) / 32768
    return x, sr


def synth(lines: list[str]) -> None:
    for i, text in enumerate(lines):
        out = PIPER_DIR / f"scene_{i}.wav"
        subprocess.run(
            [sys.executable, "-m", "piper", "-m", str(MODEL), "-f", str(out),
             "--length-scale", LENGTH_SCALE, "--sentence-silence", SENTENCE_SILENCE],
            input=text.encode("utf-8"), check=True, capture_output=True,
        )


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--skip-tts", action="store_true", help="reuse tools/piper/scene_<n>.wav (e.g. your own recordings)")
    args = ap.parse_args()

    lines = [l.strip() for l in NARRATION.read_text(encoding="utf-8").splitlines() if l.strip()]
    if not args.skip_tts:
        if not MODEL.exists():
            print(f"[ERREUR] modele Piper absent: {MODEL}", file=sys.stderr)
            return 1
        synth(lines)

    clips = [read_wav(PIPER_DIR / f"scene_{i}.wav") for i in range(len(lines))]
    sr = clips[0][1]
    durations = [len(x) / s * 1000 for x, s in clips]
    tails = [TAIL_MS_BY_SCENE.get(i, TAIL_MS_DEFAULT) for i in range(len(lines))]
    slots = slot_frames(durations, [LEAD_MS] * len(lines), tails, FPS)
    starts = starts_frames(slots)

    track = np.zeros(int(sum(slots) / FPS * sr) + sr, dtype=np.float32)
    for (x, _), st in zip(clips, starts):
        at = int((st / FPS + LEAD_MS / 1000) * sr)
        track[at : at + len(x)] += x
    raw = PIPER_DIR / "voice_raw.wav"
    with wave.open(str(raw), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes((np.clip(track, -1, 1) * 32767).astype("<i2").tobytes())

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    voice = OUT_DIR / "voice.wav"
    subprocess.run([str(ROOT / "scripts" / "prep_voice.sh"), str(raw), str(voice)], check=True, env={**__import__("os").environ, "DENOISE": "none"})
    script = OUT_DIR / "script.txt"
    script.write_text(" ".join(lines), encoding="utf-8")
    subs = OUT_DIR / "subtitles.json"
    subprocess.run([sys.executable, str(ROOT / "scripts" / "align_subtitles.py"), "--audio", str(voice), "--script", str(script), "--output", str(subs)], check=True)

    data = json.loads(subs.read_text(encoding="utf-8"))
    TIMING.parent.mkdir(parents=True, exist_ok=True)
    TIMING.write_text(json.dumps({"fps": FPS, "slotFrames": slots, "captions": data["captions"], "needsReview": data["meta"]["needsReview"]}, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"[OK] slots={slots} total={sum(slots)} frames ({sum(slots) / FPS:.1f} s) -> {TIMING}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
