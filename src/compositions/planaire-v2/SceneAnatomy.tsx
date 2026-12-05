import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, EASE, SPRING, safeZoneStyle } from "../../design/tokens";
import { planarianGeometry } from "../../utils/planarian";
import { Planarian } from "../planaire/Planarian";
import { Annot, HandCircle, Keyword, Place } from "./parts";
import { CUE } from "./script";

const L = 760;
const T = 170;
const ART_Y = 780;
const LEFT = 440 - L / 2;
const geo = planarianGeometry({ length: L, thickness: T, phase: 0, amplitude: 0 });
const pt = (u: number) => ({ x: LEFT + geo.at(u).x, y: ART_Y + geo.at(u).y });

/** Scene 6: anatomy, one organ per spoken phrase (R4, R5, R6, R9). */
export const SceneAnatomy: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { brain, eyes, mouth, anus, heart } = CUE.anatomy;
  const enter = interpolate(frame, [0, 14], [0, 1], { extrapolateRight: "clamp", easing: EASE.out });
  const eyePop = frame < eyes ? 0 : spring({ frame: frame - eyes, fps, config: SPRING.punchy });
  const head = pt(0.8);
  const eye = pt(0.875);
  const gut = pt(0.5);
  const tail = pt(0.02);
  return (
    <div style={safeZoneStyle}>
      <Keyword text="Un cerveau" from={brain} to={eyes} y={430} />
      <Keyword text="Deux yeux" from={eyes} to={mouth} y={430} />
      <Keyword text="Une bouche" from={mouth} to={anus} y={430} />
      <Keyword text="Pas d'anus" from={anus} to={heart} y={430} />
      <Keyword text="Ni cœur ni poumons" from={heart} y={430} size={96} color={COLORS.cyan} />

      <Place x={440} y={ART_Y} width={L} extra={`scale(${0.9 + 0.1 * enter})`} style={{ opacity: enter }}>
        <Planarian length={L} thickness={T} phase={frame * 0.16} amplitude={0} brain={frame >= brain} eyes={eyePop} pharynx={frame >= mouth} glow={20} />
      </Place>

      <Annot text="2 lobes" x={560} y={600} tx={head.x} ty={head.y - 20} from={brain + 6} to={eyes} />
      <Annot text="ocelles" x={640} y={1010} tx={eye.x} ty={eye.y + 24} from={eyes + 6} to={mouth} />
      <Annot text="pharynx" x={330} y={1010} tx={gut.x} ty={gut.y + 30} from={mouth + 6} to={anus} />
      <HandCircle cx={tail.x + 60} cy={tail.y} rx={95} ry={85} from={anus + 4} seed={7} />
    </div>
  );
};
