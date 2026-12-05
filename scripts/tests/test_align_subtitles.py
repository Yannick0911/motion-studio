import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from align_subtitles import align_script_to_whisper, normalize_word, tokenize_script, words_to_review  # noqa: E402


def w(word, start, end, p=0.95):
    return {"word": word, "start": start, "end": end, "probability": p}


def test_normalize_unifies_typographic_apostrophe():
    assert normalize_word("l’IA") == normalize_word("l'IA") == "l'ia"


def test_normalize_strips_punctuation_and_case():
    assert normalize_word("Planaire,") == "planaire"
    assert normalize_word("« Salut »") == "salut"


def test_typographic_apostrophe_still_aligns_on_whisper_timing():
    script = tokenize_script("l’IA est là")
    whisper = [w(" l'IA", 0.0, 0.4), w(" est", 0.4, 0.6), w(" là", 0.6, 0.9)]
    caps = align_script_to_whisper(script, whisper)
    assert [c["startMs"] for c in caps] == [0, 400, 600]
    assert all(c["confidence"] > 0 for c in caps)  # not interpolated
    assert caps[0]["text"] == "l’IA"  # script spelling is preserved


def test_inserted_script_word_is_interpolated_and_flagged():
    script = tokenize_script("le ver plat vit")
    whisper = [w(" le", 0.0, 0.2), w(" plat", 0.5, 0.8), w(" vit", 0.8, 1.0)]
    caps = align_script_to_whisper(script, whisper)
    assert len(caps) == 4
    assert caps[1]["text"].strip() == "ver"
    assert caps[1]["confidence"] == 0  # interpolated => to review
    assert 200 <= caps[1]["startMs"] < caps[1]["endMs"] <= 500
    assert words_to_review(caps) == ["ver"]


def test_extra_whisper_word_is_dropped_script_wins():
    script = tokenize_script("coupe le ver")
    whisper = [w(" coupe", 0.0, 0.3), w(" euh", 0.3, 0.5), w(" le", 0.5, 0.7), w(" ver", 0.7, 1.0)]
    caps = align_script_to_whisper(script, whisper)
    assert [c["text"].strip() for c in caps] == ["coupe", "le", "ver"]


def test_empty_script_falls_back_to_whisper_words():
    whisper = [w(" bonjour", 0.0, 0.5), w(" monde", 0.5, 1.0)]
    caps = align_script_to_whisper([], whisper)
    assert [c["text"].strip() for c in caps] == ["bonjour", "monde"]


def test_timestamps_are_monotonic_and_positive():
    script = tokenize_script("un deux trois quatre cinq")
    whisper = [w(" un", 0.0, 0.2), w(" cinq", 0.9, 1.2)]
    caps = align_script_to_whisper(script, whisper)
    starts = [c["startMs"] for c in caps]
    assert starts == sorted(starts)
    assert all(c["endMs"] > c["startMs"] for c in caps)
