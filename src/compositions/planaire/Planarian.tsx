import React, { useId } from "react";
import { COLORS, rgba } from "../../design/tokens";
import { planarianGeometry, polygonPath } from "../../utils/planarian";

export type PlanarianProps = {
  length: number;
  thickness: number;
  /** Travelling-wave phase (radians): pass frame * speed. */
  phase: number;
  amplitude?: number;
  /** Visible range of the body, 0 = tail tip, 1 = head tip. Used to show fragments. */
  clip?: [number, number];
  /** 0..1 pop-in of the eyes (they only exist if the head is inside `clip`). */
  eyes?: number;
  gut?: boolean;
  pharynx?: boolean;
  brain?: boolean;
  /** Opacity (0..1) of the glowing wound line at each clipped end. */
  woundStart?: number;
  woundEnd?: number;
  glow?: number;
};

const EYE_U = 0.875;

/** Procedural planarian drawn from planarianGeometry(): body, gut, pharynx, brain and cross-eyed ocelles. */
export const Planarian: React.FC<PlanarianProps> = ({
  length,
  thickness,
  phase,
  amplitude = 0,
  clip = [0, 1],
  eyes = 1,
  gut = true,
  pharynx = false,
  brain = false,
  woundStart = 0,
  woundEnd = 0,
  glow = 22,
}) => {
  const uid = useId().replace(/:/g, "");
  const geo = planarianGeometry({ length, thickness, phase, amplitude, segments: 72 });
  const pad = thickness + amplitude + 40;
  const x0 = clip[0] <= 0 ? -30 : clip[0] * length;
  const x1 = clip[1] >= 1 ? length + 30 : clip[1] * length;
  const eyeVisible = clip[0] < EYE_U - 0.04 && clip[1] > EYE_U + 0.04 && eyes > 0;

  const bodyPath = polygonPath(geo.outline);
  const centerLine = (a: number, b: number, offset = 0, n = 24) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const p = geo.at(a + ((b - a) * i) / n);
      return `${i === 0 ? "M" : "L"}${(p.x + p.nx * p.width * offset).toFixed(2)} ${(p.y + p.ny * p.width * offset).toFixed(2)}`;
    }).join(" ");

  const eye = geo.at(EYE_U);
  const eyeR = thickness * 0.115 * eyes;
  const eyeOffset = eye.width * 0.2;
  const ph = geo.at(0.5);
  const phAngle = (Math.atan2(geo.at(0.53).y - geo.at(0.47).y, geo.at(0.53).x - geo.at(0.47).x) * 180) / Math.PI;
  const brainP = geo.at(0.8);

  const wound = (x: number, op: number) =>
    op > 0 ? (
      <line
        x1={x}
        x2={x}
        y1={-thickness * 0.75}
        y2={thickness * 0.75}
        stroke={COLORS.magenta}
        strokeWidth={5}
        strokeLinecap="round"
        opacity={op}
        style={{ filter: `drop-shadow(0 0 10px ${rgba(COLORS.magenta, 0.9)})` }}
      />
    ) : null;

  return (
    <svg
      width={length}
      height={pad * 2}
      viewBox={`0 ${-pad} ${length} ${pad * 2}`}
      style={{ overflow: "visible", display: "block" }}
    >
      <defs>
        <linearGradient id={`g${uid}`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={rgba(COLORS.cyan, 0.1)} />
          <stop offset="0.55" stopColor={rgba(COLORS.cyan, 0.3)} />
          <stop offset="1" stopColor={rgba(COLORS.cyan, 0.45)} />
        </linearGradient>
        <clipPath id={`c${uid}`}>
          <rect x={x0} y={-5000} width={Math.max(0, x1 - x0)} height={10000} />
        </clipPath>
      </defs>

      <g clipPath={`url(#c${uid})`} style={{ filter: `drop-shadow(0 0 ${glow}px ${rgba(COLORS.cyan, 0.5)})` }}>
        <path d={bodyPath} fill={`url(#g${uid})`} stroke={COLORS.cyan} strokeWidth={4} strokeLinejoin="round" />
        <path d={centerLine(0.06, 0.86)} stroke={rgba(COLORS.textStrong, 0.12)} strokeWidth={thickness * 0.2} fill="none" strokeLinecap="round" />
        {gut ? (
          <g fill="none" stroke={rgba(COLORS.magenta, 0.55)} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
            <path d={centerLine(0.5, 0.93)} />
            <path d={centerLine(0.5, 0.1, 0.24)} />
            <path d={centerLine(0.5, 0.1, -0.24)} />
          </g>
        ) : null}
        {pharynx ? (
          <g transform={`translate(${ph.x} ${ph.y}) rotate(${phAngle})`}>
            <ellipse rx={length * 0.062} ry={thickness * 0.17} fill={rgba(COLORS.amber, 0.9)} stroke={COLORS.amber} strokeWidth={3} />
            <ellipse rx={length * 0.02} ry={thickness * 0.08} fill={COLORS.bg} />
          </g>
        ) : null}
        {brain ? (
          <g fill={rgba(COLORS.magenta, 0.5)} stroke={COLORS.magenta} strokeWidth={3}>
            <ellipse cx={brainP.x} cy={brainP.y + brainP.ny * brainP.width * 0.14} rx={length * 0.034} ry={thickness * 0.12} />
            <ellipse cx={brainP.x} cy={brainP.y - brainP.ny * brainP.width * 0.14} rx={length * 0.034} ry={thickness * 0.12} />
          </g>
        ) : null}
        {eyeVisible
          ? [1, -1].map((side) => {
              const cx = eye.x + eye.nx * eyeOffset * side;
              const cy = eye.y + eye.ny * eyeOffset * side;
              return (
                <g key={side}>
                  <circle cx={cx} cy={cy} r={eyeR} fill={COLORS.textStrong} stroke={COLORS.bg} strokeWidth={2} />
                  {/* pupils turned inward: the planarian "cross-eyed" look */}
                  <circle cx={cx - eye.nx * eyeR * 0.32 * side} cy={cy - eye.ny * eyeR * 0.32 * side} r={eyeR * 0.5} fill={COLORS.bg} />
                </g>
              );
            })
          : null}
        {wound(x0, woundStart)}
        {wound(x1, woundEnd)}
      </g>
    </svg>
  );
};
