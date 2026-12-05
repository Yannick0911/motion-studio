import { spring, type SpringConfig } from "remotion";

export const SAFE_ZONE = {
  width: 900,
  height: 1500,
  marginX: 90,
  marginY: 210,
} as const;

export const SPRING_PRESETS: Record<string, Partial<SpringConfig>> = {
  snappy: { damping: 20, stiffness: 240, mass: 0.8 },
  smooth: { damping: 24, stiffness: 140, mass: 1.0 },
  punchy: { damping: 14, stiffness: 280, mass: 0.7 },
};

export function useSnappySpring(
  frame: number,
  fps: number,
  delayFrames = 0,
  preset: keyof typeof SPRING_PRESETS = "snappy"
): number {
  return spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config: SPRING_PRESETS[preset],
  });
}

export function isBeatFrame(
  frame: number,
  fps: number,
  beatTimestampsSec: number[],
  toleranceFrames = 2
): boolean {
  const currentSec = frame / fps;
  const tolSec = toleranceFrames / fps;
  return beatTimestampsSec.some((t) => Math.abs(currentSec - t) <= tolSec);
}
