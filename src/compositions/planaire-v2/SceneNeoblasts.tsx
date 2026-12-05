import React from "react";
import { interpolate, random, useCurrentFrame } from "remotion";
import { COLORS, EASE, rgba, safeZoneStyle } from "../../design/tokens";
import { planarianGeometry } from "../../utils/planarian";
import { Planarian } from "../planaire/Planarian";
import { Annot, Keyword, Place } from "./parts";
import { CUE } from "./script";

const L = 760;
const T = 190;
const ART_Y = 740;
const PAD = T + 0 + 40;
const COUNT = 36;
const geo = planarianGeometry({ length: L, thickness: T, phase: 0, amplitude: 0, segments: 72 });
const DOTS = Array.from({ length: COUNT }, (_, i) => {
  const p = geo.at(0.12 + 0.76 * random(`nb-u-${i}`));
  return { x: p.x, y: (random(`nb-v-${i}`) - 0.5) * 0.7 * p.width, r: 8 + random(`nb-r-${i}`) * 6 };
});
const nearest = (u: number) => DOTS.reduce((best, d, i) => (Math.abs(d.x - u * L) < Math.abs(DOTS[best].x - u * L) ? i : best), 0);
const dotXY = (i: number) => ({ x: 440 - L / 2 + DOTS[i].x, y: ART_Y + DOTS[i].y });

/** Scene 5: neoblasts, the adult stem cells that light up inside the body (R4, R5, R6). */
export const SceneNeoblasts: React.FC = () => {
  const frame = useCurrentFrame();
  const { kw, stem, adult } = CUE.neo;
  const enter = interpolate(frame, [0, 14], [0, 1], { extrapolateRight: "clamp", easing: EASE.out });
  const a = dotXY(nearest(0.3));
  const b = dotXY(nearest(0.68));
  return (
    <div style={safeZoneStyle}>
      <Keyword text="Son secret" from={4} to={kw} y={430} />
      <Keyword text="les néoblastes" from={kw} y={430} />
      <Place x={440} y={ART_Y} width={L} extra={`scale(${0.9 + 0.1 * enter})`} style={{ opacity: enter }}>
        <div style={{ position: "relative", width: L, height: PAD * 2 }}>
          <Planarian length={L} thickness={T} phase={0} amplitude={0} gut={false} glow={16} />
          <svg width={L} height={PAD * 2} viewBox={`0 ${-PAD} ${L} ${PAD * 2}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            {DOTS.map((d, i) => {
              const on = interpolate(frame, [kw + 4 + i * 2, kw + 12 + i * 2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              const tw = 0.75 + 0.25 * Math.sin(frame / 6 + i);
              return <circle key={i} cx={d.x} cy={d.y} r={d.r * on} fill={COLORS.amber} opacity={tw * on} style={{ filter: `drop-shadow(0 0 10px ${rgba(COLORS.amber, 0.9)})` }} />;
            })}
          </svg>
        </div>
      </Place>
      <Annot text="cellules souches" x={260} y={1010} tx={a.x} ty={a.y + 6} from={stem} />
      <Annot text="chez l'adulte" x={620} y={1150} tx={b.x} ty={b.y + 6} from={adult} />
    </div>
  );
};
