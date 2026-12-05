/**
 * Single source of truth for every visual value of Motion Studio.
 * Docs and agents must REFERENCE this file instead of copying values.
 */
import type { CSSProperties } from "react";
import { Easing, type SpringConfig } from "remotion";

export const VIDEO = { fps: 30, width: 1080, height: 1920 } as const;

/**
 * Conservative multi-platform safe zone (TikTok, Reels, Shorts), 880x1280.
 * - top 220: profile/search bar
 * - bottom 420: caption + sound bar (310-320 typical, up to 420 on boosted content)
 * - right 140: like/comment/share column (~120 on TikTok)
 * Third-party measurements, no official pixel spec: validate with a draft upload.
 */
export const SAFE_ZONE = {
  top: 220,
  bottom: 420,
  left: 60,
  right: 140,
  width: 880,
  height: 1280,
} as const;

export const safeZoneStyle: CSSProperties = {
  position: "absolute",
  top: SAFE_ZONE.top,
  bottom: SAFE_ZONE.bottom,
  left: SAFE_ZONE.left,
  right: SAFE_ZONE.right,
};

export const COLORS = {
  bg: "#05070A",
  surface: "#161B22",
  terminal: "#090D12",
  border: "#30363D",
  text: "#E6EDF3",
  textStrong: "#F0F6FC",
  muted: "#8B949E",
  dim: "#484F58",
  cyan: "#00F0FF",
  green: "#39FF14",
  magenta: "#FF2E97",
  amber: "#FFB800",
  /** Single text accent of the v2 style (annotations, hand-drawn circles). */
  accent: "#D32429",
  /** Off-white of the reference keywords and formulas (v2). */
  ink: "#EAEAE9",
} as const;

/** Canvas px. A 1080px canvas shows at ~0.36pt/px on a phone: never go below these. */
export const TYPE = {
  hook: 96,
  /** v2 kinetic keyword, about 5.6 % of the canvas height. */
  keyword: 108,
  /** v2 red annotation, about 3.3 % of the canvas height. */
  annotation: 64,
  /** v2 formula or big number, about 7 % of the canvas height. */
  formula: 134,
  title: 72,
  caption: 68,
  body: 44,
  code: 34,
  label: 28,
} as const;

export const SPRING: Record<"snappy" | "smooth" | "punchy" | "gentle", Partial<SpringConfig>> = {
  snappy: { damping: 20, stiffness: 240, mass: 0.8 },
  smooth: { damping: 24, stiffness: 140, mass: 1.0 },
  punchy: { damping: 14, stiffness: 280, mass: 0.7 },
  gentle: { damping: 30, stiffness: 90, mass: 1.2 },
};

export const EASE = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  anticipate: Easing.bezier(0.36, 0, 0.66, -0.56),
  /** Whip easing: abrupt start, soft landing. */
  whip: Easing.bezier(0.7, 0, 0.2, 1),
} as const;

/**
 * v2 motion, measured frame by frame on the inspiration (docs/inspiration-analysis.md section 10).
 * enter: cut-out arriving with motion blur; exit: whip out; draw: hand circle or line; typeCps: typed text.
 */
export const MOTION = {
  enterMs: 300,
  exitMs: 170,
  drawMs: 240,
  typeCps: 24,
  pushInPerSec: 0.04,
  /** Directional blur (px) per px of movement in one frame. */
  blurPerPx: 0.3,
} as const;

/** Standard durations, fps independent. */
export const DUR_MS = { xs: 100, s: 200, m: 300, l: 500, xl: 800, whip: 270 } as const;

export function framesFor(ms: number, fps: number = VIDEO.fps): number {
  return Math.max(1, Math.round((ms / 1000) * fps));
}

/** "#RRGGBB" + alpha -> "rgba(r, g, b, a)". */
export function rgba(hex: string, alpha: number): string {
  const n = parseInt(hex.replace("#", ""), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}
