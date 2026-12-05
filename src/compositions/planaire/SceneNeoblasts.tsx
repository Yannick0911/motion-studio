import React from "react";
import { Check } from "lucide-react";
import { Easing, interpolate, interpolateColors, random, useCurrentFrame } from "remotion";
import { noise2D } from "@remotion/noise";
import { FONT } from "../../design/fonts";
import { COLORS, TYPE, rgba, safeZoneStyle } from "../../design/tokens";
import { At, Title, useBeatPulse } from "./ui";

const FIELD = { x: 20, y: 300, w: 840, h: 620 };
const CELL_R = 20;
const WOUND_X = 560; // field-relative x where the wound starts

type Pt = { x: number; y: number };

// Tissue: hex grid. Cells with x >= WOUND_X are destroyed by the "wound".
const TISSUE: Array<Pt & { inWound: boolean; i: number }> = [];
for (let row = 0; row < 11; row++) {
  for (let col = 0; col < 14; col++) {
    const x = 44 + col * 58 + (row % 2) * 29;
    const y = 40 + row * 50;
    if (x < FIELD.w - 24) TISSUE.push({ x, y, inWound: x >= WOUND_X, i: TISSUE.length });
  }
}

// 32 neoblasts scattered in the healthy tissue, 32 slots in the wound area.
const N = 32;
const SLOTS: Pt[] = [];
for (let row = 0; row < 8; row++) {
  for (let col = 0; col < 4; col++) SLOTS.push({ x: 578 + col * 62 + (row % 2) * 31, y: 74 + row * 66 });
}
const STARTS_PTS: Pt[] = Array.from({ length: N }, (_, i) => ({ x: 70 + random(`nx${i}`) * 440, y: 60 + random(`ny${i}`) * 500 }));
// Pair by vertical order so paths do not cross too much.
const sortedStarts = STARTS_PTS.map((p, i) => ({ ...p, i })).sort((a, b) => a.y - b.y);
const sortedSlots = SLOTS.map((p, i) => ({ ...p, i })).sort((a, b) => a.y - b.y || a.x - b.x);
const NEOBLASTS = sortedStarts.map((s, k) => ({ id: s.i, from: { x: s.x, y: s.y }, to: { x: sortedSlots[k].x, y: sortedSlots[k].y }, k }));

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Scene 4: neoblasts (adult stem cells) migrate to the wound and rebuild tissue. */
export const SceneNeoblasts: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = useBeatPulse(3);
  const fieldIn = interpolate(frame, [0, 18], [0, 1], { extrapolateRight: "clamp" });
  const woundLabel = interpolate(frame, [34, 44], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const rebuilt = interpolate(frame, [150, 160], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div style={safeZoneStyle}>
      <At x={440} y={70}>
        <Title text="LES NÉOBLASTES" startFrame={4} color={COLORS.cyan} />
      </At>
      <At x={440} y={170}>
        <Title text="cellules souches adultes" size={TYPE.body} color={COLORS.muted} startFrame={14} />
      </At>

      <div
        style={{
          position: "absolute",
          left: FIELD.x,
          top: FIELD.y,
          width: FIELD.w,
          height: FIELD.h,
          borderRadius: 36,
          border: `2px solid ${COLORS.border}`,
          backgroundColor: rgba(COLORS.surface, 0.75 * fieldIn),
          overflow: "hidden",
          opacity: fieldIn,
        }}
      >
        <svg width={FIELD.w} height={FIELD.h} style={{ position: "absolute", inset: 0 }}>
          {/* wound outline */}
          <rect
            x={WOUND_X - 26}
            y={22}
            width={FIELD.w - WOUND_X + 4}
            height={FIELD.h - 44}
            rx={26}
            fill="none"
            stroke={COLORS.magenta}
            strokeWidth={3}
            strokeDasharray="14 12"
            opacity={woundLabel * (1 - rebuilt)}
          />
          {/* healthy tissue (and cells destroyed by the wound) */}
          {TISSUE.map((c) => {
            const wob = noise2D(`t${c.i}`, frame / 80, 0) * 3;
            const gone = c.inWound ? interpolate(frame, [30 + (c.i % 7) * 2, 44 + (c.i % 7) * 2], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
            return <circle key={c.i} cx={c.x + wob} cy={c.y + wob} r={CELL_R * gone} fill={rgba(COLORS.cyan, 0.1)} stroke={rgba(COLORS.cyan, 0.35)} strokeWidth={2} />;
          })}
          {/* neoblasts: migrate then differentiate (cyan -> green, bigger) */}
          {NEOBLASTS.map((n) => {
            const t0 = 70 + n.k * 2.2;
            const travel = Easing.inOut(Easing.cubic)(clamp01((frame - t0) / 40));
            const arc = Math.sin(travel * Math.PI) * (n.k % 2 === 0 ? -50 : 50);
            const wx = noise2D(`w${n.id}`, frame / 40, 0) * 5;
            const wy = noise2D(`w${n.id}`, 0, frame / 40) * 5;
            const x = n.from.x + (n.to.x - n.from.x) * travel + wx;
            const y = n.from.y + (n.to.y - n.from.y) * travel + arc + wy;
            const diff = clamp01((frame - t0 - 36) / 12);
            const color = interpolateColors(diff, [0, 1], [COLORS.cyan, COLORS.green]);
            const r = 10 + 11 * diff;
            const pop = 1 + 0.25 * pulse * (1 - travel);
            return (
              <g key={n.id} style={{ filter: `drop-shadow(0 0 ${8 + 8 * (1 - diff)}px ${color})` }}>
                <circle cx={x} cy={y} r={r * pop} fill={color} opacity={0.95} />
              </g>
            );
          })}
        </svg>
      </div>

      <At x={FIELD.x + 700} y={FIELD.y - 4} style={{ opacity: woundLabel * (1 - rebuilt) }}>
        <div style={{ fontFamily: FONT.mono, fontWeight: 700, fontSize: TYPE.label, color: COLORS.magenta, whiteSpace: "nowrap" }}>BLESSURE</div>
      </At>
      <At x={FIELD.x + 700} y={FIELD.y - 4} style={{ opacity: rebuilt }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: FONT.mono, fontWeight: 700, fontSize: TYPE.label, color: COLORS.green, whiteSpace: "nowrap" }}>
          <Check size={TYPE.label + 4} /> RECONSTRUIT
        </div>
      </At>

      {/* legend */}
      <At x={440} y={FIELD.y + FIELD.h + 70}>
        <div style={{ display: "flex", gap: 44, fontFamily: FONT.sans, fontWeight: 600, fontSize: TYPE.label, color: COLORS.text, whiteSpace: "nowrap", opacity: fieldIn }}>
          <span style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <i style={{ width: 22, height: 22, borderRadius: 11, background: COLORS.cyan, boxShadow: `0 0 14px ${COLORS.cyan}` }} /> NÉOBLASTE
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <i style={{ width: 22, height: 22, borderRadius: 11, background: COLORS.green, boxShadow: `0 0 14px ${COLORS.green}` }} /> NOUVELLE CELLULE
          </span>
        </div>
      </At>
    </div>
  );
};
