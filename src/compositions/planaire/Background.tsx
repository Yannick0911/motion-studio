import React from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { noise2D } from "@remotion/noise";
import { COLORS, VIDEO, rgba } from "../../design/tokens";
import { beatPulse } from "../../utils/motion";

const BUBBLES = Array.from({ length: 18 }, (_, i) => ({
  x: random(`bx${i}`) * VIDEO.width,
  y0: random(`by${i}`) * VIDEO.height,
  r: 6 + random(`br${i}`) * 22,
  speed: 0.6 + random(`bs${i}`) * 1.4,
  wobble: 10 + random(`bw${i}`) * 30,
}));

/** Underwater dark-mode backdrop: drifting neon glows (noise), rising bubbles, beat-reactive intensity. */
export const Background: React.FC<{ beatsSec: number[] }> = ({ beatsSec }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pulse = beatPulse(frame, fps, beatsSec, 300);
  const t = frame / 60;

  const glow = (seed: string, color: string, baseX: number, baseY: number, size: number) => {
    const nx = noise2D(seed, t, 0) * 160;
    const ny = noise2D(seed, 0, t) * 200;
    return (
      <div
        style={{
          position: "absolute",
          left: baseX + nx - size / 2,
          top: baseY + ny - size / 2,
          width: size,
          height: size,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${rgba(color, 0.16 + pulse * 0.06)} 0%, ${rgba(color, 0)} 70%)`,
        }}
      />
    );
  };

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bg }}>
      {glow("a", COLORS.cyan, 250, 500, 1000)}
      {glow("b", COLORS.magenta, 850, 1500, 1100)}
      {glow("c", COLORS.green, 200, 1750, 800)}
      <svg width={VIDEO.width} height={VIDEO.height} style={{ position: "absolute", inset: 0 }}>
        {BUBBLES.map((b, i) => {
          const y = (((b.y0 - frame * b.speed) % (VIDEO.height + 80)) + VIDEO.height + 80) % (VIDEO.height + 80) - 40;
          const x = b.x + Math.sin(frame / 30 + i) * b.wobble;
          return <circle key={i} cx={x} cy={y} r={b.r} fill="none" stroke={rgba(COLORS.cyan, 0.22)} strokeWidth={2} />;
        })}
      </svg>
      <AbsoluteFill
        style={{ background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, ${rgba(COLORS.bg, 0.85)} 100%)` }}
      />
    </AbsoluteFill>
  );
};
