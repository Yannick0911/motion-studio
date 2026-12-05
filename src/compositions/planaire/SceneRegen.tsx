import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Scissors } from "lucide-react";
import { FONT } from "../../design/fonts";
import { COLORS, EASE, SPRING, TYPE, rgba, safeZoneStyle } from "../../design/tokens";
import { Planarian } from "./Planarian";
import { ART_CENTER_Y } from "./script";
import { At, Title, useBeatPulse, useEntrance } from "./ui";

const L = 760;
const T = 112;
const ORIGIN_X = 440 - L / 2; // tail of the long worm
const ROW_SCALE = 0.78;
const CUT_FRAMES = [40, 56];
const SEPARATE_AT = 62;
const REGROW_AT = 100;

// Pieces from head to tail; each regrows toward the full worm (clip interval expands).
const PIECES = [
  { a: 0.66, b: 1, rowY: 470 },
  { a: 0.33, b: 0.66, rowY: 690 },
  { a: 0, b: 0.33, rowY: 910 },
] as const;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Scene 3: cut in three, every piece regrows a full worm. */
export const SceneRegen: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pulse = useBeatPulse(2);
  const enter = useEntrance(0, "smooth");
  const phase = frame * 0.2;
  const flash = frame < SEPARATE_AT - 4 ? 0 : interpolate(frame, [SEPARATE_AT - 4, SEPARATE_AT + 5], [0.28, 0], { extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
  const showFull = frame < SEPARATE_AT - 4;

  // scissors lines at u = 0.66 and 0.33 of the long worm
  const cutLine = (u: number, start: number, i: number) => {
    const p = interpolate(frame, [start - 14, start], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE.inOut });
    const fade = interpolate(frame, [SEPARATE_AT - 4, SEPARATE_AT + 2], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const x = ORIGIN_X + u * L;
    return (
      <div key={i} style={{ position: "absolute", left: x, top: ART_CENTER_Y - 160, opacity: fade * (frame < start - 14 ? 0 : 1) }}>
        <div style={{ width: 0, height: 320 * p, borderLeft: `4px dashed ${COLORS.magenta}` }} />
        <div style={{ position: "absolute", left: -22, top: 320 * p - 10, transform: "rotate(90deg)", filter: `drop-shadow(0 0 10px ${rgba(COLORS.magenta, 0.9)})` }}>
          <Scissors size={46} color={COLORS.magenta} />
        </div>
      </div>
    );
  };

  const titleSwapped = frame >= 190;

  return (
    <div style={safeZoneStyle}>
      <At x={440} y={80}>
        {titleSwapped ? (
          <Title text="3 VERS COMPLETS" color={COLORS.green} startFrame={190} />
        ) : (
          <Title text="COUPE-LA EN 3" color={COLORS.magenta} startFrame={4} />
        )}
      </At>
      {titleSwapped ? (
        <At x={440} y={178}>
          <div style={{ textAlign: "center", whiteSpace: "nowrap" }}>
            <Title text="DÈS 1/279e DU VER" size={TYPE.body} color={COLORS.amber} startFrame={198} />
          </div>
        </At>
      ) : null}
      {titleSwapped && frame >= 204 ? (
        <At x={440} y={226} style={{ opacity: fadeIn(frame, 204) }}>
          <div style={{ fontFamily: FONT.mono, fontSize: TYPE.label, color: COLORS.muted, whiteSpace: "nowrap" }}>T. H. Morgan, 1898</div>
        </At>
      ) : null}

      {/* one worm until the cuts, then fragments */}
      {showFull ? (
        <div style={{ position: "absolute", left: 440, top: ART_CENTER_Y, transform: `translate(-50%, -50%) scale(${0.7 + 0.3 * enter})`, opacity: Math.min(1, enter * 1.6) }}>
          <Planarian length={L} thickness={T} phase={phase} amplitude={30} glow={18 + 14 * pulse} />
        </div>
      ) : (
        PIECES.map((piece, i) => {
          const move = spring({ frame: Math.max(0, frame - SEPARATE_AT - i * 6), fps, config: SPRING.smooth });
          const g = Easing.inOut(Easing.cubic)(clamp01((frame - REGROW_AT - i * 14) / 70));
          const targetX = 440 - (L / 2) * ROW_SCALE - ORIGIN_X;
          const targetY = piece.rowY - ART_CENTER_Y;
          const scale = 1 + (ROW_SCALE - 1) * move;
          const clip: [number, number] = [piece.a * (1 - g), piece.b + (1 - piece.b) * g];
          const eyes = clamp01((g - 0.85) / 0.15);
          const wound = (1 - g) * clamp01((frame - SEPARATE_AT) / 6);
          return (
            <React.Fragment key={i}>
              <div
                style={{
                  position: "absolute",
                  left: ORIGIN_X,
                  top: ART_CENTER_Y,
                  transformOrigin: "0 0",
                  transform: `translate(${targetX * move}px, ${targetY * move}px) scale(${scale})`,
                }}
              >
                <div style={{ transform: "translateY(-50%)" }}>
                  <Planarian
                    length={L}
                    thickness={T}
                    phase={phase + i * 1.3}
                    amplitude={30 * (1 - 0.3 * move)}
                    clip={clip}
                    eyes={piece.b >= 1 ? 1 : eyes}
                    woundStart={piece.a > 0 ? wound : 0}
                    woundEnd={piece.b < 1 ? wound : 0}
                    glow={14 + 10 * pulse}
                  />
                </div>
              </div>
              {frame > REGROW_AT ? (
                <At x={808} y={piece.rowY + 4} style={{ opacity: move }}>
                  <div style={{ fontFamily: FONT.mono, fontWeight: 700, fontSize: TYPE.label, color: g >= 1 ? COLORS.green : COLORS.cyan }}>
                    {Math.round(g * 100)}%
                  </div>
                </At>
              ) : null}
            </React.Fragment>
          );
        })
      )}
      {CUT_FRAMES.map((start, i) => cutLine(i === 0 ? 0.66 : 0.33, start, i))}
      <div style={{ position: "absolute", inset: -400, background: rgba(COLORS.textStrong, flash), pointerEvents: "none" }} />
    </div>
  );
};

function fadeIn(frame: number, from: number): number {
  return interpolate(frame, [from, from + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
}
