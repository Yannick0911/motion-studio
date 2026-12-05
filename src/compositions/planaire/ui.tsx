import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { LucideIcon } from "lucide-react";
import { FONT } from "../../design/fonts";
import { COLORS, SPRING, TYPE, rgba } from "../../design/tokens";
import { STARTS, BEATS_SEC } from "./script";
import { beatPulse } from "../../utils/motion";

/** Center-anchored absolute positioning in safe-zone coordinates (880x1280). */
export const At: React.FC<{ x: number; y: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  x,
  y,
  children,
  style,
}) => (
  <div style={{ position: "absolute", left: x, top: y, ...style, transform: `translate(-50%, -50%) ${style?.transform ?? ""}` }}>
    {children}
  </div>
);

/** Spring progress (0..1) that starts at `startFrame` of the local scene (0 before). */
export const useEntrance = (startFrame = 0, preset: keyof typeof SPRING = "punchy"): number => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: Math.max(0, frame - startFrame), fps, config: SPRING[preset] });
};

/** Beat pulse (0..1) using the ABSOLUTE frame of the video (scene-local frame + scene start). */
export const useBeatPulse = (sceneIndex: number, decayMs = 300): number => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return beatPulse(frame + STARTS[sceneIndex], fps, BEATS_SEC, decayMs);
};

export const Title: React.FC<{
  text: string;
  color?: string;
  size?: number;
  startFrame?: number;
}> = ({ text, color = COLORS.textStrong, size = TYPE.title, startFrame = 0 }) => {
  const frame = useCurrentFrame();
  const p = useEntrance(startFrame);
  if (frame < startFrame) return null;
  return (
    <div
      style={{
        fontFamily: FONT.display,
        fontSize: size,
        fontWeight: 700,
        lineHeight: 1.05,
        letterSpacing: "-0.02em",
        whiteSpace: "nowrap",
        textAlign: "center",
        color,
        textShadow: `0 0 40px ${rgba(color, 0.45)}`,
        opacity: interpolate(p, [0, 0.6], [0, 1], { extrapolateRight: "clamp" }),
        transform: `translateY(${(1 - p) * 40}px) scale(${0.92 + 0.08 * p})`,
      }}
    >
      {text}
    </div>
  );
};

export const Chip: React.FC<{
  icon: LucideIcon;
  text: string;
  color: string;
  startFrame?: number;
}> = ({ icon: Icon, text, color, startFrame = 0 }) => {
  const frame = useCurrentFrame();
  const p = useEntrance(startFrame);
  if (frame < startFrame) return null;
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 14,
        padding: "16px 28px",
        borderRadius: 999,
        border: `2px solid ${rgba(color, 0.7)}`,
        backgroundColor: rgba(COLORS.surface, 0.9),
        boxShadow: `0 0 28px ${rgba(color, 0.25)}`,
        color: COLORS.textStrong,
        fontFamily: FONT.sans,
        fontWeight: 700,
        fontSize: TYPE.label,
        letterSpacing: "0.02em",
        whiteSpace: "nowrap",
        opacity: interpolate(p, [0, 0.5], [0, 1], { extrapolateRight: "clamp" }),
        transform: `scale(${0.7 + 0.3 * p})`,
      }}
    >
      <Icon size={TYPE.label + 4} color={color} />
      <span>{text}</span>
    </div>
  );
};
