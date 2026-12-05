import React from "react";
import { Ban, Droplets, HeartOff, Ruler } from "lucide-react";
import { interpolate, useCurrentFrame } from "remotion";
import { noise2D } from "@remotion/noise";
import { FONT } from "../../design/fonts";
import { COLORS, TYPE, rgba, safeZoneStyle } from "../../design/tokens";
import { stagger } from "../../utils/motion";
import { Planarian } from "./Planarian";
import { At, Chip, Title, useBeatPulse, useEntrance } from "./ui";

const L = 640;
const WORM_Y = 540;

/** Scene 2: portrait. Name, real size bracket, four facts. */
export const ScenePortrait: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = useBeatPulse(1);
  const enter = useEntrance(10, "smooth");
  const drift = noise2D("portrait", frame / 70, 0) * 36;
  const bracket = interpolate(frame, [50, 80], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const subtitle = useEntrance(16);

  const facts = [
    { icon: Droplets, text: "EAU DOUCE", color: COLORS.cyan },
    { icon: Ruler, text: "CORPS PLAT", color: COLORS.amber },
    { icon: HeartOff, text: "SANS CŒUR", color: COLORS.magenta },
    { icon: Ban, text: "SANS POUMONS", color: COLORS.green },
  ];

  return (
    <div style={safeZoneStyle}>
      <At x={440} y={70}>
        <Title text="LA PLANAIRE" size={TYPE.hook} color={COLORS.textStrong} startFrame={4} />
      </At>
      <At x={440} y={178} style={{ opacity: subtitle }}>
        <div style={{ fontFamily: FONT.sans, fontWeight: 600, fontSize: TYPE.body, color: COLORS.muted, whiteSpace: "nowrap" }}>
          ver plat · Plathelminthe
        </div>
      </At>

      <At x={440 + drift} y={WORM_Y} style={{ opacity: Math.min(1, enter * 1.6), transform: `scale(${0.75 + 0.25 * enter})` }}>
        <Planarian length={L} thickness={112} phase={frame * 0.18} amplitude={30} pharynx glow={16 + 14 * pulse} />
      </At>

      {/* size bracket */}
      <svg width={880} height={1280} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <g stroke={COLORS.muted} strokeWidth={3} opacity={bracket} fill="none">
          <path d={`M120 ${WORM_Y + 120} v18 h${640 * bracket} v-18`} />
        </g>
      </svg>
      <At x={440} y={WORM_Y + 178} style={{ opacity: bracket }}>
        <div style={{ fontFamily: FONT.mono, fontSize: TYPE.label, color: COLORS.muted, whiteSpace: "nowrap" }}>
          quelques mm → quelques cm
        </div>
      </At>

      {facts.map((f, i) => (
        <At key={f.text} x={i % 2 === 0 ? 235 : 645} y={i < 2 ? 830 : 940}>
          <Chip icon={f.icon} text={f.text} color={f.color} startFrame={100 + stagger(i, 10)} />
        </At>
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1010, height: 2, background: rgba(COLORS.border, 0) }} />
    </div>
  );
};
