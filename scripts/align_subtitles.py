#!/usr/bin/env python3
"""
Pipeline Audio & Alignement Sous-Titres pour Motion Studio (Remotion 9:16 60fps).

Prend en entree un fichier audio (voice.wav) et un script texte exact (script.txt),
aligne les mots du script sur les timestamps Whisper (evitant les hallucinations sur
le Nouchi / termes techniques) et genere subtitles.json au format compatible
@remotion/captions, avec detection optionnelle des beats via librosa.
"""

from __future__ import annotations

import argparse
import difflib
import json
import re
import sys
import unicodedata
from pathlib import Path
from typing import Any


def tokenize_script(text: str) -> list[str]:
    return [tok for tok in re.split(r"\s+", text.strip()) if tok]


_APOSTROPHES = str.maketrans({"\u2019": "'", "\u2018": "'", "\u02bc": "'", "\u2032": "'"})


def normalize_word(word: str) -> str:
    """Case/punctuation/apostrophe-insensitive key used only for matching."""
    text = unicodedata.normalize("NFC", word).translate(_APOSTROPHES).lower()
    return re.sub(r"[^\w'-]", "", text)


def words_to_review(captions: list[dict[str, Any]]) -> list[str]:
    """Words whose timing was interpolated (confidence 0): check them in the Studio."""
    return [c["text"].strip() for c in captions if c["confidence"] == 0]


def align_script_to_whisper(
    script_words: list[str], whisper_words: list[dict[str, Any]]
) -> list[dict[str, Any]]:
    """
    Aligne les mots exacts de script.txt sur les timestamps detectes par faster-whisper.
    Les mots Nouchi ou propres au script sont preserves tels quels tout en heritant
    de la fenetre temporelle interpolee entre les ancres correspondantes.
    """
    if not script_words:
        return [
            {
                "text": f" {w['word'].strip()}" if i > 0 else w["word"].strip(),
                "startMs": int(round(w["start"] * 1000)),
                "endMs": int(round(w["end"] * 1000)),
                "timestampMs": int(round(((w["start"] + w["end"]) / 2) * 1000)),
                "confidence": round(float(w.get("probability", 1.0)), 4),
            }
            for i, w in enumerate(whisper_words)
        ]

    if not whisper_words:
        raise RuntimeError("Aucun mot detecte dans l'audio par faster-whisper.")

    norm_script = [normalize_word(w) for w in script_words]
    norm_whisper = [normalize_word(w["word"]) for w in whisper_words]

    matcher = difflib.SequenceMatcher(None, norm_script, norm_whisper, autojunk=False)
    aligned: list[dict[str, Any]] = []
    total_duration = whisper_words[-1]["end"]

    for tag, i1, i2, j1, j2 in matcher.get_opcodes():
        s_slice = script_words[i1:i2]
        if not s_slice:
            continue

        if tag == "equal":
            for offset, s_word in enumerate(s_slice):
                w = whisper_words[j1 + offset]
                aligned.append(
                    {
                        "word": s_word,
                        "start": float(w["start"]),
                        "end": float(w["end"]),
                        "confidence": float(w.get("probability", 1.0)),
                    }
                )
        else:
            if j1 < j2:
                seg_start = float(whisper_words[j1]["start"])
                seg_end = float(whisper_words[j2 - 1]["end"])
            else:
                prev_end = aligned[-1]["end"] if aligned else 0.0
                next_start = (
                    float(whisper_words[j1]["start"])
                    if j1 < len(whisper_words)
                    else total_duration
                )
                seg_start = prev_end
                seg_end = max(next_start, prev_end + 0.08 * len(s_slice))

            dur = max(seg_end - seg_start, 0.05 * len(s_slice))
            step = dur / len(s_slice)
            for idx, s_word in enumerate(s_slice):
                aligned.append(
                    {
                        "word": s_word,
                        "start": seg_start + idx * step,
                        "end": seg_start + (idx + 1) * step,
                        "confidence": 0.0,  # interpolated: no acoustic evidence
                    }
                )

    captions: list[dict[str, Any]] = []
    for idx, item in enumerate(aligned):
        start_ms = int(round(item["start"] * 1000))
        end_ms = max(start_ms + 40, int(round(item["end"] * 1000)))
        captions.append(
            {
                "text": f" {item['word']}" if idx > 0 else item["word"],
                "startMs": start_ms,
                "endMs": end_ms,
                "timestampMs": int(round((start_ms + end_ms) / 2)),
                "confidence": round(item["confidence"], 4),
            }
        )
    return captions


