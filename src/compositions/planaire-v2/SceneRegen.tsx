import React from "react";
import { Scissors } from "lucide-react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, EASE, SPRING, rgba, safeZoneStyle } from "../../design/tokens";
import { Planarian } from "../planaire/Planarian";
import { HandCircle, Keyword } from "./parts";
import { CUE } from "./script";

const L = 680;
const T = 130;
const ART_Y = 720;
const ORIGIN_X = 440 - L / 2;
const ROW_SCALE = 0.78;
const PIECES = [
  { a: 0.66, b: 1, rowY: 500 },
  { a: 0.33, b: 0.66, rowY: 720 },
  { a: 0, b: 0.33, rowY: 940 },
] as const;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Scene 3: cut in three, each piece regrows a full worm, then the 1/279 stat (R1, R5, R8). */
export const SceneRegen: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { cut1, regrow, full, morgan, stat } = CUE.regen;
  const cut2 = cut1 + 14;
  const sep = cut1 + 22;
  const phase = frame * 0.2;
  const enter = interpolate(frame, [0, 14], [0, 1], { ...c, easing: EASE.out });
  const showFull = frame < sep - 4;
  const flash = frame < sep - 4 ? 0 : interpolate(frame, [sep - 4, sep + 5], [0.28, 0], { ...c, easing: Easing.out(Easing.quad) });

  const cutLine = (u: number, start: number, key: number) => {
    const p = interpolate(frame, [start - 14, start], [0, 1], { ...c, easing: EASE.inOut });
    const fade = interpolate(frame, [sep - 4, sep + 2], [1, 0], c);
    return (
      <div key={key} style={{ position: "absolute", left: ORIGIN_X + u * L, top: ART_Y - 160, opacity: frame < start - 14 ? 0 : fade }}>
        <div style={{ width: 0, height: 320 * p, borderLeft: `4px dashed ${COLORS.magenta}` }} />
        <div style={{ position: "absolute", left: -22, top: 320 * p - 10, transform: "rotate(90deg)", filter: `drop-shadow(0 0 10px ${rgba(COLORS.magenta, 0.9)})` }}>
          <Scissors size={46} color={COLORS.magenta} />
        </div>
      </div>
    );
  };

  return (
    <div style={safeZoneStyle}>
      <Keyword text="Coupe-la en 3" from={4} to={full} y={250} />
      <Keyword text="3 vers complets" from={full} y={250} color={COLORS.cyan} />
      <Keyword text="Morgan, 1898" from={morgan} to={stat} y={1130} size={80} />
      <Keyword text="1/279" from={stat} y={1130} size={150} />
      <HandCircle cx={440} cy={1130} rx={240} ry={105} from={stat + 6} seed={5} />

      {showFull ? (
        <div style={{ position: "absolute", left: 440, top: ART_Y, transform: `translate(-50%, -50%) scale(${0.85 + 0.15 * enter})`, opacity: enter }}>
          <Planarian length={L} thickness={T} phase={phase} amplitude={28} glow={20} />
        </div>
      ) : (
        PIECES.map((piece, i) => {
          const move = spring({ frame: Math.max(0, frame - sep - i * 6), fps, config: SPRING.smooth });
          const g = Easing.inOut(Easing.cubic)(clamp01((frame - regrow - i * 14) / 70));
          const targetX = 440 - (L / 2) * ROW_SCALE - ORIGIN_X;
          const targetY = piece.rowY - ART_Y;
          const clip: [number, number] = [piece.a * (1 - g), piece.b + (1 - piece.b) * g];
          const wound = (1 - g) * clamp01((frame - sep) / 6);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: ORIGIN_X,
                top: ART_Y,
                transformOrigin: "0 0",
                transform: `translate(${targetX * move}px, ${targetY * move}px) scale(${1 + (ROW_SCALE - 1) * move})`,
              }}
            >
              <div style={{ transform: "translateY(-50%)" }}>
                <Planarian
                  length={L}
                  thickness={T}
                  phase={phase + i * 1.3}
                  amplitude={28 * (1 - 0.3 * move)}
                  clip={clip}
                  eyes={piece.b >= 1 ? 1 : clamp01((g - 0.85) / 0.15)}
                  woundStart={piece.a > 0 ? wound : 0}
                  woundEnd={piece.b < 1 ? wound : 0}
                  glow={16}
                />
              </div>
            </div>
          );
        })
      )}
      {[cut1, cut2].map((s, i) => cutLine(i === 0 ? 0.66 : 0.33, s, i))}
      <div style={{ position: "absolute", inset: -400, background: rgba(COLORS.textStrong, flash), pointerEvents: "none" }} />
    </div>
  );
};
