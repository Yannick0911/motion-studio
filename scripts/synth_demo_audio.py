#!/usr/bin/env python3
"""
Synthesizes the ORIGINAL music bed and sound effects of the Planaire demo (numpy only, deterministic).
Output (git-ignored): public/sounds/generated/{planaire_music,planaire_v2_music,whoosh,slice,pop,ding,sparkle}.wav
Usage: npm run demo:assets
"""
from __future__ import annotations

import json
import sys
import wave
from pathlib import Path

import numpy as np

SR = 48_000
BPM = 100
BEAT = 60 / BPM
T0 = 0.3  # first beat (seconds), must match BEATS_SEC offset in src/compositions/planaire/script.ts
DURATION = 35.5
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "sounds" / "generated"
rng = np.random.default_rng(7)


PEAK_CEILING = 10 ** (-3 / 20)  # every file peaks at or below -3 dBFS, so the master stays under -1 dBTP


def write_wav(path: Path, x: np.ndarray) -> None:
    peak = float(np.abs(x).max())
    if peak > PEAK_CEILING:
        x = x * (PEAK_CEILING / peak)
    x = np.clip(x, -1.0, 1.0)
    pcm = (x * 32767).astype("<i2")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1 if x.ndim == 1 else 2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def fft_conv(x: np.ndarray, h: np.ndarray) -> np.ndarray:
    n = len(x) + len(h) - 1
    size = 1 << (n - 1).bit_length()
    y = np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(h, size), size)[:n]
    return y[(len(h) - 1) // 2 : (len(h) - 1) // 2 + len(x)]


def lowpass(x: np.ndarray, fc: float, taps: int = 1025) -> np.ndarray:
    k = np.arange(taps) - (taps - 1) / 2
    h = np.sinc(2 * fc / SR * k) * np.hanning(taps)
    return fft_conv(x, h / h.sum())


def highpass(x: np.ndarray, fc: float, taps: int = 1025) -> np.ndarray:
    return x - lowpass(x, fc, taps)


def tvec(dur: float) -> np.ndarray:
    return np.arange(int(dur * SR)) / SR


def midi(n: float) -> float:
    return 440.0 * 2 ** ((n - 69) / 12)


def saw(f: float, t: np.ndarray, cents: float = 0.0) -> np.ndarray:
    f = f * 2 ** (cents / 1200)
    return 2 * ((t * f) % 1.0) - 1


def add(bus: np.ndarray, at: float, sig: np.ndarray, gain: float = 1.0) -> None:
    i = int(at * SR)
    if i >= len(bus):
        return
    j = min(len(bus), i + len(sig))
    bus[i:j] += sig[: j - i] * gain


# ---------- instruments ----------
def kick() -> np.ndarray:
    t = tvec(0.32)
    f = 46 + 120 * np.exp(-t * 34)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
    y[:48] += np.linspace(0.6, 0, 48)
    return y


def clap() -> np.ndarray:
    t = tvec(0.22)
    n = highpass(rng.standard_normal(len(t)), 1100, 257)
    env = np.exp(-t * 26) + 0.6 * np.exp(-np.clip(t - 0.012, 0, None) * 40) * (t > 0.012)
    return n * env * 0.5


def hat() -> np.ndarray:
    t = tvec(0.07)
    return highpass(rng.standard_normal(len(t)), 7000, 129) * np.exp(-t * 90) * 0.35


def bass_note(f: float, dur: float) -> np.ndarray:
    t = tvec(dur)
    y = lowpass(saw(f, t), 320, 513) * 0.8 + np.sin(2 * np.pi * f * t) * 0.6
    return y * np.minimum(1, t / 0.01) * np.exp(-t * 3.2)


def pluck(f: float) -> np.ndarray:
    t = tvec(0.45)
    tri = 2 * np.abs(2 * ((t * f) % 1) - 1) - 1
    return (tri * 0.7 + np.sin(2 * np.pi * 2 * f * t) * 0.25) * np.exp(-t * 11) * np.minimum(1, t / 0.003)


CHORDS = [  # Am, F, C, G (midi): pad voicing, bass root, arp tones
    ([57, 60, 64], 45),
    ([53, 57, 60], 41),
    ([55, 60, 64], 48),
    ([55, 59, 62], 43),
]


def music() -> np.ndarray:
    n = int(DURATION * SR)
    kick_bus, perc, bass, pad_l, pad_r, arp_l, arp_r = (np.zeros(n) for _ in range(7))
    kick_env = np.zeros(n)
    bar = 4 * BEAT
    n_bars = int((DURATION - T0) / bar) + 1
    k, c, h = kick(), clap(), hat()

    for b in range(n_bars):
        t_bar = T0 + b * bar
        notes, root = CHORDS[b % 4]
        # pad: slow-attack detuned saws, left/right detuned for width
        d = bar + 0.5
        t = tvec(d)
        att = np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 0.5)
        for m in notes:
            f = midi(m)
            add(pad_l, t_bar, (saw(f, t, -7) + saw(f, t, 4)) * att, 0.07)
            add(pad_r, t_bar, (saw(f, t, 7) + saw(f, t, -4)) * att, 0.07)
        if b * 4 >= 8:  # bass enters on beat 8: root on beats 1, 2.5, 3 and 4.5
            for pos in (0.0, 1.5, 2.0, 3.5):
                add(bass, t_bar + pos * BEAT, bass_note(midi(root), 0.5), 0.9)
        for beat in range(4):
            tb = t_bar + beat * BEAT
            bi = b * 4 + beat
            add(kick_bus, tb, k, 0.55 if bi < 4 else 0.9)
            add(kick_env, tb, np.exp(-tvec(0.32) * 7))
            if bi >= 8:
                add(perc, tb + BEAT / 2, h, 1.0)
                add(perc, tb, h, 0.6)
            if bi >= 16 and beat in (1, 3):
                add(perc, tb, c, 0.7)
            if 16 <= bi < 48:
                tones = [midi(m + 12) for m in notes] + [midi(notes[0] + 24)]
                for s in range(4):  # 16th notes
                    idx = (s + beat) % len(tones)
                    p = pluck(tones[idx])
                    add(arp_l if (s % 2 == 0) else arp_r, tb + s * BEAT / 4, p, 0.20)

    duck = 1 - 0.55 * np.clip(kick_env, 0, 1)
    pad_l, pad_r = lowpass(pad_l, 1800) * duck, lowpass(pad_r, 1800) * duck
    bass = bass * duck
    arp_l, arp_r = arp_l * duck, arp_r * duck
    left = kick_bus + perc * 0.9 + bass + pad_l + arp_l
    right = kick_bus + perc * 0.9 + bass + pad_r + arp_r
    mix = np.stack([left, right], axis=1)
    mix = np.tanh(mix * 1.25)
    t = np.arange(n) / SR
    fade = np.minimum(1, t / 0.3) * np.clip((DURATION - 0.5 - t) / 2.2, 0, 1)
    mix *= fade[:, None]
    return mix / np.abs(mix).max() * 0.48  # music bed: about -17 LUFS, leaves room for SFX


