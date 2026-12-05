import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { COLORS, EASE, SAFE_ZONE, rgba } from "../../design/tokens";
import { handPath } from "./timing";

/** Near-black canvas with a faint drifting grid and a vignette (reference: no colored glow). */
export const GridBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const line = rgba(COLORS.textStrong, 0.04);
  const drift = frame * 0.25;
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bg }}>
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${line} 2px, transparent 2px), linear-gradient(90deg, ${line} 2px, transparent 2px)`,
          backgroundSize: "120px 120px",
          backgroundPosition: `${drift}px ${drift}px`,
        }}
      />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 50%, ${rgba(COLORS.bg, 0.9)} 100%)` }} />
    </AbsoluteFill>
  );
};

/** Full safe-zone SVG layer for lines and circles. */
export const Layer: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={SAFE_ZONE.width} height={SAFE_ZONE.height} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
    {children}
  </svg>
);

/** Red hand-drawn ellipse that draws itself from local frame `from`. */
export const HandCircle: React.FC<{ cx: number; cy: number; rx: number; ry: number; from: number; seed?: number; len?: number; color?: string }> = ({
  cx,
  cy,
  rx,
  ry,
  from,
  seed = 1,
  len = 16,
  color = COLORS.accent,
}) => {
  const frame = useCurrentFrame();
  if (frame < from) return null;
  const p = interpolate(frame, [from, from + len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE.out });
  return (
    <Layer>
      <path
        d={handPath(cx, cy, rx, ry, seed)}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - p}
        fill="none"
        stroke={color}
        strokeWidth={8}
        strokeLinecap="round"
        style={{ filter: `drop-shadow(0 0 12px ${rgba(color, 0.85)})` }}
      />
    </Layer>
  );
};
