import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { noise2D } from "@remotion/noise";
import { FONT } from "../../design/fonts";
import { COLORS, EASE, SAFE_ZONE, TYPE, rgba } from "../../design/tokens";
import { handPath } from "./timing";

/** Center-anchored absolute box in safe-zone coordinates (880x1280). The transform stays last on purpose. */
export const Place: React.FC<{ x: number; y: number; width?: number; extra?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({
  x,
  y,
  width,
  extra = "",
  children,
  style,
}) => <div style={{ position: "absolute", left: x, top: y, width, ...style, transform: `translate(-50%, -50%) ${extra}` }}>{children}</div>;

const win = (frame: number, from: number, len: number) =>
  interpolate(frame, [from, from + len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE.out });

/** Near-black canvas with a faint drifting grid, a soft glow and a vignette. */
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
      <div
        style={{
          position: "absolute",
          left: 540 + noise2D("g", frame / 90, 0) * 220 - 600,
          top: 900 + noise2D("g", 0, frame / 90) * 260 - 600,
          width: 1200,
          height: 1200,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${rgba(COLORS.cyan, 0.1)} 0%, ${rgba(COLORS.cyan, 0)} 70%)`,
        }}
      />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 50%, ${rgba(COLORS.bg, 0.9)} 100%)` }} />
    </AbsoluteFill>
  );
};

/** Big white word that blurs in (local frame `from`), optionally leaves at `to`. */
export const Keyword: React.FC<{ text: string; from: number; to?: number; x?: number; y: number; size?: number; color?: string }> = ({
  text,
  from,
  to,
  x = 440,
  y,
  size = TYPE.keyword,
  color = COLORS.textStrong,
}) => {
  const frame = useCurrentFrame();
  if (frame < from || (to !== undefined && frame >= to)) return null;
  const p = win(frame, from, 6);
  return (
    <Place x={x} y={y} width={SAFE_ZONE.width - 40} extra={`scale(${0.9 + 0.1 * p})`}>
      <div
        style={{
          fontFamily: FONT.keyword,
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1.04,
          letterSpacing: "-0.02em",
          textAlign: "center",
          color,
          textShadow: `0 0 44px ${rgba(color, 0.5)}`,
          opacity: p,
          filter: `blur(${(1 - p) * 14}px)`,
        }}
      >
        {text}
      </div>
    </Place>
  );
};

/** Full safe-zone SVG layer for lines and circles. */
export const Layer: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={SAFE_ZONE.width} height={SAFE_ZONE.height} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
    {children}
  </svg>
);

/** Small red label with a thin line to a target point (tx, ty), drawn from local frame `from`. */
export const Annot: React.FC<{ text: string; x: number; y: number; tx: number; ty: number; from: number; to?: number }> = ({ text, x, y, tx, ty, from, to }) => {
  const frame = useCurrentFrame();
  if (frame < from || (to !== undefined && frame >= to)) return null;
  const p = win(frame, from, 8);
  const line = win(frame, from + 3, 10);
  const startY = ty > y ? y + TYPE.annotation * 0.75 : y - TYPE.annotation * 0.75;
  const ex = x + (tx - x) * line;
  const ey = startY + (ty - startY) * line;
  return (
    <>
      <Layer>
        <line x1={x} y1={startY} x2={ex} y2={ey} stroke={COLORS.accent} strokeWidth={4} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px ${rgba(COLORS.accent, 0.8)})` }} />
        <circle cx={tx} cy={ty} r={9 * line} fill={COLORS.accent} />
      </Layer>
      <Place x={x} y={y} width={SAFE_ZONE.width - 40}>
        <div
          style={{
            fontFamily: FONT.sans,
            fontWeight: 600,
            fontSize: TYPE.annotation,
            lineHeight: 1.05,
            textAlign: "center",
            color: COLORS.accent,
            textShadow: `0 0 26px ${rgba(COLORS.accent, 0.7)}`,
            opacity: p,
            filter: `blur(${(1 - p) * 8}px)`,
          }}
        >
          {text}
        </div>
      </Place>
    </>
  );
};

/** Red hand-drawn ellipse that draws itself from local frame `from`. */
export const HandCircle: React.FC<{ cx: number; cy: number; rx: number; ry: number; from: number; seed?: number; len?: number }> = ({
  cx,
  cy,
  rx,
  ry,
  from,
  seed = 1,
  len = 16,
}) => {
  const frame = useCurrentFrame();
  if (frame < from) return null;
  const p = win(frame, from, len);
  return (
    <Layer>
      <path
        d={handPath(cx, cy, rx, ry, seed)}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - p}
        fill="none"
        stroke={COLORS.accent}
        strokeWidth={8}
        strokeLinecap="round"
        style={{ filter: `drop-shadow(0 0 12px ${rgba(COLORS.accent, 0.85)})` }}
      />
    </Layer>
  );
};
