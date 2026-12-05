import { spring } from "remotion";
import { SAFE_ZONE, SPRING } from "../design/tokens";

// Backwards-compatible re-exports: values now live in src/design/tokens.ts
export { SAFE_ZONE };
export const SPRING_PRESETS = SPRING;

export function useSnappySpring(
  frame: number,
  fps: number,
  delayFrames = 0,
  preset: keyof typeof SPRING = "snappy"
): number {
  return spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config: SPRING[preset],
  });
}

/** Frames elapsed since the last beat (Infinity before the first beat / without beats). */
export function framesSinceLastBeat(frame: number, fps: number, beatTimestampsSec: number[]): number {
  const currentSec = frame / fps;
  let last = -Infinity;
  for (const t of beatTimestampsSec) {
    if (t <= currentSec + 1e-9 && t > last) last = t;
  }
  if (last === -Infinity) return Infinity;
  return Math.round((currentSec - last) * fps);
}

/** Delay in frames of item `index` in a staggered entrance. */
export function stagger(index: number, stepFrames: number, startFrames = 0): number {
  return startFrames + index * stepFrames;
}
