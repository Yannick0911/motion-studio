import React from "react";
import { Scissors } from "lucide-react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, EASE, SPRING, rgba, safeZoneStyle } from "../../design/tokens";
import { Planarian } from "../planaire/Planarian";
import { Annot, HandCircle, Keyword, Place } from "./parts";
import { CUE } from "./script";

const L = 700;
const T = 170;
const ART_Y = 780;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Scene 1: hook. One worm, a scissors line, two living worms (R2, R4, R6, R7). */
export const SceneHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { cut, kwA, kwB, kwC } = CUE.hook;
  const enter = spring({ frame, fps, config: SPRING.smooth });
  const lineP = interpolate(frame, [cut - 16, cut], [0, 1], { ...clamp, easing: EASE.inOut });
  const lineFade = interpolate(frame, [cut, cut + 6], [1, 0], clamp);
  const split = frame < cut ? 0 : spring({ frame: frame - cut, fps, config: SPRING.punchy });
  const flash = frame < cut ? 0 : interpolate(frame, [cut, cut + 9], [0.28, 0], { ...clamp, easing: Easing.out(Easing.quad) });
  const wound = interpolate(frame, [cut, cut + 6, cut + 50], [0, 1, 0.45], clamp);
  const worm = { length: L, thickness: T, phase: frame * 0.22, amplitude: 34 * (1 - 0.45 * split), glow: 22 };

  return (
    <div style={safeZoneStyle}>
      <Keyword text="Coupe ce ver" from={kwA} to={kwB} y={430} />
      <Keyword text="Pas deux moitiés mortes" from={kwB} to={kwC} y={430} />
      <Keyword text="2 vers vivants" from={kwC} y={430} color={COLORS.cyan} />

      <Place x={440} y={ART_Y} width={L} extra={`scale(${0.7 + 0.3 * enter})`} style={{ opacity: Math.min(1, enter * 1.6) }}>
        {frame < cut ? (
          <Planarian {...worm} />
        ) : (
          <div style={{ position: "relative", width: L, height: 1 }}>
            <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(${-44 * split}px, ${46 * split}px) rotate(${-6 * split}deg)` }}>
              <div style={{ transform: "translateY(-50%)" }}>
                <Planarian {...worm} clip={[0, 0.5]} woundEnd={wound} />
              </div>
            </div>
            <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(${44 * split}px, ${-46 * split}px) rotate(${6 * split}deg)` }}>
              <div style={{ transform: "translateY(-50%)" }}>
                <Planarian {...worm} clip={[0.5, 1]} woundStart={wound} />
              </div>
            </div>
          </div>
        )}
      </Place>

      <div style={{ position: "absolute", left: 440, top: ART_Y - 250, opacity: lineFade }}>
        <div style={{ width: 0, height: 500 * lineP, borderLeft: `4px dashed ${COLORS.magenta}` }} />
        <div style={{ position: "absolute", left: -22, top: 500 * lineP - 10, transform: "rotate(90deg)", filter: `drop-shadow(0 0 10px ${rgba(COLORS.magenta, 0.9)})` }}>
          <Scissors size={46} color={COLORS.magenta} />
        </div>
      </div>

      <Annot text="faux" x={440} y={1060} tx={440} ty={ART_Y + 120} from={kwB + 6} to={kwC} />
      <HandCircle cx={440} cy={ART_Y} rx={390} ry={200} from={kwC + 8} seed={2} />
      <div style={{ position: "absolute", inset: -400, background: rgba(COLORS.textStrong, flash), pointerEvents: "none" }} />
    </div>
  );
};
