import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { noise2D } from "@remotion/noise";
import { FONT } from "../../design/fonts";
import { COLORS, TYPE, safeZoneStyle } from "../../design/tokens";
import { stagger } from "../../utils/motion";
import { Planarian } from "./Planarian";
import { ART_CENTER_Y } from "./script";
import { At, Title, useBeatPulse, useEntrance } from "./ui";

const LINES = [
  { text: "UN VER PLAT.", color: COLORS.cyan },
  { text: "ZÉRO CŒUR.", color: COLORS.magenta },
  { text: "RÉGÉNÉRATION", color: COLORS.green },
  { text: "TOTALE.", color: COLORS.green },
];

/** Scene 6: outro. Punchline stack and a swimming worm. */
export const SceneOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = useBeatPulse(5);
  const wormIn = useEntrance(30, "smooth");
  const drift = noise2D("outro", frame / 60, 0) * 40;
  const tag = interpolate(frame, [64, 76], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div style={safeZoneStyle}>
      {LINES.map((l, i) => (
        <At key={l.text} x={440} y={110 + i * 120}>
          <Title text={l.text} size={TYPE.hook} color={l.color} startFrame={6 + stagger(i, 9)} />
        </At>
      ))}
      <At x={440 + drift} y={ART_CENTER_Y + 150} style={{ opacity: Math.min(1, wormIn * 1.6), transform: `scale(${0.8 + 0.2 * wormIn})` }}>
        <Planarian length={620} thickness={108} phase={frame * 0.2} amplitude={34} pharynx glow={18 + 16 * pulse} />
      </At>
      <At x={440} y={ART_CENTER_Y + 330} style={{ opacity: tag }}>
        <div style={{ fontFamily: FONT.mono, fontSize: TYPE.label, color: COLORS.muted, whiteSpace: "nowrap" }}>LA PLANAIRE · le ver qui se reconstruit</div>
      </At>
    </div>
  );
};
