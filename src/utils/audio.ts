import type { Caption } from "@remotion/captions";
import { interpolate } from "remotion";

/** Merge words closer than `gapMs` into speech intervals [startMs, endMs]. */
export function speechIntervals(captions: Caption[], gapMs = 400): Array<[number, number]> {
  const sorted = [...captions].sort((a, b) => a.startMs - b.startMs);
  const out: Array<[number, number]> = [];
  for (const c of sorted) {
    const last = out[out.length - 1];
    if (last && c.startMs - last[1] <= gapMs) {
      last[1] = Math.max(last[1], c.endMs);
    } else {
      out.push([c.startMs, c.endMs]);
    }
  }
  return out;
}

export interface DuckingOptions {
  /** Music volume while the voice speaks. */
  low?: number;
  /** Music volume in silence. */
  high?: number;
  /** Ramp length (ms) before and after each speech interval. */
  rampMs?: number;
  /** Words closer than this are one speech interval. */
  gapMs?: number;
}

/** Deterministic music ducking: pure function of the frame and the captions. */
export function duckingVolume(
  frame: number,
  fps: number,
  captions: Caption[],
  { low = 0.15, high = 0.5, rampMs = 200, gapMs = 400 }: DuckingOptions = {}
): number {
  const intervals = speechIntervals(captions, gapMs);
  if (intervals.length === 0) return high;
  const t = (frame / fps) * 1000;
  let distance = Infinity;
  for (const [s, e] of intervals) {
    const d = t < s ? s - t : t > e ? t - e : 0;
    if (d < distance) distance = d;
  }
  return interpolate(distance, [0, rampMs], [low, high], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}
