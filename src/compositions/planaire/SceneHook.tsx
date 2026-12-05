import React from "react";
import { Scissors } from "lucide-react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, EASE, SPRING, TYPE, rgba, safeZoneStyle } from "../../design/tokens";
import { Planarian } from "./Planarian";
import { ART_CENTER_Y } from "./script";
import { At, Title, useBeatPulse, useEntrance } from "./ui";

const L = 720;
const T = 120;
const CUT = 66;

/** Scene 1: hook. One worm, a scissors line, two worms. */
export const SceneHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pulse = useBeatPulse(0);
  const enter = useEntrance(0, "smooth");
  const lineP = interpolate(frame, [CUT - 16, CUT], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE.inOut });
  const lineFade = interpolate(frame, [CUT, CUT + 6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const split = frame < CUT ? 0 : spring({ frame: frame - CUT, fps, config: SPRING.punchy });
  const flash = frame < CUT ? 0 : interpolate(frame, [CUT, CUT + 9], [0.28, 0], { extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
  const wound = interpolate(frame, [CUT, CUT + 6, CUT + 50], [0, 1, 0.45], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const phase = frame * 0.22;
  const amp = 34 * (1 - 0.45 * split);
  const glow = 18 + 16 * pulse;
  const worm = { length: L, thickness: T, phase, amplitude: amp, glow };

  return (
    <div style={safeZoneStyle}>
      <At x={440} y={120}>
        {frame < CUT ? <Title text="1 VER" size={TYPE.hook} color={COLORS.cyan} /> : <Title text="2 VERS" size={TYPE.hook} color={COLORS.green} startFrame={CUT} />}
      </At>

      <At x={440} y={ART_CENTER_Y} style={{ opacity: Math.min(1, enter * 1.6), transform: `scale(${0.7 + 0.3 * enter})` }}>
        {frame < CUT ? (
          <Planarian {...worm} />
        ) : (
          <div style={{ position: "relative", width: L, height: 1 }}>
            <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(${-70 * split}px, ${46 * split}px) rotate(${-6 * split}deg)` }}>
              <div style={{ transform: "translateY(-50%)" }}>
                <Planarian {...worm} clip={[0, 0.5]} woundEnd={wound} />
              </div>
            </div>
            <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(${70 * split}px, ${-46 * split}px) rotate(${6 * split}deg)` }}>
              <div style={{ transform: "translateY(-50%)" }}>
                <Planarian {...worm} clip={[0.5, 1]} woundStart={wound} />
              </div>
            </div>
          </div>
        )}
      </At>

      {/* scissors line */}
      <div style={{ position: "absolute", left: 440, top: ART_CENTER_Y - 250, opacity: lineFade }}>
        <div style={{ width: 0, height: 500 * lineP, borderLeft: `4px dashed ${COLORS.magenta}` }} />
        <div style={{ position: "absolute", left: -22, top: 500 * lineP - 10, transform: "rotate(90deg)", filter: `drop-shadow(0 0 10px ${rgba(COLORS.magenta, 0.9)})` }}>
          <Scissors size={46} color={COLORS.magenta} />
        </div>
      </div>
      <div style={{ position: "absolute", inset: -400, background: rgba(COLORS.textStrong, flash), pointerEvents: "none" }} />
    </div>
  );
};
