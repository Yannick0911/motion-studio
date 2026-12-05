import React from "react";
import { Ban, Brain, Eye, Utensils, type LucideIcon } from "lucide-react";
import { interpolate, useCurrentFrame } from "remotion";
import { COLORS, rgba, safeZoneStyle } from "../../design/tokens";
import { Planarian } from "./Planarian";
import { ART_CENTER_Y } from "./script";
import { At, Chip, Title, useBeatPulse, useEntrance } from "./ui";

const L = 720;
const T = 130;
const CX = 440;
const WORM_Y = ART_CENTER_Y + 20;
const sx = (u: number) => CX - L / 2 + u * L;

type Callout = {
  icon: LucideIcon;
  text: string;
  color: string;
  start: number;
  /** anchor on the worm */
  ax: number;
  ay: number;
  /** label center */
  lx: number;
  ly: number;
  align: "left" | "right";
};

const CALLOUTS: Callout[] = [
  { icon: Brain, text: "CERVEAU À 2 LOBES", color: COLORS.magenta, start: 14, ax: sx(0.8), ay: WORM_Y + 62, lx: 665, ly: 850, align: "right" },
  { icon: Eye, text: "2 YEUX SIMPLES", color: COLORS.cyan, start: 80, ax: sx(0.875), ay: WORM_Y - 48, lx: 690, ly: 470, align: "right" },
  { icon: Utensils, text: "BOUCHE AU VENTRE", color: COLORS.amber, start: 128, ax: sx(0.5), ay: WORM_Y + 40, lx: 440, ly: 975, align: "left" },
  { icon: Ban, text: "PAS D'ANUS", color: COLORS.green, start: 166, ax: sx(0.06), ay: WORM_Y - 4, lx: 200, ly: 470, align: "left" },
];

/** Scene 5: weird anatomy with leader-line callouts. */
export const SceneAnatomy: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = useBeatPulse(4);
  const enter = useEntrance(0, "smooth");

  return (
    <div style={safeZoneStyle}>
      <At x={440} y={80}>
        <Title text="ANATOMIE BIZARRE" startFrame={4} />
      </At>

      <At x={CX} y={WORM_Y} style={{ opacity: Math.min(1, enter * 1.6), transform: `scale(${0.8 + 0.2 * enter})` }}>
        <Planarian
          length={L}
          thickness={T}
          phase={frame * 0.16}
          amplitude={16}
          brain={frame >= 14}
          pharynx={frame >= 128}
          glow={16 + 12 * pulse}
        />
      </At>

      <svg width={880} height={1280} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {CALLOUTS.map((c) => {
          const p = interpolate(frame, [c.start, c.start + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const toY = c.ly + (c.ly > WORM_Y ? -40 : 40);
          const toX = c.ax;
          return (
            <g key={c.text} opacity={p}>
              <line x1={c.ax} y1={c.ay} x2={toX} y2={c.ay + (toY - c.ay) * p} stroke={c.color} strokeWidth={3} />
              <circle cx={c.ax} cy={c.ay} r={9} fill={c.color} style={{ filter: `drop-shadow(0 0 8px ${rgba(c.color, 0.9)})` }} />
            </g>
          );
        })}
      </svg>

      {CALLOUTS.map((c) => (
        <div
          key={`l-${c.text}`}
          style={{
            position: "absolute",
            top: c.ly - 36,
            ...(c.align === "right" ? { right: 880 - (c.lx + 205) } : { left: c.lx - 205 }),
          }}
        >
          <Chip icon={c.icon} text={c.text} color={c.color} startFrame={c.start + 6} />
        </div>
      ))}
    </div>
  );
};
