import type { Caption } from "@remotion/captions";

/** Absolute start frame of each scene in a TransitionSeries (consecutive scenes overlap by `overlap`). */
export function sceneStarts(durations: number[], overlap: number): number[] {
  const starts: number[] = [];
  durations.forEach((d, i) => {
    starts.push(i === 0 ? 0 : starts[i - 1] + durations[i - 1] - overlap);
  });
  return starts;
}

export function totalDuration(durations: number[], overlap: number): number {
  const sum = durations.reduce((a, b) => a + b, 0);
  return sum - Math.max(0, durations.length - 1) * overlap;
}

/** Evenly spaced beat timestamps (seconds) for a fixed-tempo track. */
export function beatsFromBpm(bpm: number, durationSec: number, offsetSec = 0): number[] {
  const period = 60 / bpm;
  const beats: number[] = [];
  for (let k = 0; offsetSec + k * period < durationSec - 1e-9; k++) {
    beats.push(Math.round((offsetSec + k * period) * 1e6) / 1e6);
  }
  return beats;
}

export interface TimedLine {
  text: string;
  startMs: number;
  endMs: number;
}

/**
 * Builds @remotion/captions words from timed lines when there is no voice-over to align.
 * Words share the line window proportionally to their length (same shape as subtitles.json).
 */
export function captionsFromLines(lines: TimedLine[]): Caption[] {
  const out: Caption[] = [];
  for (const line of lines) {
    const words = line.text.split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;
    const weights = words.map((w) => Math.max(w.length, 2));
    const total = weights.reduce((a, b) => a + b, 0);
    const span = line.endMs - line.startMs;
    let acc = 0;
    words.forEach((word, i) => {
      const startMs = line.startMs + Math.round((acc / total) * span);
      acc += weights[i];
      const endMs = i === words.length - 1 ? line.endMs : line.startMs + Math.round((acc / total) * span);
      out.push({
        text: out.length === 0 ? word : ` ${word}`,
        startMs,
        endMs,
        timestampMs: Math.round((startMs + endMs) / 2),
        confidence: 1,
      });
    });
  }
  return out;
}