# ---------- sound effects ----------
def whoosh() -> np.ndarray:
    dur, block = 0.7, 1024
    n = int(dur * SR)
    noise = rng.standard_normal(n + 4 * block)
    out = np.zeros(n + 2 * block)
    win = np.hanning(2 * block)
    for i, s in enumerate(range(0, n, block)):
        prog = s / n
        fc = 250 * (28 ** np.sin(np.pi * prog * 0.9))  # sweeps up then down
        seg = lowpass(noise[s : s + 2 * block + 256], min(fc, 12000), 255)[: 2 * block]
        out[s : s + 2 * block] += seg * win
    out = out[:n]
    t = tvec(dur)
    return out * np.sin(np.pi * t / dur) ** 2 * 0.22


def slice_fx() -> np.ndarray:
    t = tvec(0.35)
    noise = highpass(rng.standard_normal(len(t)), 3500, 257) * np.exp(-t * 32) * 0.55
    sweep = np.sin(2 * np.pi * np.cumsum(3800 * np.exp(-t * 9) + 900) / SR) * np.exp(-t * 18) * 0.25
    thump = np.sin(2 * np.pi * 170 * t) * np.exp(-t * 28) * 0.5
    return (noise + sweep + thump) * 0.45


def pop_fx() -> np.ndarray:
    t = tvec(0.18)
    f = 180 + 520 * np.exp(-t * 38)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 26) * 0.6


def ding_fx() -> np.ndarray:
    t = tvec(1.3)
    y = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, a, d in [(1318.5, 0.5, 3.5), (1975.5, 0.3, 4.5), (2637, 0.12, 6)])
    return y * np.minimum(1, t / 0.002) * 0.7


def sparkle_fx() -> np.ndarray:
    out = np.zeros(int(0.8 * SR))
    scale = [2093, 2349, 2637, 3136, 3520, 4186]
    r = np.random.default_rng(11)
    for _ in range(6):
        f = scale[int(r.integers(len(scale)))]
        t = tvec(0.3)
        add(out, float(r.uniform(0, 0.45)), np.sin(2 * np.pi * f * t) * np.exp(-t * 20), 0.22)
    return out


def main() -> None:
    global DURATION
    OUT.mkdir(parents=True, exist_ok=True)
    write_wav(OUT / "planaire_music.wav", music())
    # v2 music follows the voice timing (src/compositions/planaire-v2/timing.json), unless --v2-duration is given.
    timing = json.loads((ROOT / "src" / "compositions" / "planaire-v2" / "timing.json").read_text(encoding="utf-8"))
    auto = sum(timing["slotFrames"]) / timing["fps"] + 0.1
    DURATION = float(sys.argv[sys.argv.index("--v2-duration") + 1]) if "--v2-duration" in sys.argv else auto
    write_wav(OUT / "planaire_v2_music.wav", music())
    for name, fx in [("whoosh", whoosh()), ("slice", slice_fx()), ("pop", pop_fx()), ("ding", ding_fx()), ("sparkle", sparkle_fx())]:
        write_wav(OUT / f"{name}.wav", fx)
    print(f"[OK] audio assets -> {OUT}")


if __name__ == "__main__":
    main()