def detect_beats(audio_path: Path) -> dict[str, Any]:
    import librosa

    y, sr = librosa.load(str(audio_path), sr=None, mono=True)
    tempo, beat_frames = librosa.beat.beat_track(y=y, sr=sr)
    beat_times = librosa.frames_to_time(beat_frames, sr=sr)
    bpm = float(tempo[0]) if hasattr(tempo, "__len__") else float(tempo)
    return {
        "bpm": round(bpm, 2),
        "beatsSec": [round(float(t), 4) for t in beat_times],
    }


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Alignement texte-audio (faster-whisper) + detection beats (librosa) pour Remotion."
    )
    parser.add_argument(
        "--audio",
        type=Path,
        default=Path("public/inputs/voice.wav"),
        help="Chemin du fichier audio voix (defaut: public/inputs/voice.wav)",
    )
    parser.add_argument(
        "--script",
        type=Path,
        default=Path("public/inputs/script.txt"),
        help="Chemin du script texte de reference (defaut: public/inputs/script.txt)",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=Path("public/inputs/subtitles.json"),
        help="Chemin du JSON de sortie pour Remotion (defaut: public/inputs/subtitles.json)",
    )
    parser.add_argument(
        "--music",
        type=Path,
        default=None,
        help="Piste musicale optionnelle pour la detection des beats (librosa)",
    )
    parser.add_argument(
        "--model",
        type=str,
        default="small",
        help="Modele faster-whisper (tiny, base, small, medium, large-v3, large-v3-turbo). Defaut: small",
    )
    parser.add_argument(
        "--language",
        type=str,
        default="fr",
        help="Code langue Whisper (defaut: fr)",
    )
    parser.add_argument(
        "--device",
        type=str,
        default="cpu",
        choices=["cpu", "cuda", "auto"],
        help="Peripherique d'inference (defaut: cpu)",
    )
    args = parser.parse_args()

    if not args.audio.exists():
        print(f"[ERREUR] Fichier audio introuvable : {args.audio}", file=sys.stderr)
        return 1

    script_words: list[str] = []
    if args.script and args.script.exists():
        script_words = tokenize_script(args.script.read_text(encoding="utf-8"))
    else:
        print(
            f"[AVERTISSEMENT] Script introuvable ({args.script}), transcription brute utilisee.",
            file=sys.stderr,
        )

    from faster_whisper import WhisperModel

    compute_type = "int8" if args.device == "cpu" else "float16"
    model = WhisperModel(args.model, device=args.device, compute_type=compute_type)

    segments, info = model.transcribe(
        str(args.audio),
        language=args.language,
        word_timestamps=True,
        vad_filter=True,
    )

    whisper_words: list[dict[str, Any]] = []
    for seg in segments:
        if not seg.words:
            continue
        for w in seg.words:
            whisper_words.append(
                {
                    "word": w.word,
                    "start": w.start,
                    "end": w.end,
                    "probability": w.probability,
                }
            )

    captions = align_script_to_whisper(script_words, whisper_words)

    payload: dict[str, Any] = {
        "meta": {
            "audio": str(args.audio),
            "script": str(args.script) if args.script else None,
            "language": info.language,
            "durationSec": round(float(info.duration), 3),
            "wordCount": len(captions),
            "needsReview": words_to_review(captions),
        },
        "captions": captions,
    }

    if args.music and args.music.exists():
        payload["beats"] = detect_beats(args.music)

    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(
        json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"[OK] {len(captions)} mots alignes -> {args.output}")
    review = words_to_review(captions)
    if review:
        print(f"[A VERIFIER] {len(review)} mots interpoles (timing sans preuve audio): {', '.join(review)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
