import type { Caption } from "@remotion/captions";
import { random } from "remotion";

/**
 * Scene i lasts its voice slot plus the transition overlap (except the last scene), so that scene i starts
 * exactly at the cumulative slot frames and the total equals the sum of the slots.
 */
export function sceneFramesFromSlots(slotFrames: number[], overlap: number): number[] {
  return slotFrames.map((f, i) => (i < slotFrames.length - 1 ? f + overlap : f));
}

/** Closed, slightly irregular ellipse (hand-drawn look). Deterministic per seed. */
export function handPath(cx: number, cy: number, rx: number, ry: number, seed: number, points = 28): string {
  const pts = Array.from({ length: points }, (_, i) => {
    const a = (i / points) * Math.PI * 2;
    const k = 1 + (random(`hand-${seed}-${i}`) - 0.5) * 0.08;
    return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k] as const;
  });
  return pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ") + " Z";
}

/** Captions whose start falls in [fromMs, toMs). */
export function wordsInRange(captions: Caption[], fromMs: number, toMs: number): Caption[] {
  return captions.filter((c) => c.startMs >= fromMs && c.startMs < toMs);
}
