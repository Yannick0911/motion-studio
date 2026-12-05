import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { COLORS, EASE, TYPE, rgba, safeZoneStyle } from "../../design/tokens";
import { FONT } from "../../design/fonts";
import { Planarian } from "../planaire/Planarian";
import { Annot, Keyword, Layer, Place } from "./parts";
import { CUE, SCENE_FRAMES, SCENE } from "./script";

const L = 700;
const T = 170;
const ART_Y = 780;
const BAR = { x0: 140, x1: 740, y: 1150 } as const;

/** Scene 2: portrait. What a planarian is: flat, freshwater, mm to cm (R4, R5, R6). */
export const ScenePortrait: React.FC = () => {
  const frame = useCurrentFrame();
  const { kw, flat, water, scale } = CUE.portrait;
  const zoom = interpolate(frame, [0, SCENE_FRAMES[SCENE.portrait]], [1, 1.06]);
  const enter = interpolate(frame, [0, 14], [0, 1], { extrapolateRight: "clamp", easing: EASE.out });
  const bar = interpolate(frame, [scale, scale + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE.out });
  const label = (text: string, x: number): React.ReactNode => (
    <Place x={x} y={BAR.y + 62} style={{ opacity: bar }}>
      <div style={{ fontFamily: FONT.mono, fontWeight: 700, fontSize: TYPE.body, color: COLORS.accent, textShadow: `0 0 20px ${rgba(COLORS.accent, 0.7)}` }}>{text}</div>
    </Place>
  );

  return (
    <div style={safeZoneStyle}>
      <Keyword text="La planaire" from={kw} y={430} />
      <Place x={440} y={ART_Y} width={L} extra={`scale(${zoom * (0.85 + 0.15 * enter)})`} style={{ opacity: enter }}>
        <Planarian length={L} thickness={T} phase={frame * 0.2} amplitude={26} glow={24} />
      </Place>
      <Annot text="eau douce" x={440} y={585} tx={440} ty={ART_Y - 95} from={water} />
      <Annot text="ver plat" x={260} y={1010} tx={380} ty={ART_Y + 80} from={flat} />
      {frame >= scale ? (
        <>
          <Layer>
            <line x1={BAR.x0} y1={BAR.y} x2={BAR.x0 + (BAR.x1 - BAR.x0) * bar} y2={BAR.y} stroke={COLORS.accent} strokeWidth={5} strokeLinecap="round" />
            {[BAR.x0, BAR.x1].map((x) => (
              <line key={x} x1={x} y1={BAR.y - 18} x2={x} y2={BAR.y + 18} stroke={COLORS.accent} strokeWidth={5} strokeLinecap="round" opacity={bar} />
            ))}
          </Layer>
          {label("mm", BAR.x0)}
          {label("cm", BAR.x1)}
        </>
      ) : null}
    </div>
  );
};
