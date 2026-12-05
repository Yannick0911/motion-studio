import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from voice_planaire_v2 import slot_frames, starts_frames  # noqa: E402


def test_slot_frames_rounds_up_voice_plus_lead_plus_tail():
    # 1000 ms voice + 200 lead + 400 tail = 1600 ms = 48 frames @30
    assert slot_frames([1000], [200], [400], 30) == [48]
    # 1010 ms + 200 + 400 = 1610 ms = 48.3 -> 49
    assert slot_frames([1010], [200], [400], 30) == [49]


def test_starts_are_cumulative_frames():
    assert starts_frames([48, 100, 30]) == [0, 48, 148]
